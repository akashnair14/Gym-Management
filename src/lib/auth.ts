import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { Resend } from "resend";
import { db } from "@/db";

const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder");

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      if (
        !process.env.RESEND_API_KEY ||
        process.env.RESEND_API_KEY === "re_placeholder"
      ) {
        console.log(`[Email Verification] ${user.email}: ${url}`);
        return;
      }
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "GymFlow <onboarding@resend.dev>",
        to: user.email,
        subject: "Verify your GymFlow email",
        text: `Hi ${user.name},\n\nClick the link below to verify your email:\n${url}\n\n— GymFlow`,
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  trustedOrigins: [
    "http://localhost:3000",
    "https://gym-management-six-ashy.vercel.app",
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
  ],
});
