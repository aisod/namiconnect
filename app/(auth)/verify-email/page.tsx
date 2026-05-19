import { CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { ButtonLink } from "@/components/ui";

export default function VerifyEmailPage() {
  return (
    <PublicShell>
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center px-4 py-8 sm:px-6">
        <section className="w-full rounded-2xl bg-white p-7 text-center shadow-soft ring-1 ring-slate-200">
          <CheckCircle2 className="mx-auto size-14 text-brand-600" />
          <h1 className="mt-4 text-3xl font-black text-ink">Check your email</h1>
          <p className="mt-2 text-sm text-slate-500">
            Email delivery is disabled in this local MVP. This screen preserves the verification flow as an in-app preview.
          </p>
          <div className="mt-6">
            <ButtonLink href="/login">Back to login</ButtonLink>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
