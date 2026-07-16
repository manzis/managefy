import { getServerSession } from "next-auth";
import { authOptions } from "../../../api/auth/[...nextauth]/route";
import AdminOverview from "./AdminOverview";
import EmployeeOverview from "./EmployeeOverview";
import { redirect } from "next/navigation";

export default async function OverviewPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "admin") {
    return <AdminOverview />;
  }

  if (session.user.role === "employee") {
    return <EmployeeOverview session={session} />;
  }

  // Fallback
  return <AdminOverview />;
}
