import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { pushConfigured, sendPushToAll } from "@/lib/push";

const Payload = z.object({
  title: z.string().min(1).max(80),
  body: z.string().min(1).max(200),
  url: z.string().startsWith("/").max(300).optional(),
  image: z.string().url().max(500).optional(),
});

/** Admin only: broadcast a drop alert to every subscriber. */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!pushConfigured) return NextResponse.json({ error: "Push keys are not set" }, { status: 503 });
  const parsed = Payload.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the title, message and link" }, { status: 400 });

  const result = await sendPushToAll({ ...parsed.data, tag: "drop" });
  return NextResponse.json(result);
}
