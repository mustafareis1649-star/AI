"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

export type ActionState = {
  success: boolean;
  message: string;
};

function siteUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return {
        success: false,
        message: "E-posta adresiniz henüz doğrulanmadı. Gelen kutunuzu kontrol edin.",
      };
    }
    return { success: false, message: "E-posta veya şifre hatalı." };
  }

  redirect("/dashboard");
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl()}/auth/confirm`,
    },
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return { success: false, message: "Bu e-posta adresi zaten kayıtlı." };
    }
    return { success: false, message: "Kayıt sırasında bir hata oluştu." };
  }

  if (data.user) {
    await prisma.user.upsert({
      where: { id: data.user.id },
      update: { email: parsed.data.email, fullName: parsed.data.fullName },
      create: {
        id: data.user.id,
        email: parsed.data.email,
        fullName: parsed.data.fullName,
      },
    });

    await prisma.subscription.upsert({
      where: { userId: data.user.id },
      update: {},
      create: { userId: data.user.id, plan: "FREE", status: "ACTIVE" },
    });
  }

  return {
    success: true,
    message: "Hesabınız oluşturuldu! Devam etmek için e-postanızı doğrulayın.",
  };
}

export async function signInWithGoogleAction() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl()}/auth/callback`,
      queryParams: { access_type: "offline", prompt: "consent" },
    },
  });

  if (error || !data.url) {
    redirect("/login?error=google_oauth_failed");
  }

  redirect(data.url);
}

export async function forgotPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/reset-password`,
  });

  // Always return success to avoid leaking which emails are registered.
  return {
    success: true,
    message: "E-posta adresiniz kayıtlıysa, şifre sıfırlama bağlantısı gönderildi.",
  };
}

export async function resetPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { success: false, message: "Şifre güncellenemedi. Bağlantının süresi dolmuş olabilir." };
  }

  redirect("/login?reset=success");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

/** Used by the confirm route to know where the request originated from. */
export async function getRequestOrigin() {
  const headersList = await headers();
  return headersList.get("origin") ?? siteUrl();
}
