import { revalidateTag } from "next/cache";
import { SITE_TAG } from "@/lib/data";
import { getServerClient } from "@/lib/supabase";

/** Called by the dashboard after a save. Only signed-in admins may trigger it. */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const sb = getServerClient();
  if (!sb || !token) return Response.json({ ok: false }, { status: 401 });

  const { data: user } = await sb.auth.getUser(token);
  if (!user.user) return Response.json({ ok: false }, { status: 401 });

  // Check the admins table with the user's own token (RLS: admins can read their own row)
  const { createClient } = await import("@supabase/supabase-js");
  const asUser = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: admin } = await asUser.from("admins").select("user_id").eq("user_id", user.user.id).maybeSingle();
  if (!admin) return Response.json({ ok: false }, { status: 403 });

  revalidateTag(SITE_TAG, { expire: 0 });
  return Response.json({ ok: true });
}
