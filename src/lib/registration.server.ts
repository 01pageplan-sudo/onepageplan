import { getNextSessionIST, sessionDateISO, formatSessionDayMonth } from "./session";
import { DISCLAIMER_TEXT, buildConfirmationEmail } from "./email-template.server";
import { getSessionCalendar, ROOM_URL } from "./calendar";

import type { AttributionTouch } from "./attribution";

export type RegistrationInput = {
  full_name: string;
  email: string;
  phone10: string;
  whatsapp_consent: boolean;
  whatsapp_consent_source?: string | undefined;
  whatsapp_consent_version?: string | undefined;
  voice_consent: boolean;
  profile_type?: string | undefined;
  pain_point?: string | undefined;
  company?: string | undefined;
  utm_source?: string | undefined;
  utm_medium?: string | undefined;
  utm_campaign?: string | undefined;
  utm_content?: string | undefined;
  utm_term?: string | undefined;
  gclid?: string | undefined;
  gbraid?: string | undefined;
  wbraid?: string | undefined;
  referrer?: string | undefined;
  referring_domain?: string | undefined;
  landing_path?: string | undefined;
  registration_source?: string | undefined;
  first_touch?: AttributionTouch | undefined;
  last_touch?: AttributionTouch | undefined;
};

const rateBuckets = new Map<string, number[]>();

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const hits = (rateBuckets.get(ip) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  rateBuckets.set(ip, hits);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return hits.length > 5;
}

const questionBuckets = new Map<string, number[]>();

/** Allow a handful of questions per IP per hour, so shared networks still work. */
export function isQuestionRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const hits = (questionBuckets.get(ip) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  questionBuckets.set(ip, hits);
  if (questionBuckets.size > 5000) questionBuckets.clear();
  return hits.length > 5;
}

import { isValidEmail, isValidIndianMobile, cleanIndianMobile } from "./validation";
export { cleanIndianMobile };

export function validate(input: RegistrationInput): string | null {
  if (!input.full_name || input.full_name.trim().length < 2) return "Please enter your full name.";
  if (!isValidEmail(input.email)) {
    return "Please enter a valid, active email address.";
  }
  const hasPhoneInput = Boolean(input.phone10 && input.phone10.trim().length > 0);
  if (input.whatsapp_consent && !hasPhoneInput) {
    return "Please enter your 10-digit Indian mobile number for WhatsApp reminders, or select Email only.";
  }
  if (hasPhoneInput && !isValidIndianMobile(input.phone10)) {
    return "Please enter a valid 10-digit Indian mobile number (e.g. 9820012345).";
  }
  return null;
}

export function buildRow(input: RegistrationInput) {
  const now = new Date().toISOString();
  const target = getNextSessionIST();
  const cleanPhone = cleanIndianMobile(input.phone10);
  const hasPhone = isValidIndianMobile(cleanPhone);
  const explicitConsent = input.whatsapp_consent === true && hasPhone;
  return {
    full_name: input.full_name.trim(),
    email: input.email.trim().toLowerCase(),
    phone_e164: hasPhone ? `+91${cleanPhone}` : "",
    whatsapp_consent: explicitConsent,
    consent_at: explicitConsent ? now : null,
    whatsapp_consent_source: explicitConsent ? (input.whatsapp_consent_source ?? null) : null,
    whatsapp_consent_version: explicitConsent ? (input.whatsapp_consent_version ?? null) : null,
    voice_consent: input.voice_consent === true,
    voice_consent_at: input.voice_consent === true ? now : null,
    profile_type: input.profile_type?.trim() || null,
    pain_point: input.pain_point?.trim() || null,
    session_date: sessionDateISO(target),
    utm_source: input.utm_source ?? null,
    utm_medium: input.utm_medium ?? null,
    utm_campaign: input.utm_campaign ?? null,
    utm_content: input.utm_content ?? null,
    utm_term: input.utm_term ?? null,
    referrer: input.referrer ?? input.referring_domain ?? null,
    landing_path: input.landing_path ?? null,
    gclid: input.gclid ?? null,
    gbraid: input.gbraid ?? null,
    wbraid: input.wbraid ?? null,
    referring_domain: input.referring_domain ?? null,
    registration_source: input.registration_source ?? null,
    first_touch_json: input.first_touch ?? null,
    last_touch_json: input.last_touch ?? null,
  };
}

type Db = import("./supabase-public.server").PublicServerClient;

/** Records whether the email / WhatsApp went out, tolerating any failure. */
async function markDelivery(
  db: Db,
  id: string,
  channel: "email" | "whatsapp",
  sent: boolean,
  error?: string,
) {
  try {
    await db.rpc("mark_registration_delivery", {
      p_id: id,
      p_channel: channel,
      p_sent: sent,
      ...(error ? { p_error: error.slice(0, 500) } : {}),
    });
  } catch (markError) {
    console.error("could not record delivery state:", markError);
  }
}

