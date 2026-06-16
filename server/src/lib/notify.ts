// Best-effort transactional emails. Uses Brevo if BREVO_API_KEY is set,
// otherwise falls back to Resend if RESEND_API_KEY is set. If neither is set,
// emails are silently skipped — booking creation never fails because of email.

import type { Bindings } from "./context";

type EmailFields = { to: string; subject: string; html: string };

function parseFrom(raw: string): { email: string; name?: string } {
  const m = raw.match(/^\s*(.*?)\s*<(.+?)>\s*$/);
  if (m) return { name: m[1].trim() || undefined, email: m[2].trim() };
  return { email: raw.trim() };
}

async function sendEmail(env: Bindings, mail: EmailFields): Promise<void> {
  if (!env.EMAIL_FROM) {
    console.log("[notify] no EMAIL_FROM configured — skipping");
    return;
  }
  const from = parseFrom(env.EMAIL_FROM);

  // Brevo preferred — delivers to any recipient with a single verified sender.
  if (env.BREVO_API_KEY) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": env.BREVO_API_KEY,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender: from,
          to: [{ email: mail.to }],
          subject: mail.subject,
          htmlContent: mail.html,
        }),
      });
      if (!res.ok) console.log("[notify] brevo error", res.status, await res.text());
      return;
    } catch (err) {
      console.log("[notify] brevo fetch failed", err);
      return;
    }
  }

  // Fall back to Resend.
  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [mail.to],
          subject: mail.subject,
          html: mail.html,
        }),
      });
      if (!res.ok) console.log("[notify] resend error", res.status, await res.text());
      return;
    } catch (err) {
      console.log("[notify] resend fetch failed", err);
      return;
    }
  }

  console.log("[notify] no email provider configured — skipping");
}

type BookingEmailInput = {
  customerEmail: string;
  customerName: string;
  garageName: string;
  serviceName: string;
  scheduledAt: Date;
  priceBhd: number;
  hasTypes: boolean;
  pickupRequested: boolean;
  pickupType: string | null;
  pickupAddress: string | null;
  pickupPhone: string | null;
  pickupLat: number | null;
  pickupLng: number | null;
  bookingId: string;
};

export async function sendBookingConfirmation(env: Bindings, b: BookingEmailInput): Promise<void> {
  const when = b.scheduledAt.toLocaleString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bahrain",
  });

  const priceLine = b.hasTypes
    ? `Starting at <strong>${b.priceBhd} BHD</strong> (final price confirmed at the garage based on the type you pick)`
    : `Total: <strong>${b.priceBhd} BHD</strong>`;

  const mapsLink =
    b.pickupLat !== null && b.pickupLng !== null
      ? `<p>📍 <a href="https://www.google.com/maps?q=${b.pickupLat},${b.pickupLng}">Open pickup location in Google Maps</a></p>`
      : "";

  const pickupBlock = b.pickupRequested
    ? `
        <h3 style="margin:24px 0 6px;font-family:system-ui,sans-serif;color:#0f3460">Pickup</h3>
        <p style="margin:4px 0">Type: <strong>${b.pickupType === "FLATBED" ? "🚛 Flatbed" : b.pickupType === "DRIVER" ? "🚗 Driver" : "—"}</strong></p>
        <p style="margin:4px 0">Address: ${b.pickupAddress ?? "—"}</p>
        ${b.pickupPhone ? `<p style="margin:4px 0">Contact phone: ${b.pickupPhone}</p>` : ""}
        ${mapsLink}
      `
    : "";

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#222">
      <div style="font-size:24px;font-weight:700;background:linear-gradient(135deg,#0f3460,#531d5a);-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:16px">
        FixDrive
      </div>
      <h2 style="margin:0 0 12px;font-size:20px">Your booking is confirmed ✅</h2>
      <p style="margin:0 0 16px">Hi ${escapeHtml(b.customerName)}, thanks for booking with FixDrive.</p>

      <div style="background:#f5f5f9;padding:16px;border-radius:10px">
        <p style="margin:4px 0"><strong>${escapeHtml(b.serviceName)}</strong> at <strong>${escapeHtml(b.garageName)}</strong></p>
        <p style="margin:4px 0">${when}</p>
        <p style="margin:4px 0">${priceLine}</p>
        ${pickupBlock}
      </div>

      <p style="margin:18px 0 6px;font-size:13px;color:#666">
        Booking reference: <code>${b.bookingId}</code>
      </p>
      <p style="margin:6px 0;font-size:13px;color:#666">
        You can view or cancel this booking any time at
        <a href="https://garage-platform.pages.dev/my-bookings">garage-platform.pages.dev/my-bookings</a>.
      </p>
    </div>
  `;

  await sendEmail(env, {
    to: b.customerEmail,
    subject: `FixDrive · Booking confirmed at ${b.garageName}`,
    html,
  });
}

export async function sendPasswordReset(
  env: { BREVO_API_KEY?: string; RESEND_API_KEY?: string; EMAIL_FROM?: string },
  args: { email: string; name: string; url: string }
): Promise<void> {
  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#222">
      <div style="font-size:24px;font-weight:700;background:linear-gradient(135deg,#0f3460,#531d5a);-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:16px">FixDrive</div>
      <h2 style="margin:0 0 12px;font-size:20px">Reset your password</h2>
      <p style="margin:0 0 16px">Hi ${escapeHtml(args.name)}, someone (hopefully you) asked to reset your FixDrive password.</p>
      <p style="margin:18px 0">
        <a href="${args.url}" style="display:inline-block;background:linear-gradient(135deg,#0f3460,#531d5a);color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600">
          Set a new password
        </a>
      </p>
      <p style="margin:8px 0;font-size:13px;color:#666">The link expires in 1 hour. If you didn't request this, you can ignore this email — your account stays safe.</p>
      <p style="margin:12px 0;font-size:12px;color:#888;word-break:break-all">Or paste this link into your browser:<br/>${args.url}</p>
    </div>`;
  await sendEmail(env as Bindings, {
    to: args.email,
    subject: "Reset your FixDrive password",
    html,
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === '"' ? "&quot;" : "&#39;"
  );
}
