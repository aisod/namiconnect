import { signupAction } from "@/app/actions";
import { PublicShell } from "@/components/public-shell";
import { FormField, SelectField, SubmitButton } from "@/components/ui";
import { demoPassword } from "@/lib/constants";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <PublicShell>
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl items-center px-4 py-8 sm:px-6">
        <section className="w-full rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-200 sm:p-7">
          <p className="mb-2 text-sm font-bold uppercase text-brand-700">Join NamiConnect</p>
          <h1 className="text-3xl font-black text-ink">Create a local account</h1>
          <p className="mt-2 text-sm text-slate-500">
            Job seekers can apply immediately. Employers get a company profile and opportunity tools.
          </p>
          {params.error === "exists" ? (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
              That email already exists.
            </div>
          ) : null}
          <form action={signupAction} className="mt-6 grid gap-4">
            <FormField label="Full name" name="name" required />
            <FormField label="Email" name="email" required type="email" />
            <FormField defaultValue={demoPassword} label="Password" name="password" required type="password" />
            <SelectField defaultValue="JOB_SEEKER" label="Account type" name="role">
              <option value="JOB_SEEKER">Job seeker</option>
              <option value="EMPLOYER">Employer / company</option>
            </SelectField>
            <FormField label="Company name" name="companyName" placeholder="Only needed for employer accounts" />
            <SubmitButton>Create account</SubmitButton>
          </form>
        </section>
      </main>
    </PublicShell>
  );
}
