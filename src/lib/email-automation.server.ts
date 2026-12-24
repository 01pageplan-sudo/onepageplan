import { createPublicServerClient, type PublicServerClient } from "./supabase-public.server";
import { getSessionCalendar, ROOM_URL } from "./calendar";
import {
  TEMPLATE_MAP,
  applyOverride,
  renderEmail,
  type EmailLinks,
  type TemplateOverrides,
} from "./email-templates";


/**
 * Server-only engine for the whole email sequence.
 * Schedules the rows, sends the due ones through Resend, records the result.
 * Everything goes through password gated SECURITY DEFINER functions because
 * the host only has the publishable key.
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

export function adminPassword(override?: string | undefined): string {
  const password = override || process.env["ADMIN_PASSWORD"];
  if (!password) throw new Error("ADMIN_PASSWORD is not configured on the server.");
  return password;
}

export type EmailSettings = EmailLinks & { nurture_enabled: boolean };

export async function loadSettings(
  db: PublicServerClient,
  password?: string | undefined,
): Promise<EmailSettings> {
  const { data, error } = await db.rpc("admin_get_email_settings", {
    p_password: adminPassword(password),
  });
  if (error) throw error;
  const row = (data ?? {}) as Partial<EmailSettings>;
  const rawJoining = (row.joining_link || "").trim();
  // Ensure the link never goes to webinar.gg; default to onepageplan.in/room
  const joining =
    !rawJoining || rawJoining.includes("webinar.gg") ? ROOM_URL : rawJoining;
  return {
    joining_link: joining,
    calendar_link: row.calendar_link || "",
    registration_link: row.registration_link || "https://onepageplan.in",
    whatsapp_link: row.whatsapp_link || "",
    monthly_checkout_link: row.monthly_checkout_link || "",
    annual_checkout_link: row.annual_checkout_link || "",
    nurture_enabled: row.nurture_enabled !== false,
  };
}

/** Fills in the calendar link automatically when it has not been overridden. */
export function resolveLinks(
  settings: EmailSettings,
  sessionDate?: string | null,
  email?: string | null,
): EmailLinks {
  const rawJoining = (settings.joining_link || "").trim();
  // Ensure the link never goes to webinar.gg; default to onepageplan.in/room
  const baseJoining =
    !rawJoining || rawJoining.includes("webinar.gg") ? ROOM_URL : rawJoining;
  const joining = email
    ? `${baseJoining}${baseJoining.includes("?") ? "&" : "?"}email=${encodeURIComponent(email)}`
    : baseJoining;
  const calendar =
    settings.calendar_link ||
    getSessionCalendar(baseJoining, sessionStart(sessionDate) ?? undefined).googleUrl;
  return { ...settings, joining_link: joining, calendar_link: calendar };
}

/** The admin's edited copy for any template, keyed by template key. */
export async function loadOverrides(
  db: PublicServerClient,
  password?: string | undefined,
): Promise<TemplateOverrides> {
  const { data, error } = await db.rpc("admin_get_templates", {
    p_password: adminPassword(password),
  });
  if (error) throw error;
  return (data ?? {}) as unknown as TemplateOverrides;
}


/** 21:00 IST on the given yyyy-mm-dd, as a UTC instant. */
export function sessionStart(sessionDate?: string | null): Date | null {
  if (!sessionDate) return null;
  const parts = sessionDate.split("-").map((value) => Number(value));
  const [y, m, d] = parts;
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m - 1, d, 15, 30, 0, 0));
}

type LeadRow = {
  id: string;
  email: string;
  full_name: string;
  phone_e164?: string | null;
  whatsapp_consent?: boolean | null;
  status: string;
  session_date: string | null;
  profile_type?: string | null;
  tags: string[] | null;
  tag_dates: Record<string, string> | null;
};

// Companion WhatsApp dispatch should NOT piggyback on email templates with different offsets
// (e.g. reminder_24h was triggering reminder-2h 24h early on Friday night, and reminder_1h was triggering reminder-15m 45m early).
// All WhatsApp lifecycle reminders are handled on their dedicated schedule via dispatchDueWebinarWhatsAppReminders().
const EMAIL_TO_WHATSAPP_KEY: Record<string, string> = {
  reminder_15m: "reminder-15m",
};

type QueueRow = {
  registration_id: string;
  email: string;
  template: string;
  session_date: string | null;
  scheduled_at: string;
  idempotency_key: string;
};

