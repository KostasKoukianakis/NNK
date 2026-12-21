"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BotProtection } from "@/components/forms/bot-protection";
import { Text as T } from "@/components/i18n/locale-provider";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const [attempt, setAttempt] = useState(0);
  const params = useSearchParams();
  return <form className="mt-8 grid gap-5" action={form => { setAttempt(v => v + 1); action(form); }}>
    <input type="hidden" name="next" value={params.get("next") ?? ""} />
    <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="username" required /></div>
    <div className="grid gap-2"><Label htmlFor="password"><T>Κωδικός</T></Label><Input id="password" name="password" type="password" autoComplete="current-password" minLength={8} required /></div>
    <BotProtection purpose="login" resetKey={attempt} />
    {state?.error && <p className="text-sm text-[#8f3028]" role="alert"><T>{state.error}</T></p>}
    <Button type="submit" disabled={pending}><T>{pending ? "Σύνδεση…" : "Σύνδεση"}</T></Button>
  </form>;
}
