import { requireAccount } from "@/lib/auth/session";
import { dashboardAppointments } from "@/lib/queries/dashboard";
import { DashboardHeading } from "@/components/dashboard/shell";
import { AppointmentList } from "@/components/dashboard/appointment-list";

export default async function StaffAppointmentsPage() {
  const account = await requireAccount(["admin","doctor"]);
  const rows = await dashboardAppointments();
  return <><DashboardHeading label="Πρόγραμμα επισκέψεων" title={account.role === "doctor" ? "Τα ραντεβού μου" : "Διαχείριση ραντεβού"}>Επιβεβαιώστε ένα αίτημα, ακυρώστε μια επίσκεψη ή σημειώστε την ολοκλήρωσή της.</DashboardHeading><AppointmentList appointments={rows} staff /></>;
}