/** Everything the sequence should contain for one lead, as absolute times. */
export function plannedRows(lead: LeadRow, nurtureEnabled: boolean): QueueRow[] {
  const rows: QueueRow[] = [];
  const tags = (lead.tags ?? []).map((tag) => tag.toLowerCase());
  const purchased = tags.includes("purchased");
  const isNewsletterSubscriber =
    lead.status === "subscribed" ||
    Boolean(lead.profile_type && lead.profile_type.toLowerCase().includes("newsletter"));
  const start = sessionStart(lead.session_date);

  const push = (template: string, at: Date) => {
    rows.push({
      registration_id: lead.id,
      email: lead.email,
      template,
      session_date: lead.session_date ?? null,
      scheduled_at: at.toISOString(),
      idempotency_key: `${lead.id}:${template}:${lead.session_date ?? "na"}`,
    });
  };

  // Only plan webinar lifecycle emails (reminders, live, late entry, missed/post-session, and nurture)
  // for actual webinar registrants, NEVER for newsletter / Option 2 subscribers.
  if (start && !isNewsletterSubscriber) {
    push("reminder_24h", new Date(start.getTime() - 24 * HOUR));
    push("reminder_1h", new Date(start.getTime() - HOUR));
    push("reminder_15m", new Date(start.getTime() - 15 * 60 * 1000));
    push("live_now", start);
    push("late_entry", new Date(start.getTime() + 20 * 60 * 1000));

    // Friday 09:00 IST is twelve hours after a 21:00 IST start.
    // Only queue post_session or missed_session once the session has started so attendance is known
    const morningAfter = new Date(start.getTime() + 12 * HOUR);
    const nowMs = Date.now();
    if (nowMs >= start.getTime()) {
      const attended = lead.status === "attended" || lead.status === "dropped_off";
      push(attended ? "post_session" : "missed_session", morningAfter);

      if (nurtureEnabled && !purchased) {
        for (let day = 1; day <= 11; day += 1) {
          push(`nurture_${day}`, new Date(morningAfter.getTime() + day * 24 * HOUR));
        }
      }
    }
  }

  if (purchased) {
    const tagged = lead.tag_dates?.["purchased"];
    const base = tagged ? new Date(tagged) : new Date();
    for (let step = 1; step <= 5; step += 1) {
      rows.push({
        registration_id: lead.id,
        email: lead.email,
        template: `post_purchase_${step}`,
        session_date: lead.session_date ?? null,
        scheduled_at: new Date(base.getTime() + (step - 1) * 7 * 24 * HOUR).toISOString(),
        idempotency_key: `${lead.id}:post_purchase_${step}`,
      });
    }
  }

  return rows;
}

/** Queues every missing row for recent leads. Old slots are never back-filled. */
export async function scheduleSequence(db: PublicServerClient, override?: string | undefined) {
  const password = adminPassword(override);
  const settings = await loadSettings(db, password);
  const from = new Date(Date.now() - 45 * 24 * HOUR).toISOString();

  const { data, error } = await db.rpc("admin_leads", { p_password: password });
  if (error) throw error;

  const leads = (data ?? []) as unknown as LeadRow[];

  // Clean up any previously-queued webinar emails for newsletter / Option 2 subscribers
  try {
    await db.rpc("admin_purge_subscriber_queued_emails" as never, { p_password: password } as never);
  } catch {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const client = supabaseAdmin || db;
      const subscriberLeadIds = leads
        .filter(
          (l) =>
            l.status === "subscribed" ||
            Boolean(l.profile_type && l.profile_type.toLowerCase().includes("newsletter")),
        )
        .map((l) => l.id);

      if (subscriberLeadIds.length > 0) {
        await client
          .from("email_sends" as never)
          .delete()
          .in("registration_id" as never, subscriberLeadIds as never)
          .eq("status" as never, "queued" as never)
          .not("template" as never, "like" as never, "s2_%" as never);
      }
    } catch {
      /* non-fatal fallback */
    }
  }

  const graceFloor = Date.now() - 6 * HOUR;
  const rows: QueueRow[] = [];
  for (const lead of leads) {
    for (const row of plannedRows(lead, settings.nurture_enabled)) {
      if (new Date(row.scheduled_at).getTime() >= graceFloor) rows.push(row);
    }
  }

  if (rows.length === 0) return 0;
  const { data: inserted, error: queueError } = await db.rpc("queue_emails", {
    p_password: password,
    p_rows: JSON.parse(JSON.stringify(rows)) as never,
  });
  if (queueError) throw queueError;
  return Number(inserted ?? 0);
}

/**
 * Dispatches due WhatsApp webinar reminders (2h, 15m, live_now, missed) for consented leads.
 * Deduplicated automatically in whatsapp_sends by (registration_id, message_key, occurrence).
 */
