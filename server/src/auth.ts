import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { Prisma } from "./db";
import { sendPasswordReset } from "./lib/notify";

type Env = {
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  WEB_ORIGIN: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
};

export function buildAuth(prisma: Prisma, env: Env) {
  return betterAuth({
    database: prismaAdapter(prisma, { provider: "sqlite" }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: [
      ...env.WEB_ORIGIN.split(",").map((s) => s.trim()),
      "https://*.trycloudflare.com",
      "https://*.garage-platform.pages.dev",
    ],
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      sendResetPassword: async ({ user, url, token }) => {
        // Better Auth may construct `url` against BETTER_AUTH_URL (the worker
        // host) which 404s. Always point the email at the Pages site where
        // ResetPassword.tsx lives — the first allowed origin in WEB_ORIGIN
        // that's an https://*.pages.dev URL, or fall back to whatever Better
        // Auth gave us.
        const pagesOrigin = env.WEB_ORIGIN.split(",")
          .map((s) => s.trim())
          .find((o) => o.startsWith("https://") && o.endsWith(".pages.dev"));
        const finalUrl = pagesOrigin
          ? `${pagesOrigin}/reset-password?token=${encodeURIComponent(token)}`
          : url;
        console.log("[auth] reset url =", finalUrl);
        await sendPasswordReset(env, {
          email: user.email,
          name: user.name ?? "there",
          url: finalUrl,
        });
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "CUSTOMER",
          input: false,
        },
      },
    },
    // Pages (pages.dev) and Worker (workers.dev) are different sites, so the
    // session cookie must be SameSite=None; Secure to survive cross-site XHR.
    advanced: {
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
        httpOnly: true,
      },
    },
  });
}

export type Auth = ReturnType<typeof buildAuth>;
