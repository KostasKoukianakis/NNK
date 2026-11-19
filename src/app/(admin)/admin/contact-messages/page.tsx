import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/backend";
import { ContactInbox } from "@/components/workspace/contact-inbox";

export default async function Page() {
  const user = await requireStaff();
  if (!user.permissions.includes("contact:manage")) redirect("/admin");
  return <ContactInbox technicalOnly={user.role === "it"} />;
}