export async function dispatchDueWebinarWhatsAppReminders(
  db: PublicServerClient,
  override?: string | undefined,
  options?: { forceTemplate?: "reminder-15m" | "live" | "reminder-2h" | string },
): Promise<{ sent: number; failed: number; skipped: number; total: number }> {
  if (
    process.env["WHATSAPP_ENABLED"] === "false" ||
    process.env["WHATSAPP_REMINDERS_ENABLED"] === "false"
  ) {
    return { sent: 0, failed: 0, skipped: 0, total: 0 };
  }

  try {
    const { data: cfgRow } = await db
      .from("app_config" as never)
      .select("value")
      .eq("key" as never, "whatsapp_reminders_enabled")
      .maybeSingle();

    if (cfgRow && (cfgRow as any).value === "false") {
      return { sent: 0, failed: 0, skipped: 0, total: 0 };
    }
  } catch {
    /* fallback to env */
  }

  let sent = 0;
  let failed = 0;
  let skipped = 0;
  let total = 0;

  try {
    const password = adminPassword(override);
    const settings = await loadSettings(db, password);
    const { data, error } = await db.rpc("admin_leads", { p_password: password });
    if (error || !data) return { sent: 0, failed: 0, skipped: 0, total: 0 };

    const { sendWhatsAppAutomation } = await import("@/services/whatsapp/whatsapp-nurture.server");
    const { getActiveOrRecentSessionDateISO } = await import("./session");
    const leads = (data ?? []) as unknown as LeadRow[];
    total = leads.length;
    const nowMs = Date.now();

    const activeSessionDate = getActiveOrRecentSessionDateISO(new Date(nowMs));

    for (const lead of leads) {
      if (
        lead.whatsapp_consent !== true ||
        !lead.phone_e164 ||
        lead.status === "subscribed" ||
        lead.status === "purchased" ||
        (lead.tags ?? []).map((t) => t.toLowerCase()).includes("purchased") ||
        Boolean(lead.profile_type && lead.profile_type.toLowerCase().includes("newsletter"))
      ) {
        continue;
      }

      // If lead registered for a future date, honor that future date.
      // Otherwise (today's session, past session, or unspecified), target today's active session.
      const isFutureLead = Boolean(lead.session_date && lead.session_date > activeSessionDate);
      const targetSessionDate = isFutureLead ? lead.session_date! : activeSessionDate;
      const start = sessionStart(targetSessionDate);
      if (!start) continue;

      const startMs = start.getTime();
      const morningAfterMs = startMs + 12 * HOUR;
      const links = resolveLinks(settings, targetSessionDate, lead.email);
      const roomUrl = links.joining_link || ROOM_URL;
      const occurrence = targetSessionDate;

      const dueKeys: Array<{ key: string; url: string }> = [];

      if (options?.forceTemplate) {
        dueKeys.push({ key: options.forceTemplate, url: roomUrl });
      } else {
        // 1. 2-Hour Reminder (window around 7:00 PM IST: 6:50 PM to 7:25 PM IST)
        if (nowMs >= startMs - 2 * HOUR - 10 * 60 * 1000 && nowMs <= startMs - 2 * HOUR + 25 * 60 * 1000) {
          dueKeys.push({ key: "reminder-2h", url: roomUrl });
        }
        // 2. 15-Minute Reminder (window around 8:45 PM IST: 8:35 PM to 8:58 PM IST)
        if (nowMs >= startMs - 25 * 60 * 1000 && nowMs < startMs - 2 * 60 * 1000) {
          dueKeys.push({ key: "reminder-15m", url: roomUrl });
        }
        // 3. Live Now Alert (window around 9:00 PM IST: 8:58 PM to 9:15 PM IST)
        if (nowMs >= startMs - 2 * 60 * 1000 && nowMs <= startMs + 15 * 60 * 1000) {
          dueKeys.push({ key: "live", url: roomUrl });
        }
        // 4. Missed Session Follow-up (Friday 9:00 AM to 9:30 AM IST for non-attendees)
        const attended = lead.status === "attended" || lead.status === "dropped_off";
        if (!attended && nowMs >= morningAfterMs && nowMs <= morningAfterMs + 30 * 60 * 1000) {
          dueKeys.push({
            key: "no-show",
            url: `https://onepageplan.in/checkout/money-reality-check?email=${encodeURIComponent(lead.email)}`,
          });
        }
      }

      for (const item of dueKeys) {
        const res = await sendWhatsAppAutomation(
          db,
          {
            id: lead.id,
            phone_e164: lead.phone_e164,
            full_name: lead.full_name,
            status: lead.status,
            whatsapp_consent: lead.whatsapp_consent === true,
          },
          item.key,
          occurrence,
          item.url,
        );
        if (res === "sent") sent += 1;
        else if (res === "failed") failed += 1;
        else skipped += 1;
      }
    }
  } catch (err) {
    console.warn("[WhatsApp Reminders] dispatchDueWebinarWhatsAppReminders warning:", err);
  }

  return { sent, failed, skipped, total };
}