/** Checks if a registration already exists for this email, session, or phone number. */
export async function findExistingRegistration(
  db: Db,
  email: string,
  sessionDate: string,
  phoneE164?: string,
) {
  try {
    const cleanMail = email.trim().toLowerCase();
    const { data, error } = await db.rpc("lookup_registration_details_for_room", {
      p_email: cleanMail,
      p_session_date: sessionDate,
    });
    if (!error && data && (data as any).full_name) {
      return data as { full_name?: string; phone_e164?: string; id?: string } | null;
    }

    // Secondary match: check if this phone number or email is already registered
    const phone = (phoneE164 || "").trim();
    if (phone) {
      const { data: matchedRows } = await db
        .from("registrations" as never)
        .select("id, full_name, email, phone_e164, session_date")
        .or(`email.eq.${cleanMail},phone_e164.eq.${phone}`)
        .order("created_at" as never, { ascending: false })
        .limit(1);

      if (matchedRows && Array.isArray(matchedRows) && matchedRows.length > 0) {
        return matchedRows[0] as unknown as { full_name?: string; phone_e164?: string; id?: string };
      }
    }

    return null;
  } catch (err) {
    console.error("findExistingRegistration error:", err);
    return null;
  }
}

/** Upsert on (email, session_date) through a database function. */
export async function upsertRegistration(
  db: Db,
  row: ReturnType<typeof buildRow>,
): Promise<{ id: string } | null> {
  const { data, error } = await db.rpc("register_attendee", {
    p: JSON.parse(JSON.stringify(row)) as never,
  });
  if (error) throw error;
  if (!data) return null;
  const id = data as unknown as string;

  // Backward-compatible enrichment: ensures extended attribution fields are saved
  // when the new columns exist, without ever failing registration if migration is pending.
  try {
    const hasExtended =
      Boolean(row.gclid) ||
      Boolean(row.gbraid) ||
      Boolean(row.wbraid) ||
      Boolean(row.referring_domain) ||
      Boolean(row.registration_source) ||
      Boolean(row.first_touch_json) ||
      Boolean(row.last_touch_json) ||
      Boolean(row.whatsapp_consent && (row.whatsapp_consent_source || row.whatsapp_consent_version));
    if (hasExtended) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: current } = await supabaseAdmin
        .from("registrations" as never)
        .select("gclid, gbraid, wbraid, referring_domain, registration_source, first_touch_json" as never)
        .eq("id" as never, id as never)
        .maybeSingle();
      const cur = (current ?? {}) as Record<string, unknown>;
      const patch: Record<string, unknown> = {};
      if (!cur["gclid"] && row.gclid) patch["gclid"] = row.gclid;
      if (!cur["gbraid"] && row.gbraid) patch["gbraid"] = row.gbraid;
      if (!cur["wbraid"] && row.wbraid) patch["wbraid"] = row.wbraid;
      if (!cur["referring_domain"] && row.referring_domain)
        patch["referring_domain"] = row.referring_domain;
      if (
        row.registration_source &&
        (!cur["registration_source"] || cur["registration_source"] === "direct")
      ) {
        patch["registration_source"] = row.registration_source;
      }
      if (!cur["first_touch_json"] && row.first_touch_json)
        patch["first_touch_json"] = row.first_touch_json;
      if (row.last_touch_json) patch["last_touch_json"] = row.last_touch_json;
      if (row.whatsapp_consent && row.consent_at) {
        patch["consent_at"] = row.consent_at;
      }
      if (row.whatsapp_consent && row.whatsapp_consent_source) {
        patch["whatsapp_consent_source"] = row.whatsapp_consent_source;
      }
      if (row.whatsapp_consent && row.whatsapp_consent_version) {
        patch["whatsapp_consent_version"] = row.whatsapp_consent_version;
      }
      if (Object.keys(patch).length > 0) {
        await supabaseAdmin
          .from("registrations" as never)
          .update(patch as never)
          .eq("id" as never, id as never);
      }
    }
  } catch {
    /* ignore cleanly if extended migration columns are not applied yet */
  }

  return { id };
}

