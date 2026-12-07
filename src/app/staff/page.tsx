import { BrandHeader } from "@/components/BrandHeader";
import { StaffFeedbackList } from "@/components/StaffFeedbackList";
import { StaffLoginForm } from "@/components/StaffLoginForm";
import { getStaffSession } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";

export default async function StaffPage() {
  const session = await getStaffSession();
  const authenticated = session?.role === "owner";
  const greeting = authenticated
    ? await staffGreetingForSession(session)
    : null;

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      {authenticated ? (
        <StaffFeedbackList
          title="Guest Feedback"
          canExport
          canManageUsers
          canEditPermissions
          canModerate
        />
      ) : (
        <StaffLoginForm
          title="Owner login"
          description="Sign in with your username and password for full feedback, analytics, export, users, and dashboard visibility. Until users exist, the env bootstrap password alone still works."
          loginPath="/api/staff/login"
        />
      )}
    </div>
  );
}
