import { redirect } from "next/navigation";

export default async function OrgProfileRedirect() {
  redirect("/organization");
}
