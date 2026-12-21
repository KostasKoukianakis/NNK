import { requireAccount } from "@/lib/auth/session";
import { dashboardAppointments } from "@/lib/queries/dashboard";
import { DashboardHeading } from "@/components/dashboard/shell";
import { AppointmentList } from "@/components/dashboard/appointment-list";

export default async function AppointmentsPage() {
  await requireAccount(["patient"]);
  const rows = await dashboardAppointments();
  return <><DashboardHeading label="Πρόγραμμα επισκέψεων" title="Τα ραντεβού μου">Η πορεία των αιτημάτων σας και οι επιβεβαιωμένες επισκέψεις.</DashboardHeading><AppointmentList appointments={rows.filter(a=>a.status!=="completed")} /></>;
}
