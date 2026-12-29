import { Link } from 'react-router-dom';
import { Card, countStatus, dayKey, Empty, Loaded, NoticeCard, PageHeader, shortDay, showDate, Stats, today, useApi, weekday } from '@sos/shared';
import { StatusDonut } from '@sos/shared/charts';
import { PeriodList } from '../DayTimetable';

const more = 'text-sm font-medium text-brand hover:underline';
export default function Home() {
  const query = useApi('/student/dashboard');
  const attendance = useApi('/student/attendance');
  const { student, kpis, timetable = [], todayDay, assignments = [], notices = [], results = [] } = query.data || {};
  const due = assignments.filter((item: any) => dayKey(item.due_date) >= today());
  const totals = countStatus(attendance.data?.records || []);
  return <>
    <PageHeader title={student ? `Hello, ${student.name}` : 'Dashboard'} detail={student && `${student.class_name}-${student.section}, roll ${student.roll_no}. ${weekday(today())}, ${showDate(today())}`} />
    <Loaded query={query}>{query.data && <div className="grid min-w-0 gap-5">
      <Stats items={[
        { label: 'Attendance', value: kpis?.attendancePercentage == null ? '—' : `${kpis.attendancePercentage}%`, tone: 'brand', note: `${totals.total} periods recorded` }, { label: 'Subjects', value: kpis?.totalSubjects },
        { label: 'Assignments due', value: due.length, tone: due.length ? 'warn' : undefined }, { label: 'Exam results', value: results.length }
      ]} />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <Card title={todayDay === shortDay(today()) ? 'Today’s timetable' : `Timetable for ${todayDay}`} className="min-w-0 lg:col-span-2" flush action={<Link className={more} to="/student/timetable">Full week</Link>}><PeriodList slots={timetable} /></Card>
        <div className="grid gap-5">
          <Card title="Attendance" action={<Link className={more} to="/student/attendance">Details</Link>}><Loaded query={attendance} empty={!totals.total} message="No attendance recorded yet."><StatusDonut data={(['Present', 'Half Day', 'Absent'] as const).map((name) => ({ name, value: totals[name] }))} /></Loaded></Card>
          <Card title="Due next" flush action={<Link className={more} to="/student/assignments">All</Link>}>{due.length ? <ul>{due.slice(0, 4).map((item: any) => <li key={item.id} className="border-b border-line px-5 py-3 last:border-0"><p className="font-medium">{item.title}</p><p className="text-sm text-muted">{item.subject}, due {showDate(item.due_date)}</p></li>)}</ul> : <Empty>Nothing is due.</Empty>}</Card>
        </div>
      </div>
      <section className="grid min-w-0 gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Latest notices</h2><Link className={more} to="/student/notices">Notice board</Link></div>
        {notices.length ? notices.slice(0, 3).map((notice: any) => <NoticeCard key={notice.id} notice={notice} />) : <Card><Empty>No notices yet.</Empty></Card>}
      </section>
    </div>}</Loaded>
  </>;
}
