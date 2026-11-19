import { Results } from "@/components/workspace/pages";
import { requireStaff } from "@/lib/backend";
export default async function Page() {
  const user = await requireStaff();
  return <Results user={user} />;
}
