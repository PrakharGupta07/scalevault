import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client for privileged server-only operations (order creation
 * during checkout, Razorpay webhook writes). Bypasses RLS — never import
 * this from a Client Component or expose the key to the browser.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
