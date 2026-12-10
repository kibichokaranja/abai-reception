import { redirect } from "next/navigation";
import { BrandHeader } from "@/components/BrandHeader";
import { StaffFeedbackList } from "@/components/StaffFeedbackList";
import { getStaffSession } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";
import {
  homePathForRole,
  loginRedirectForPortal,
} from "@/lib/staff-routes";

export default async function ItManagerPage() {
  const session = await getStaffSession();
  if (!session) {
    redirect(loginRedirectForPortal("/it"));
  }
  if (session.role !== "it_manager") {
    redirect(homePathForRole(session.role));
  }

  const greeting = await staffGreetingForSession(session);

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      <StaffFeedbackList
        title="IT manager — public review gate"
        canExport={false}
        canManageUsers={false}
        canModerate
        defaultPendingMode
        reviewGateEmphasis
      />
    </div>
  );
}
