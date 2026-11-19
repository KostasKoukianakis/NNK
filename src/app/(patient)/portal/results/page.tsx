import { Results } from "@/components/workspace/pages";
import { requireSession } from "@/lib/backend";
export default async function Page() {
  const user = await requireSession();
  return <Results user={user} />;
}