/** Sends S2-01: 'I said no. Here is what I am saying instead.' to Option 2 subscribers. */
export async function sendOption2WelcomeEmail(
  db: Db,
  args: { id?: string | undefined; email: string; full_name?: string | undefined },
) {
  const firstName = (args.full_name ?? "").trim().split(/\s+/)[0] || "there";
  const subject = "I said no. Here is what I am saying instead.";
  const paragraphs = [
    `Hello ${firstName},`,
    "",
    "You wanted someone to tell you what to buy, and I said no, so let me explain rather than leaving it as a closed door.",
    "",
    "It is not because the question is stupid. It is a reasonable question, asked by busy and competent people who have better things to do than research companies in the evening.",
    "",
    "It is because a name on its own has never been the useful part. I spent seven and a half years in equity research and thirteen years licensed to sell financial products. In all of that time I never saw a correct recommendation rescue somebody who did not know how much to buy, how long to hold it, or what they would do when it fell. I have watched plenty of correct recommendations lose people money for exactly those reasons.",
    "",
    "These emails are the other half. Short, one idea each, roughly twice a week for three weeks.",
    "",
    "Next one: why even a correct tip usually fails, and the three things that decide the outcome after the name is chosen.",
    "",
    "Milan Dodhia",
    "Founder, OnePagePlan | Financial Educator",
    "",
    "---",
    "Milan Dodhia. Financial Educator. Manrrs Wellness LLP.",
    "This email is financial education, not financial advice. I do not recommend specific stocks, funds, policies or lenders. I don't sell products, so I don't earn commissions. For tax questions, speak to a Chartered Accountant. For legal questions, speak to a lawyer.",
    "To stop receiving these emails, reply with the word UNSUBSCRIBE and we will remove you.",
  ];

  const text = paragraphs.join("\n");
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#FAF7F0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF7F0;padding:24px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E5DFD3;border-radius:10px;padding:28px;font-family:Helvetica,Arial,sans-serif;color:#2B2B28;">
          <tr><td style="font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#B8873B;padding-bottom:12px;">OnePagePlan · Founded by Milan Dodhia</td></tr>
          <tr><td style="font-size:22px;font-weight:700;color:#4A5A3A;padding-bottom:16px;line-height:1.25;">I said no. Here is what I am saying instead.</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding-bottom:14px;">Hello ${escapeHtml(firstName)},</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding-bottom:14px;">You wanted someone to tell you what to buy, and I said no, so let me explain rather than leaving it as a closed door.</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding-bottom:14px;">It is not because the question is stupid. It is a reasonable question, asked by busy and competent people who have better things to do than research companies in the evening.</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding-bottom:14px;">It is because a name on its own has never been the useful part. I spent seven and a half years in equity research and thirteen years licensed to sell financial products. In all of that time I never saw a correct recommendation rescue somebody who did not know how much to buy, how long to hold it, or what they would do when it fell. I have watched plenty of correct recommendations lose people money for exactly those reasons.</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding-bottom:14px;">These emails are the other half. Short, one idea each, roughly twice a week for three weeks.</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding-bottom:14px;">Next one: why even a correct tip usually fails, and the three things that decide the outcome after the name is chosen.</td></tr>
          <tr><td style="font-size:15px;line-height:1.6;padding:12px 0 20px;">Milan Dodhia<br /><span style="color:#6B6A63;">Founder, OnePagePlan | Financial Educator</span></td></tr>
          <tr><td style="border-top:1px solid #E5DFD3;padding-top:16px;font-size:11px;line-height:1.6;color:#6B6A63;">
            Milan Dodhia. Financial Educator. Manrrs Wellness LLP.<br />
            This email is financial education, not financial advice. I do not recommend specific stocks, funds, policies or lenders. I don't sell products, so I don't earn commissions. For tax questions, speak to a Chartered Accountant. For legal questions, speak to a lawyer.<br /><br />
            To stop receiving these emails, reply with the word UNSUBSCRIBE and we will remove you.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const fromEmail = process.env["FROM_EMAIL"] || "connect@onepageplan.in";
  const fromName = process.env["FROM_NAME"] || "Milan Dodhia";
  const from = `${fromName} <${fromEmail}>`;
  const zeptoKey = process.env["ZEPTOMAIL_API_KEY"] || process.env["ZEPTOMAIL_SEND_MAIL_TOKEN"];
  const resendKey = process.env["RESEND_API_KEY"];

  let resendEmailId: string | null = null;
  try {
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${resendKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ from, to: [args.email], subject, html, text }),
      });
      const data = (await res.json().catch(() => null)) as { id?: string } | null;
      resendEmailId = data?.id ?? null;
    } else if (zeptoKey) {
      const { sendZeptoEmail } = await import("./zeptomail.server");
      await sendZeptoEmail({
        to: args.email,
        subject,
        htmlBody: html,
        textBody: text,
      });
    }
  } catch (err) {
    console.error("sendOption2WelcomeEmail error:", err);
  }

  // Also log into email_sends table if args.id is available
  if (args.id) {
    try {
      await db.from("email_sends").insert({
        registration_id: args.id,
        email: args.email,
        template: "s2_01_stock_tip",
        status: "sent",
        sent_at: new Date().toISOString(),
        provider_id: resendEmailId,
        idempotency_key: `${args.id}:s2_01:${Date.now()}`,
      } as never);
    } catch {
      /* ignore */
    }
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendConfirmationEmail(
  db: Db,
  args: { id: string; email: string; full_name: string; session_date?: string | undefined },
) {
  // Preferred path: queue it so the admin dashboard records exactly what went
  // out and can resend it later. Falls back to a direct send if the queue is
  // not usable on this host.
  try {
    const automation = await import("./email-automation.server");
    const sessionDate = args.session_date ?? sessionDateISO(getNextSessionIST());
    const { error } = await db.rpc("queue_emails", {
      p_password: automation.adminPassword(),
      p_rows: JSON.parse(
        JSON.stringify([
          {
            registration_id: args.id,
            email: args.email,
            template: "confirmation",
            session_date: sessionDate,
            scheduled_at: new Date().toISOString(),
            idempotency_key: `${args.id}:confirmation:${sessionDate}`,
          },
        ]),
      ) as never,
    });
    if (error) throw error;
    const result = await automation.sendDueEmails(db, 5);
    if (result.sent > 0) {
      await markDelivery(db, args.id, "email", true);
      return;
    }
    if (result.claimed > 0) throw new Error("queued send did not go out");
  } catch (queueError) {
    console.error(
      "queued confirmation unavailable, sending directly:",
      queueError instanceof Error ? queueError.message : queueError,
    );
  }

  try {
    // Always our own room, never the webinar platform's registration page.
    const webinarUrl = ROOM_URL;

    const firstName = args.full_name.trim().split(/\s+/)[0] ?? "there";
    // Built from the server side session date that was written to the database,
    // never from a value passed in by the browser.
    const calendar = getSessionCalendar(webinarUrl, getNextSessionIST());
    const { html, text } = buildConfirmationEmail(firstName, webinarUrl, calendar.googleUrl);
    const fromEmail = process.env["FROM_EMAIL"] || "connect@onepageplan.in";
    const fromName = process.env["FROM_NAME"] || "Milan Dodhia";
    const from = `${fromName} <${fromEmail}>`;
    const subject = "Your seat is saved for this Thursday";

    const zeptoKey = process.env["ZEPTOMAIL_API_KEY"] || process.env["ZEPTOMAIL_SEND_MAIL_TOKEN"];
    const resendKey = process.env["RESEND_API_KEY"];
    const lovableKey = process.env["LOVABLE_API_KEY"];

    if (resendKey) {
      // Works on any host, including Vercel.
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${resendKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ from, to: [args.email], subject, html, text }),
      });
      if (!response.ok) {
        throw new Error(`Resend responded ${response.status}: ${(await response.text()).slice(0, 200)}`);
      }
    } else if (zeptoKey) {
      const { sendZeptoEmail } = await import("./zeptomail.server");
      const result = await sendZeptoEmail({
        to: args.email,
        toName: firstName,
        subject,
        htmlBody: html,
        textBody: text,
      });
      if (!result.ok) {
        throw new Error(`ZeptoMail failed: ${result.error}`);
      }
    } else if (lovableKey) {
      const { sendLovableEmail } = await import("@lovable.dev/email-js");
      const result = await sendLovableEmail(
        { to: args.email, from, subject, html, text },
        { apiKey: lovableKey },
      );
      if (result && result.success === false) {
        throw new Error(String(result.status ?? "not sent"));
      }
    } else {
      throw new Error("No email provider configured (set RESEND_API_KEY). Email delivery uses Resend only.");
    }

    await markDelivery(db, args.id, "email", true);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("confirmation email failed:", message);
    await markDelivery(db, args.id, "email", false, message);
  }
}

