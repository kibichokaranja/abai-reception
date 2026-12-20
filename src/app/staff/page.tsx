import { redirect } from "next/navigation";
import { BrandHeader } from "@/components/BrandHeader";
import { StaffFeedbackList } from "@/components/StaffFeedbackList";
import { getStaffSession } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";
import {
  homePathForRole,
  loginRedirectForPortal,
} from "@/lib/staff-routes";

export default async function StaffPage() {
  const session = await getStaffSession();
  if (!session) {
    redirect(loginRedirectForPortal("/staff"));
  }
  if (session.role !== "owner") {
    redirect(homePathForRole(session.role));
  }

  const greeting = await staffGreetingForSession(session);

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      <StaffFeedbackList
        title="Guest Feedback"
        canExport
        canManageUsers
        canEditPermissions
        canModerate
        defaultPendingMode
      />
    </div>
  );
}
