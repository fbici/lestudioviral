import { env } from "../../../lib/worker-env";
import { handleContact } from "../../../features/contact/handler";
export async function POST(request: Request) {
  return handleContact(request, {
    CONTACT_LIMIT: env.CONTACT_LIMIT,
    NEXT_PUBLIC_SUPABASE_URL:
      env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY:
      env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY,
    TURNSTILE_SECRET_KEY:
      env.TURNSTILE_SECRET_KEY ?? process.env.TURNSTILE_SECRET_KEY,
    BREVO_API_KEY: env.BREVO_API_KEY ?? process.env.BREVO_API_KEY,
    BREVO_SENDER_EMAIL:
      env.BREVO_SENDER_EMAIL ?? process.env.BREVO_SENDER_EMAIL,
    BREVO_SENDER_NAME: env.BREVO_SENDER_NAME ?? process.env.BREVO_SENDER_NAME,
  });
}
