import { redirect } from "next/navigation";
import { BrandHeader } from "@/components/BrandHeader";
import { StaffLoginForm } from "@/components/StaffLoginForm";
import { getStaffSession } from "@/lib/staff-auth";
import { resolvePostLoginPath } from "@/lib/staff-routes";

type LoginPageProps = {
  searchParams?: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getStaffSession();
  const params = (await searchParams) ?? {};
  const nextRaw = params.next;
  const next =
    typeof nextRaw === "string"
      ? nextRaw
      : Array.isArray(nextRaw)
        ? nextRaw[0]
        : undefined;

  if (session) {
    redirect(resolvePostLoginPath(session.role, next));
  }

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact />
      <StaffLoginForm
        title="Staff login"
        description="Sign in with your username and password"
        loginPath="/api/login"
      />
    </div>
  );
}
