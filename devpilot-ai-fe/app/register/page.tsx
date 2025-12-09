import { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register | DevPilot AI",
  description: "Create your DevPilot AI account",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join DevPilot AI and supercharge your development"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
