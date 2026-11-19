import { Calendar } from "@/components/workspace/operations";
import { requireSession } from "@/lib/backend";
export default async function Page() {
  return <Calendar user={await requireSession()}/>;
}
