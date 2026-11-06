import type { Metadata } from "next";
import { ContactFaq } from "@/components/contact/contact-faq";
import { ContactView } from "@/components/contact/contact-view";

export const metadata: Metadata = {
  title: "Επικοινωνία",
};

export default function ContactPage() {
  return (
    <>
      <ContactView />
      <ContactFaq />
    </>
  );
}
