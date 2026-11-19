"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./shared";

export function useContactNotices(enabled: boolean) {
  const path = "/api/notifications?unread=true&limit=100";
  return useQuery<{ id: string }[]>({
    queryKey: ["nnk", path], queryFn: () => api(path), enabled,
    refetchInterval: 15000, refetchOnWindowFocus: true, retry: false,
  });
}

export function ContactAlert({ enabled }: { enabled: boolean }) {
  const notices = useContactNotices(enabled);
  if (!enabled || !notices.data?.length) return null;
  const count = notices.data.length;
  return <Link href="/admin/contact-messages" className="workspace-contact-alert"><Mail size={18} aria-hidden="true" /><span>{count === 1 ? "Έχετε ένα νέο μήνυμα επικοινωνίας." : `Έχετε ${count === 100 ? "99+" : count} νέα μηνύματα επικοινωνίας.`} <strong>Προβολή μηνυμάτων</strong></span></Link>;
}
