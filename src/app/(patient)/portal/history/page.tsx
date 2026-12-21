import { requireAccount } from "@/lib/auth/session";
import { dashboardAppointments } from "@/lib/queries/dashboard";
import { DashboardHeading } from "@/components/dashboard/shell";
import { AppointmentList } from "@/components/dashboard/appointment-list";

export default async function HistoryPage() {
  await requireAccount(["patient"]);
  const rows = await dashboardAppointments();
  return <><DashboardHeading label="Οι επισκέψεις σας" title="Ιστορικό επισκέψεων">Οι επισκέψεις που έχουν ολοκληρωθεί από το αρμόδιο προσωπικό.</DashboardHeading><AppointmentList appointments={rows.filter(a=>a.status==="completed").reverse()} /></>;
}
