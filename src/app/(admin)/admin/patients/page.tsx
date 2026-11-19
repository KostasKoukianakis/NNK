import { Patients } from "@/components/workspace/pages";
import { requireStaff } from "@/lib/backend";
export default async function Page() {
  const user = await requireStaff();
  return <Patients user={user} />;
}
