import { Appointments } from "@/components/workspace/pages";
import { requireSession } from "@/lib/backend";
export default async function Page() {
  const user = await requireSession();
  return <Appointments user={user} history />;
}