async function sendEmailUsingProvider(args: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<string | null> {
  const resendKey = process.env["RESEND_API_KEY"];
  if (resendKey) {
    const fromEmail = process.env["FROM_EMAIL"] || "connect@onepageplan.in";
    const fromName = process.env["FROM_NAME"] || "Milan Dodhia";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${resendKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: `${fromName} <${fromEmail}>`,
        to: [args.to],
        subject: args.subject,
        html: args.html,
        text: args.text,
      }),
    });
    const payload = (await response.json().catch(() => null)) as { id?: string } | null;
    if (!response.ok) {
      throw new Error(`Resend responded ${response.status}: ${JSON.stringify(payload)?.slice(0, 200)}`);
    }
    return payload?.id ?? null;
  }

  throw new Error("RESEND_API_KEY is not configured on the server. Resend is the active email provider.");
}

export function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] || "there";
}

export async function isEmailRemindersDisabled(db: PublicServerClient): Promise<boolean> {
  if (
    process.env["EMAIL_ENABLED"] === "false" ||
    process.env["EMAIL_REMINDERS_ENABLED"] === "false"
  ) {
    return true;
  }

  try {
    const { data: cfgRow } = await db
      .from("app_config" as never)
      .select("value")
      .eq("key" as never, "email_reminders_enabled")
      .maybeSingle();

    if (cfgRow && (cfgRow as { value?: string }).value === "false") {
      return true;
    }
  } catch {
    /* fallback to env */
  }

  return false;
}