export async function sendWhatsApp(
  db: Db,
  args: { id: string; phone_e164: string; full_name: string; whatsapp_consent: boolean },
) {
  try {
    if (!args.whatsapp_consent || !args.phone_e164) return;

    const enabled = process.env["WHATSAPP_ENABLED"] === "true";
    const rawUrl = process.env["VITE_WEBINAR_URL"] || process.env["WEBINAR_URL"] || "";
    const webinarUrl = !rawUrl || rawUrl.includes("webinar.gg") ? ROOM_URL : rawUrl;

    if (!enabled) {
      console.log("[WhatsApp Meta] disabled, would have sent confirmation to:", args.phone_e164);
      return;
    }

    const { sendWhatsAppAutomation } = await import("@/services/whatsapp/whatsapp-nurture.server");
    const result = await sendWhatsAppAutomation(
      db,
      {
        id: args.id,
        phone_e164: args.phone_e164,
        full_name: args.full_name,
        whatsapp_consent: args.whatsapp_consent,
      },
      "confirmation",
      "registration",
      webinarUrl,
    );

    await markDelivery(db, args.id, "whatsapp", result === "sent");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("whatsapp send failed:", message);
    await markDelivery(db, args.id, "whatsapp", false, message);
  }
}


export function sessionChipDate() {
  return formatSessionDayMonth();
}

export { DISCLAIMER_TEXT };
