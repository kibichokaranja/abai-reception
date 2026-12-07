import { redirect } from "next/navigation";
import { BrandHeader } from "@/components/BrandHeader";
import { ReceptionFeedbackList } from "@/components/ReceptionFeedbackList";
import { getStaffSession } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";
import {
  homePathForRole,
  loginRedirectForPortal,
} from "@/lib/staff-routes";

export default async function ReceptionPage() {
  const session = await getStaffSession();
  if (!session) {
    redirect(loginRedirectForPortal("/reception"));
  }
  if (session.role !== "reception") {
    redirect(homePathForRole(session.role));
  }

  const greeting = await staffGreetingForSession(session);

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      <ReceptionFeedbackList />
    </div>
  );
}
