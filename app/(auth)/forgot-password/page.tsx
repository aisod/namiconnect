import { requestPasswordResetAction } from "@/app/actions";
import { PublicShell } from "@/components/public-shell";
import { FormField, SubmitButton } from "@/components/ui";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const params = await searchParams;
  return (
    <PublicShell>
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center px-4 py-8 sm:px-6">
        <section className="w-full rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-200 sm:p-7">
          <h1 className="text-3xl font-black text-ink">Forgot your password?</h1>
          <p className="mt-2 text-sm text-slate-500">
            This local MVP stores a reset preview as an in-app notification instead of sending email.
          </p>
          {params.sent ? (
            <div className="mt-4 rounded-lg bg-brand-50 p-3 text-sm font-semibold text-brand-700">
              If that account exists, a local reset notice was created.
            </div>
          ) : null}
          <form action={requestPasswordResetAction} className="mt-6 grid gap-4">
            <FormField label="Email" name="email" required type="email" />
            <SubmitButton>Generate reset preview</SubmitButton>
          </form>
        </section>
      </main>
    </PublicShell>
  );
}
