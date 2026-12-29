import React from 'react';
import { BookOpen, Camera, CalendarCheck, CalendarDays, CalendarOff, ClipboardCheck, ClipboardList, GraduationCap, Images, LayoutDashboard, Megaphone, PartyPopper, Trophy, UserRound, Users } from 'lucide-react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage, NavGroup, NoticeBoard, RequireRole, Shell, useAuth } from '@sos/shared';
import { Portals } from './Portals';
import * as Student from './student/pages';
import { Academics } from './teacher/Academics';
import { CampusPhotos } from './teacher/CampusPhotos';
import { Classes, HolidaysPage, Leaves, Profile, Students, TeacherTimetable } from './teacher/pages';
import { Dashboard } from './teacher/Dashboard';
import { Results } from './teacher/Results';
import { RollCall } from './teacher/RollCall';
import { SelfService } from './teacher/SelfService';
import { StudentRecords } from './teacher/StudentRecords';

const StudentHome = React.lazy(() => import('./student/Home'));
const StudentAttendance = React.lazy(() => import('./student/Attendance'));

const teacherNav: NavGroup[] = [
  { items: [{ to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  { title: 'My work', items: [
    { to: '/teacher/self-service', label: 'My attendance', icon: Camera },
    { to: '/teacher/timetable', label: 'Timetable', icon: CalendarDays },
    { to: '/teacher/leaves', label: 'Leave', icon: CalendarOff }
  ] },
  { title: 'My classes', items: [
    { to: '/teacher/roll-call', label: 'Mark attendance', icon: ClipboardCheck },
    { to: '/teacher/records', label: 'Attendance records', icon: CalendarCheck },
    { to: '/teacher/classes', label: 'Classes', icon: BookOpen },
    { to: '/teacher/students', label: 'Students', icon: Users },
    { to: '/teacher/assignments', label: 'Assignments', icon: ClipboardList },
    { to: '/teacher/results', label: 'Marks and results', icon: Trophy }
  ] },
  { title: 'School', items: [
    { to: '/teacher/notices', label: 'Notice board', icon: Megaphone },
    { to: '/teacher/holidays', label: 'Holidays', icon: PartyPopper },
    { to: '/teacher/photos', label: 'Campus photos', icon: Images },
    { to: '/teacher/profile', label: 'Profile', icon: UserRound }
  ] }
];
const studentNav: NavGroup[] = [{ items: [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/student/results', label: 'Results', icon: Trophy },
  { to: '/student/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/student/notices', label: 'Notice board', icon: Megaphone },
  { to: '/student/profile', label: 'Profile', icon: GraduationCap }
] }];

function PortalSwitch({ selected }: { selected: 'teacher' | 'student' }) {
  const options = [
    { role: 'teacher' as const, to: '/teacher/login', label: 'Teacher' },
    { role: 'student' as const, to: '/student/login', label: 'Student' }
  ];
  return (
    <nav aria-label="Choose sign-in role" className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-tint p-1">
      {options.map((option) => (
        <Link key={option.role} to={option.to} aria-current={selected === option.role ? 'page' : undefined} className={`flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors ${selected === option.role ? 'bg-white text-brand shadow-sm' : 'text-muted hover:text-ink'}`}>
          {option.label}
        </Link>
      ))}
    </nav>
  );
}

/** Where an unknown address leads: the visitor's own portal, or the choice of portals. */
function Home() {
  const { user } = useAuth();
  return user ? <Navigate to={`/${user.role}`} replace /> : <Portals />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/teacher/login" element={<LoginPage role="teacher" title="Teacher" detail="Attendance, classes, marks and leave, on the same account as your mobile app." idLabel="Employee ID or email" idHint="Enter your employee ID or email" forgot="Ask the school office. An administrator can give you a new temporary password."><PortalSwitch selected="teacher" /></LoginPage>} />
      <Route path="/student/login" element={<LoginPage role="student" title="Student" detail="Your attendance, assignments, results and timetable." idLabel="Admission number or email" idHint="Enter your admission number or email" forgot="Ask your class teacher or the school office."><PortalSwitch selected="student" /></LoginPage>} />
      <Route element={<RequireRole role="teacher" loginPath="/teacher/login" />}>
        <Route path="/teacher" element={<Shell portal="Teacher" groups={teacherNav} home="/teacher" account="/teacher/profile" />}>
          <Route index element={<Dashboard />} />
          <Route path="self-service" element={<SelfService />} />
          <Route path="timetable" element={<TeacherTimetable />} />
          <Route path="leaves" element={<Leaves />} />
          <Route path="roll-call" element={<RollCall />} />
          <Route path="records" element={<StudentRecords />} />
          <Route path="classes" element={<Classes />} />
          <Route path="students" element={<Students />} />
          <Route path="assignments" element={<Academics />} />
          <Route path="results" element={<Results />} />
          <Route path="notices" element={<NoticeBoard detail="Notices for teachers and for everyone." />} />
          <Route path="holidays" element={<HolidaysPage />} />
          <Route path="photos" element={<CampusPhotos />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/teacher" replace />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="student" loginPath="/student/login" />}>
        <Route path="/student" element={<Shell portal="Student" groups={studentNav} home="/student" account="/student/profile" />}>
          <Route index element={<StudentHome />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="assignments" element={<Student.Assignments />} />
          <Route path="results" element={<Student.Results />} />
          <Route path="timetable" element={<Student.Timetable />} />
          <Route path="notices" element={<NoticeBoard detail="Notices for students and for everyone." />} />
          <Route path="profile" element={<Student.Profile />} />
          <Route path="*" element={<Navigate to="/student" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
