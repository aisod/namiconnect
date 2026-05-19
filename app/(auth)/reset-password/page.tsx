import { resetPasswordAction } from "@/app/actions";
import { PublicShell } from "@/components/public-shell";
import { FormField, SubmitButton } from "@/components/ui";
import { demoPassword } from "@/lib/constants";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <PublicShell>
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center px-4 py-8 sm:px-6">
        <section className="w-full rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-200 sm:p-7">
          <h1 className="text-3xl font-black text-ink">Set new password</h1>
          <p className="mt-2 text-sm text-slate-500">Use this local reset form for demo accounts and test sign-ups.</p>
          {params.error ? (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
              Enter an existing account email and password.
            </div>
          ) : null}
          <form action={resetPasswordAction} className="mt-6 grid gap-4">
            <FormField defaultValue="seeker@namiconnect.local" label="Email" name="email" required type="email" />
            <FormField defaultValue={demoPassword} label="New password" name="password" required type="password" />
            <SubmitButton>Update password</SubmitButton>
          </form>
        </section>
      </main>
    </PublicShell>
  );
}
