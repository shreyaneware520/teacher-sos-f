import React from 'react';
import { GraduationCap, LogOut, LucideIcon, Menu, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import { Avatar, IconButton, Loading } from './ui';

export type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean };
export type NavGroup = { title?: string; items: NavItem[] };

export function Brand({ portal }: { portal: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white"><GraduationCap className="size-6" aria-hidden /></span>
      <span className="leading-tight"><span className="block font-semibold">School of Scholars</span><span className="block text-sm opacity-75">{portal}</span></span>
    </span>
  );
}

/** Sidebar on wide screens, slide-in menu on phones and tablets. */
export function Shell({ portal, groups, home, account, actions }: { portal: string; groups: NavGroup[]; home: string; account: string; actions?: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = React.useState(false);
  const main = React.useRef<HTMLElement>(null);
  React.useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  React.useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', close);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', close); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <div className="min-h-dvh lg:pl-64 print:pl-0">
      <a href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus(); }} className="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      {open && <div aria-hidden className="fixed inset-0 z-30 bg-navy/60 backdrop-blur-[2px] lg:hidden" onClick={() => setOpen(false)} />}
      <aside id="navigation" className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 max-w-[85vw] flex-col bg-navy text-white shadow-2xl transition-transform duration-200 lg:visible lg:translate-x-0 lg:shadow-none ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="flex items-center justify-between py-4 pr-2 pl-4"><Link to={home}><Brand portal={portal} /></Link><IconButton icon={X} label="Close menu" className="text-white hover:bg-navy-soft hover:text-white lg:hidden" onClick={() => setOpen(false)} /></div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-color:#46597a_transparent] [scrollbar-width:thin]">
          {groups.map((group, index) => (
            <div key={group.title || index} className="mt-3 first:mt-0">
              {group.title && <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-white/55 uppercase">{group.title}</p>}
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 text-[0.9rem] transition-colors ${isActive ? 'bg-brand-bright font-medium text-white shadow-sm' : 'text-white/85 hover:bg-navy-soft hover:text-white'}`}>
                  <Icon className="size-[1.1rem] shrink-0" aria-hidden />{label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button type="button" onClick={logout} className="m-3 flex min-h-11 items-center gap-3 rounded-lg px-3 text-white/85 transition-colors hover:bg-navy-soft hover:text-white"><LogOut className="size-[1.1rem]" aria-hidden />Log out</button>
      </aside>
      <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white/95 px-3 backdrop-blur sm:px-6">
        <IconButton icon={Menu} label="Open menu" aria-expanded={open} aria-controls="navigation" className="lg:hidden" onClick={() => setOpen(true)} />
        <span className="min-w-0 truncate font-semibold lg:hidden">{portal}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {actions}
          <Link to={account} aria-label="My account" className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-tint">
            <span className="hidden text-right leading-tight sm:block"><span className="block text-sm font-medium">{user?.name}</span><span className="block text-xs text-muted">{user?.designation || user?.classAssigned || user?.role}</span></span>
            <Avatar name={user?.name} />
          </Link>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-7xl p-4 outline-none sm:p-6 print:max-w-none print:p-0">
        <React.Suspense fallback={<Loading />}><Outlet /></React.Suspense>
      </main>
    </div>
  );
}

