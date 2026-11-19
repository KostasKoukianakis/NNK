import { Overview } from "@/components/workspace/pages";
import { requireSession } from "@/lib/backend";
export default async function Page() {
  const user = await requireSession();
  return <Overview user={user} />;
}
