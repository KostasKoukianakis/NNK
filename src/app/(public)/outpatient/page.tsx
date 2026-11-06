import type { Metadata } from "next";
import { OutpatientView } from "@/components/content/outpatient-view";

export const metadata: Metadata = {
  title: "Εξωτερικά ιατρεία",
};

export default function OutpatientPage() {
  return <OutpatientView />;
}
