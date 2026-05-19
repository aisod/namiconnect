import Link from "next/link";
import { PublicShell } from "@/components/public-shell";
import { SubmitButton } from "@/components/ui";
import { demoPassword } from "@/lib/constants";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string; reset?: string }>;
}) {
  const params = await searchParams;
  return (
    <PublicShell>
      <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_440px] lg:px-8">
        <section className="order-2 lg:order-1">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700 ring-1 ring-brand-100">
              Jobs, hackathons, trainings and more
            </p>
            <h1 className="text-4xl font-black text-ink sm:text-5xl">Find and manage opportunity across Namibia.</h1>
            <p className="mt-4 text-base leading-7 text-slate-600">
              NamiConnect brings job seekers, companies, and platform admins into one practical workspace with
              applications, messages, sessions, and opportunity moderation.
            </p>
            <div className="mt-6 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-4 shadow-soft ring-1 ring-slate-200">
                <strong className="block text-ink">Job seekers</strong>
                Discover and track every application.
              </div>
              <div className="rounded-xl bg-white p-4 shadow-soft ring-1 ring-slate-200">
                <strong className="block text-ink">Companies</strong>
                Publish and review opportunities.
              </div>
              <div className="rounded-xl bg-white p-4 shadow-soft ring-1 ring-slate-200">
                <strong className="block text-ink">Admins</strong>
                Moderate the local ecosystem.
              </div>
            </div>
          </div>
        </section>
        <section className="order-1 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-200 sm:p-7 lg:order-2">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-ink">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Use a seeded account or your local sign-up.</p>
          </div>
          {params.error ? (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
              {params.error === "suspended" ? "This account is suspended." : "Invalid email or password."}
            </div>
          ) : null}
          {params.reset ? (
            <div className="mb-4 rounded-lg bg-brand-50 p-3 text-sm font-semibold text-brand-700">
              Password updated. You can log in now.
            </div>
          ) : null}
          <form action="/api/login" className="grid gap-4" method="post">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Email
              <input
                className="min-h-11 rounded-lg border border-slate-200 px-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                defaultValue="seeker@namiconnect.local"
                name="email"
                type="email"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Password
              <input
                className="min-h-11 rounded-lg border border-slate-200 px-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                defaultValue={demoPassword}
                name="password"
                type="password"
              />
            </label>
            <SubmitButton>Log in</SubmitButton>
          </form>
          <div className="mt-5 grid gap-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
            <p className="font-bold text-ink">Demo accounts, same password:</p>
            <p>seeker@namiconnect.local</p>
            <p>employer@namiconnect.local</p>
            <p>admin@namiconnect.local</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <Link className="font-semibold text-brand-700" href="/forgot-password">
              Forgot password?
            </Link>
            <Link className="font-semibold text-brand-700" href="/signup">
              Create account
            </Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
