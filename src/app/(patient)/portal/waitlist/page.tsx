import { WaitingList } from "@/components/workspace/operations";
import { requireSession } from "@/lib/backend";
export default async function Page() {
  return <WaitingList user={await requireSession()}/>;
}
