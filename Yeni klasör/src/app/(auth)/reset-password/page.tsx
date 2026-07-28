import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Şifreyi Sıfırla" };

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Yeni şifre belirleyin"
      subtitle="Hesabınız için yeni bir şifre oluşturun"
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
