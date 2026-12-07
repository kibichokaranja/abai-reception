import { BrandHeader } from "@/components/BrandHeader";
import { StaffFeedbackList } from "@/components/StaffFeedbackList";
import { StaffLoginForm } from "@/components/StaffLoginForm";
import { getStaffSession } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";

export default async function ManagementPage() {
  const session = await getStaffSession();
  const authenticated = session?.role === "management";
  const greeting = authenticated
    ? await staffGreetingForSession(session)
    : null;

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      {authenticated ? (
        <StaffFeedbackList
          title="Management"
          canExport={false}
          canManageUsers={false}
          canModerate
        />
      ) : (
        <StaffLoginForm
          title="Management login"
          description="Sign in with your username and password. Until users exist, the env bootstrap password alone still works. What you see is controlled by the owner."
          loginPath="/api/management/login"
        />
      )}
    </div>
  );
}
