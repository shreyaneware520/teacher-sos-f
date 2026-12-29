import React from 'react';
import { BookOpen, ChevronRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Brand, schoolCampus } from '@sos/shared';

const portals = [
  { to: '/teacher/login', icon: BookOpen, title: 'I am a teacher', detail: 'Attendance, classes, marks and leave', badge: 'Staff & Faculty' },
  { to: '/student/login', icon: GraduationCap, title: 'I am a student', detail: 'Attendance, assignments, results and timetable', badge: 'Student Access' }
];

export function Portals() {
  React.useEffect(() => { document.title = 'School of Scholars, Katol'; }, []);
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-gradient-to-br from-[#0d192e] via-navy to-[#0a2a66] p-4 text-white sm:p-6">
      <div aria-hidden className="pointer-events-none absolute -top-28 -left-24 size-96 rounded-full bg-brand-bright/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-28 size-80 rounded-full border-[3rem] border-white/5" />

      <div className="animate-fade-up relative z-10 w-full max-w-lg rounded-2xl border border-white/15 bg-white/8 p-5 shadow-2xl shadow-black/30 backdrop-blur-md sm:p-8">
        <Brand portal="Katol" />

        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-xl border border-white/15 bg-navy/50">
          <img src={schoolCampus} alt="School of Scholars, Katol campus" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
          <p className="absolute right-3.5 bottom-2.5 left-3.5 text-xs font-medium text-white/90">School of Scholars, Katol Campus</p>
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">Who is signing in?</h1>
        <p className="mt-1 text-sm text-white/75">Select your portal to continue to your school account.</p>

        <ul className="mt-5 grid gap-3">
          {portals.map(({ to, icon: Icon, title, detail, badge }) => (
            <li key={to}>
              <Link
                to={to}
                className="group flex items-center gap-3.5 rounded-xl bg-white p-4 text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:bg-tint hover:shadow-md sm:gap-4 sm:p-5"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold tracking-wider text-brand uppercase">{badge}</span>
                  <span className="block font-semibold text-ink">{title}</span>
                  <span className="block text-sm text-muted">{detail}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
