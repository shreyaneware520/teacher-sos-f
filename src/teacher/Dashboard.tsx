import { Link } from 'react-router-dom';
import { AttendancePhotoRow, Banner, Card, Empty, Loaded, NoticeCard, PageHeader, shortDay, showDate, Stats, today, useApi, weekday } from '@sos/shared';
import { PeriodList } from '../DayTimetable';
import { dayState } from './SelfService';

const more = 'text-sm font-medium text-brand hover:underline';
const DAY_NAMES: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };

export function Dashboard() {
  const query = useApi('/teacher/dashboard');
  const status = useApi('/teacher/self-service/status');
  const record = status.data?.record;
  const { type, complete } = dayState(status.data);
  const state = complete ? 'Checked out' : type === 'Check-Out' ? 'Checked in' : record?.status === 'Absent' ? 'Marked absent' : 'Not checked in';
  const { teacher, kpis, todayDay, timetable = [], notices = [], geotaggedAttendance = [] } = query.data || {};
  return <>
    <PageHeader title={teacher ? `Welcome, ${teacher.name}` : 'Dashboard'} detail={`${weekday(today())}, ${showDate(today())}`} />
    <Loaded query={query}>{query.data && <div className="grid min-w-0 gap-5">
      {state !== 'Checked out' && status.data && <Banner tone={state === 'Checked in' ? 'good' : 'warn'}>{state === 'Checked in' ? `You checked in at ${record.check_in_time}.` : `${state} today.`} <Link to="/teacher/self-service" className="font-semibold underline">{state === 'Checked in' ? 'Check out' : 'Check in now'}</Link></Banner>}
      <Stats items={[
        { label: 'My attendance', value: status.data ? state : '—', tone: 'brand' }, { label: 'Classes', value: kpis?.myClassesCount, note: kpis?.classLabels },
        { label: 'Students present today', value: kpis?.presentToday, note: kpis && `${kpis.absentToday} absent, ${kpis.totalRoster} marked`, tone: 'good' }, { label: 'Pending leave requests', value: kpis?.pendingLeaves, tone: 'warn' }
      ]} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title={todayDay === shortDay(today()) ? 'Today’s timetable' : `Timetable for ${DAY_NAMES[todayDay] || todayDay}`} className="min-w-0" flush action={<Link className={more} to="/teacher/timetable">Full week</Link>}><PeriodList slots={timetable} ownId={teacher?.id} /></Card>
        <Card title="My latest check-ins" className="min-w-0" flush action={<Link className={more} to="/teacher/self-service">All</Link>}>{geotaggedAttendance.length ? <ul>{geotaggedAttendance.slice(0, 3).map((event: any) => <AttendancePhotoRow key={event.id} event={event} />)}</ul> : <Empty>No check-ins yet.</Empty>}</Card>
      </div>
      <section className="grid min-w-0 gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Latest notices</h2><Link className={more} to="/teacher/notices">All notices</Link></div>
        {notices.length ? notices.slice(0, 3).map((notice: any) => <NoticeCard key={notice.id} notice={notice} />) : <Card><Empty>No notices yet.</Empty></Card>}
      </section>
    </div>}</Loaded>
  </>;
}
