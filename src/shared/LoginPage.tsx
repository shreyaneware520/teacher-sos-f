import React from 'react';
import { BookOpen, Eye, EyeOff, GraduationCap, KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Role, useAuth } from './auth';
import { useAction } from './hooks';
import { Brand } from './Shell';
import { Banner, Button, Field, Input } from './ui';
import schoolCampus from './assets/katol-school-campus.jpg';
export { schoolCampus };

const ROLE_META: Record<Role, { badge: string; icon: typeof ShieldCheck; accent: string }> = {
  admin: { badge: 'Administrator Portal', icon: ShieldCheck, accent: 'bg-brand-soft text-brand-ink' },
  teacher: { badge: 'Teacher Portal', icon: BookOpen, accent: 'bg-brand-soft text-brand-ink' },
  student: { badge: 'Student Portal', icon: GraduationCap, accent: 'bg-brand-soft text-brand-ink' }
};

export function LoginPage({ role, title, detail, idLabel, idHint, forgot, children }: { role: Role; title: string; detail: string; idLabel: string; idHint: string; forgot: string; children?: React.ReactNode }) {
  const { user, login, ended } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const { busy, error, setError, run } = useAction();
  const [form, setForm] = React.useState({ id: '', password: '', remember: true });
  const [visible, setVisible] = React.useState(false);
  const [help, setHelp] = React.useState(false);
  React.useEffect(() => { document.title = `${title} | School of Scholars, Katol`; }, [title]);
  if (user) return <Navigate to={from?.startsWith(`/${user.role}`) ? from : `/${user.role}`} replace />;

  const meta = ROLE_META[role];
  const RoleIcon = meta.icon;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!form.id.trim() || !form.password) { setError(`Enter your ${idLabel.toLowerCase()} and password.`); return; }
    void run(async () => {
      const signedIn = await login(form.id, form.password, role, form.remember);
      navigate(from?.startsWith(`/${signedIn.role}`) ? from : `/${signedIn.role}`, { replace: true });
    });
  };

  return (
    <div className="relative min-h-dvh bg-page lg:grid lg:grid-cols-[minmax(22rem,0.95fr)_1.05fr]">
      {/* Desktop Left Showcase Panel */}
      <aside className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0d192e] via-navy to-[#0a2a66] p-8 text-white lg:flex xl:p-12">
        <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-brand-bright/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-28 size-80 rounded-full border-[3rem] border-white/5" />
        <div aria-hidden className="pointer-events-none absolute right-12 bottom-24 size-48 rounded-full bg-brand/25 blur-2xl" />

        <div className="relative z-10">
          <Brand portal="Katol" />
        </div>

        <div className="relative z-10 my-auto py-8">
          <div className="group relative mb-8 aspect-[16/10] w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-2xl shadow-black/30">
            <img src={schoolCampus} alt="School of Scholars, Katol campus" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
            <div className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-wide text-white/90">School of Scholars, Katol Campus</p>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">ERP Portal</span>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-white/95 backdrop-blur-sm">
            <RoleIcon className="size-3.5" aria-hidden />
            {meta.badge}
          </span>
          <h2 className="mt-4 max-w-md text-3xl leading-tight font-semibold tracking-tight xl:text-4xl">{title} Workspace</h2>
          <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-white/75">{detail}</p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/60">
          <span>School of Scholars, Katol</span>
          <span>Secure School ERP</span>
        </div>
      </aside>

      {/* Login Form Side */}
      <main className="relative flex min-h-dvh min-w-0 items-center justify-center overflow-hidden bg-gradient-to-b from-tint via-page to-page px-4 py-6 sm:px-8 sm:py-10">
        <div aria-hidden className="pointer-events-none absolute -top-28 right-0 size-80 rounded-full bg-brand/8 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 -left-24 size-72 rounded-full bg-brand-bright/8 blur-3xl" />

        <section className="animate-fade-up relative z-10 w-full max-w-[27.5rem] overflow-hidden rounded-2xl bg-white shadow-xl shadow-navy/8 ring-1 ring-line/90">
          {/* Mobile & Tablet Campus Banner */}
          <div className="relative h-36 bg-navy sm:h-44 lg:hidden">
            <img src={schoolCampus} alt="School of Scholars, Katol campus" className="size-full object-cover opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/50 to-navy/35" />
            <div className="absolute inset-x-4 top-4 text-white sm:inset-x-6">
              <Brand portal="Katol" />
            </div>
            <p className="absolute right-4 bottom-3 left-4 text-xs font-medium text-white/85 sm:inset-x-6">School of Scholars, Katol Campus</p>
          </div>

          <div className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.accent}`}>
                <RoleIcon className="size-3.5" aria-hidden />
                {meta.badge}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">{title} sign in</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted lg:hidden">{detail}</p>

            {children}

            <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:gap-5" aria-busy={!!busy}>
              {ended && !error && <Banner tone="warn">Your session has ended. Please sign in again.</Banner>}
              <Banner>{error}</Banner>

              <Field label={idLabel} hint={idHint} icon={UserRound}>
                <Input
                  value={form.id}
                  onChange={(event) => { setForm({ ...form, id: event.target.value }); if (error) setError(''); }}
                  placeholder={idLabel === 'Email' ? 'name@school.edu.in' : `Enter your ${idLabel.toLowerCase()}`}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={!!error}
                  disabled={!!busy}
                  required
                />
              </Field>

              <Field
                label="Password"
                icon={KeyRound}
                end={
                  <button
                    type="button"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    title={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible(!visible)}
                    disabled={!!busy}
                    className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-tint hover:text-ink disabled:opacity-50"
                  >
                    {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                }
              >
                <Input
                  type={visible ? 'text' : 'password'}
                  value={form.password}
                  onChange={(event) => { setForm({ ...form, password: event.target.value }); if (error) setError(''); }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={!!error}
                  disabled={!!busy}
                  required
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <label className="flex min-h-10 cursor-pointer items-center gap-2 text-ink select-none">
                  <input
                    type="checkbox"
                    className="size-4 rounded accent-brand"
                    checked={form.remember}
                    onChange={(event) => setForm({ ...form, remember: event.target.checked })}
                    disabled={!!busy}
                  />
                  Keep me signed in
                </label>
                <button
                  type="button"
                  className="min-h-10 font-medium text-brand transition-colors hover:text-brand-bright hover:underline"
                  onClick={() => setHelp(!help)}
                >
                  Forgot password?
                </button>
              </div>

              {help && <Banner tone="warn">{forgot}</Banner>}

              <Button
                type="submit"
                busy={!!busy}
                className="mt-1 w-full shadow-md shadow-brand/20 transition-all hover:shadow-lg hover:shadow-brand/25 active:scale-[0.99]"
              >
                {busy ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
