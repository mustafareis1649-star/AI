import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/actions/auth";
import { Sparkles } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [dbUser, subscription] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id } }),
    prisma.subscription.findUnique({ where: { userId: user.id } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet to-teal">
        <Sparkles className="h-6 w-6 text-background" />
      </div>
      <div>
        <h1 className="font-display text-2xl font-semibold">
          Hoş geldin, {dbUser?.fullName ?? user.email}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Planınız: <span className="text-violet-light">{subscription?.plan ?? "FREE"}</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Sohbet arayüzü Faz 2'de bu sayfaya eklenecek.
        </p>
      </div>
      <form action={signOutAction}>
        <Button type="submit" variant="outline">
          Çıkış Yap
        </Button>
      </form>
    </div>
  );
}
