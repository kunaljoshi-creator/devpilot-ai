import { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login | DevPilot AI",
  description: "Sign in to your DevPilot AI account",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to continue to your dashboard"
    >
      <LoginForm />
    </AuthLayout>
  );
}
