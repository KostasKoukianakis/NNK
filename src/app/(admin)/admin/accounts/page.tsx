import { Accounts } from "@/components/workspace/admin";
import { requireStaff } from "@/lib/backend";
export default async function Page() {
  const user = await requireStaff();
  return <Accounts user={user} />;
}