/** Sends up to `limit` due emails. Safe to call repeatedly. */
export async function sendDueEmails(
  db: PublicServerClient,
  limit = 25,
  override?: string | undefined,
) {
  if (await isEmailRemindersDisabled(db)) {
    return { claimed: 0, sent: 0, failed: 0, skippedDisabled: true };
  }

  const password = adminPassword(override);
  const settings = await loadSettings(db, password);
  const overrides = await loadOverrides(db, password);


  const { data, error } = await db.rpc("claim_due_emails", {
    p_password: password,
    p_limit: limit,
  });
  if (error) throw error;

  const due = (data ?? []) as unknown as {
    id: string;
    email: string;
    template: string;
    session_date: string | null;
    full_name: string;
  }[];

  // Build email -> lead lookup so attendance and live status are always accurately verified
  const leadByEmail = new Map<string, LeadRow>();
  if (due.length > 0) {
    try {
      const from = new Date(Date.now() - 45 * 24 * HOUR).toISOString();
      const { data: leadsData } = await db.rpc("admin_leads", { p_password: password });
      for (const l of ((leadsData ?? []) as unknown as LeadRow[])) {
        if (l.email) leadByEmail.set(l.email.trim().toLowerCase(), l);
      }
    } catch {
      /* non-fatal */
    }
  }

  let sent = 0;
  let failed = 0;

  for (const row of due) {
    let templateName = row.template;
    const currentLead = leadByEmail.get(row.email.trim().toLowerCase());
    if (currentLead) {
      const attended = currentLead.status === "attended" || currentLead.status === "dropped_off";
      if (templateName === "missed_session" && attended) {
        templateName = "post_session";
      } else if (templateName === "post_session" && !attended) {
        templateName = "missed_session";
      }
    }

    const base = TEMPLATE_MAP[templateName];
    if (!base) {
      await db.rpc("mark_email_send", {
        p_password: password,
        p_id: row.id,
        p_status: "failed",
        p_error: `Unknown template ${templateName}`,
      });
      failed += 1;
      continue;
    }
    const spec = applyOverride(base, overrides[templateName]);
    const resolvedLinks = resolveLinks(settings, row.session_date, row.email);
    try {
      const { subject, html, text } = renderEmail(spec, {
        firstName: firstName(row.full_name),
        links: resolvedLinks,
      });

      const providerId = await sendEmailUsingProvider({ to: row.email, subject, html, text });
      await db.rpc("mark_email_send", {
        p_password: password,
        p_id: row.id,
        p_status: "sent",
        ...(providerId ? { p_provider_id: providerId } : {}),
      });
      sent += 1;
    } catch (sendError) {
      const message = sendError instanceof Error ? sendError.message : String(sendError);
      console.error("email send failed", row.template, message);
      await db.rpc("mark_email_send", {
        p_password: password,
        p_id: row.id,
        p_status: "failed",
        p_error: message.slice(0, 400),
      });
      failed += 1;
    }

    // Companion WhatsApp dispatch for webinar lifecycle/reminder templates
    const waKey = EMAIL_TO_WHATSAPP_KEY[row.template];
    const matchedLead = leadByEmail.get(row.email.trim().toLowerCase());
    const waRemindersDisabled =
      process.env["WHATSAPP_ENABLED"] === "false" ||
      process.env["WHATSAPP_REMINDERS_ENABLED"] === "false";
    if (
      waKey &&
      !waRemindersDisabled &&
      matchedLead &&
      matchedLead.whatsapp_consent === true &&
      matchedLead.phone_e164 &&
      matchedLead.status !== "subscribed" &&
      !matchedLead.profile_type?.toLowerCase().includes("newsletter")
    ) {
      const sDate = row.session_date || matchedLead.session_date;
      const start = sessionStart(sDate);
      const nowMs = Date.now();
      let withinWindow = true;
      if (start) {
        const startMs = start.getTime();
        if (waKey === "reminder-2h") {
          // Never send a 2-hour countdown reminder less than 45 minutes before or after 9:00 PM start
          withinWindow = nowMs <= startMs - 45 * 60 * 1000;
        } else if (waKey === "reminder-15m") {
          // Never send a 15-minute countdown reminder after the 9:00 PM webinar has already started
          withinWindow = nowMs < startMs;
        } else if (waKey === "live") {
          // Only send 'live now' within 15 minutes of the 9:00 PM start, never late into or after the session
          withinWindow = nowMs >= startMs - 5 * 60 * 1000 && nowMs <= startMs + 15 * 60 * 1000;
        }
      }

      if (withinWindow) {
        try {
          const { sendWhatsAppAutomation } = await import("@/services/whatsapp/whatsapp-nurture.server");
          const targetUrl =
            waKey === "no-show"
              ? `https://onepageplan.in/checkout/money-reality-check?email=${encodeURIComponent(row.email)}`
              : resolvedLinks.joining_link || ROOM_URL;
          await sendWhatsAppAutomation(
            db,
            {
              id: matchedLead.id,
              phone_e164: matchedLead.phone_e164,
              full_name: matchedLead.full_name || row.full_name,
              status: matchedLead.status,
              whatsapp_consent: matchedLead.whatsapp_consent === true,
            },
            waKey,
            sDate || "once",
            targetUrl,
          );
        } catch (waErr) {
          console.warn("companion whatsapp send failed:", waKey, waErr);
        }
      }
    }
  }

  return { claimed: due.length, sent, failed };
}

export async function runDispatch(
  limit = 25,
  password?: string | undefined,
  options?: { forceTemplate?: "reminder-15m" | "live" | "reminder-2h" | string },
) {
  const db = createPublicServerClient();
  const emailDisabled = await isEmailRemindersDisabled(db);
  const queued = emailDisabled ? 0 : await scheduleSequence(db, password);
  const result = emailDisabled
    ? { claimed: 0, sent: 0, failed: 0, skippedDisabled: true }
    : await sendDueEmails(db, limit, password);
  const whatsapp = await dispatchDueWebinarWhatsAppReminders(db, password, options);
  return { queued, ...result, whatsapp };
}

export async function sendEmailViaResend(args: {
  to: string;
  subject: string;
  html: string;
  text?: string | undefined;
}): Promise<{ sent: boolean; id?: string | null; error?: string }> {
  const apiKey = (process.env["RESEND_API_KEY"] || "").trim();
  if (!apiKey) {
    return { sent: false, error: "RESEND_API_KEY is not configured." };
  }
  const fromEmail = process.env["RESEND_FROM_EMAIL"] || process.env["FROM_EMAIL"] || "connect@onepageplan.in";
  const fromName = process.env["RESEND_FROM_NAME"] || process.env["FROM_NAME"] || "Milan Dodhia";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: `${fromName} <${fromEmail}>`,
        to: [args.to],
        subject: args.subject,
        html: args.html,
        ...(args.text ? { text: args.text } : {}),
      }),
    });
    const payload = (await response.json().catch(() => null)) as { id?: string; message?: string } | null;
    if (!response.ok) {
      return {
        sent: false,
        error: payload?.message || `Resend responded ${response.status}`,
      };
    }
    return { sent: true, id: payload?.id ?? null };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function istLabel(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(ist.getUTCDate())}/${pad(ist.getUTCMonth() + 1)} ${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())}`;
}
