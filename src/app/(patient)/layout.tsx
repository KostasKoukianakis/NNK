import type { ReactNode } from "react";
import { requireSession } from "@/lib/backend";
import { WorkspaceShell } from "@/components/workspace/shell";
import { access } from "node:fs/promises";
import path from "node:path";
export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireSession();
  const [heart, figure] = await Promise.all(
    ["Translucent Blue Glass Heart.webp", "Translucent Anatomical Mannequin Bust.webp"].map(file =>
      access(path.join(process.cwd(), "public", "images", "dashboard", file)).then(() => true, () => false),
    ),
  );
  return <WorkspaceShell user={user} artwork={{ heart, figure }}>{children}</WorkspaceShell>;
}
