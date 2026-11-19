import { Content } from "@/components/workspace/admin";
export default async function Page({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const query = await searchParams;
  return <Content key={query.new ?? "list"} create={query.new === "1"} />;
}
