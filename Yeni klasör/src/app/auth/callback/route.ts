import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const redirectPath = searchParams.get("redirect") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      await prisma.user.upsert({
        where: { id: data.user.id },
        update: {
          email: data.user.email ?? undefined,
          fullName: (data.user.user_metadata?.full_name as string) ?? undefined,
          avatarUrl: (data.user.user_metadata?.avatar_url as string) ?? undefined,
        },
        create: {
          id: data.user.id,
          email: data.user.email ?? "",
          fullName: (data.user.user_metadata?.full_name as string) ?? null,
          avatarUrl: (data.user.user_metadata?.avatar_url as string) ?? null,
        },
      });

      await prisma.subscription.upsert({
        where: { userId: data.user.id },
        update: {},
        create: { userId: data.user.id, plan: "FREE", status: "ACTIVE" },
      });

      return NextResponse.redirect(`${origin}${redirectPath}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
}
