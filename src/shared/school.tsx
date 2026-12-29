// Pieces that look the same in more than one portal.
import React from 'react';
import { MapPin } from 'lucide-react';
import { showDate, showDateTime, weekday } from './dates';
import { useApi } from './hooks';
import { mapLink, showCoordinates } from './location';
import { Badge, Card, Loaded, PageHeader, Photo, Select, StatusBadge } from './ui';

export const MapPoint = ({ latitude, longitude }: { latitude: unknown; longitude: unknown }) => (
  <a href={mapLink(latitude, longitude)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand tabular-nums hover:underline"><MapPin className="size-3.5 shrink-0" aria-hidden />{showCoordinates(latitude, longitude)}</a>
);

/** One geotagged check-in or check-out with its photo. */
export function AttendancePhotoRow({ event, name }: { event: any; name?: string }) {
  return (
    <li className="flex gap-4 border-b border-line p-4 last:border-0">
      <Photo src={event.photo_url} alt={`${name ? `${name} ` : ''}${event.attendance_type} photo`} className="size-20 shrink-0" />
      <div className="min-w-0">
        <p className="font-medium">{event.attendance_type}, {showDateTime(event.captured_at)}</p>
        <p className="text-sm break-words text-muted">{event.address}</p>
        <p className="text-sm"><MapPoint latitude={event.latitude} longitude={event.longitude} /></p>
      </div>
    </li>
  );
}

export function AssignmentList({ items, showClass }: { items: any[]; showClass?: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => (
      <article key={item.id} className="flex flex-col gap-2 rounded-xl border border-line bg-white p-5">
        <div className="flex items-center justify-between gap-2"><Badge tone="brand">{item.subject}</Badge><span className="text-sm text-muted">Due {showDate(item.due_date)}</span></div>
        <h2 className="font-semibold">{item.title}</h2>
        <p className="text-muted">{item.description}</p>
        <p className="mt-auto pt-2 text-sm text-muted">{showClass && `${item.class_name}-${item.section}, `}{item.max_marks} marks, by {item.teacher_name}</p>
      </article>
    ))}</div>
  );
}

export function ResultCard({ result, named }: { result: any; named?: boolean }) {
  return (
    <Card title={named ? `${result.student_name} (Roll ${result.roll_no})` : result.exam_name} action={<Badge tone="good">{Number(result.percentage)}%, grade {result.grade}</Badge>} flush>
      {named && <p className="px-5 pt-3 text-sm text-muted">{result.exam_name}, {result.class_name}-{result.section}</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left"><tbody>
          {(result.marks || []).map((mark: any) => <tr key={mark.subject} className="border-b border-line"><td className="px-4 py-2.5 sm:px-5">{mark.subject}</td><td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap sm:px-5">{mark.obtained} / {mark.total}</td></tr>)}
          <tr className="font-semibold"><td className="px-4 py-2.5 sm:px-5">Total</td><td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap sm:px-5">{Number(result.total_obtained)} / {Number(result.total_max)}</td></tr>
        </tbody></table>
      </div>
    </Card>
  );
}

export function NoticeBoard({ detail }: { detail: string }) {
  const query = useApi<{ notices: any[] }>('/notices');
  const notices = query.data?.notices || [];
  return <>
    <PageHeader title="Notice board" detail={detail} />
    <Loaded query={query} empty={!notices.length} message="No notices yet."><div className="grid gap-4">{notices.map((notice) => <NoticeCard key={notice.id} notice={notice} />)}</div></Loaded>
  </>;
}
export const NoticeCard = ({ notice, action }: { notice: any; action?: React.ReactNode }) => (
  <article className="rounded-xl border border-line bg-white p-5">
    <div className="flex items-start justify-between gap-3"><div className="flex flex-wrap items-center gap-2">
      <h2 className="font-semibold">{notice.title}</h2>{!!notice.is_urgent && <Badge tone="bad">Urgent</Badge>}<Badge>{notice.target_audience === 'All' ? 'Everyone' : notice.target_audience}</Badge>
    </div>{action}</div>
    <p className="mt-2 whitespace-pre-line">{notice.content}</p>
    <p className="mt-3 text-sm text-muted">{showDate(notice.date)}, {notice.published_by}</p>
  </article>
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function HolidayList({ holidays, actions }: { holidays: any[]; actions?: (holiday: any) => React.ReactNode }) {
  const [month, setMonth] = React.useState('all');
  const visible = holidays.filter((holiday) => month === 'all' || showDate(holiday.date).includes(MONTHS[Number(month)]));
  return (
    <Card title={`${visible.length} ${visible.length === 1 ? 'holiday' : 'holidays'}`} flush action={<Select aria-label="Month" className="w-auto" value={month} onChange={(event) => setMonth(event.target.value)} options={[{ value: 'all', label: 'All months' }, ...MONTHS.map((label, index) => ({ value: String(index), label }))]} />}>
      <ul>{visible.map((holiday) => (
        <li key={holiday.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-0">
          <div><p className="font-medium">{holiday.name}</p><p className="text-sm text-muted">{weekday(holiday.date)}, {showDate(holiday.date)}</p></div>
          <div className="flex items-center gap-1"><Badge tone={holiday.type === 'Gazetted' ? 'brand' : 'plain'}>{holiday.type}</Badge>{actions?.(holiday)}</div>
        </li>
      ))}</ul>
      {!visible.length && <p className="p-8 text-center text-muted">No holidays in this month.</p>}
    </Card>
  );
}

/** Attendance per month, oldest first, for the graphs. Half days count as half. */
export function byMonth(records: any[]) {
  const months = new Map<string, any[]>();
  for (const record of records) {
    const key = String(record.date).length > 10 ? new Date(record.date).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7) : String(record.date).slice(0, 7);
    months.set(key, [...(months.get(key) || []), record]);
  }
  return [...months].sort(([a], [b]) => a.localeCompare(b)).map(([month, rows]) => ({ month, ...countStatus(rows) }));
}
export function countStatus(rows: { status: string }[]) {
  const count = (status: string) => rows.filter((row) => row.status === status).length;
  const Present = count('Present'), Absent = count('Absent'), HalfDay = count('Half Day');
  return { Present, Absent, 'Half Day': HalfDay, total: rows.length, percent: rows.length ? Math.round(((Present + HalfDay / 2) / rows.length) * 1000) / 10 : null };
}
export const attendanceColumns = [
  { label: 'Subject', render: (row: any) => `${row.subject} (Period ${row.period_number})` },
  { label: 'Date', render: (row: any) => showDate(row.date) },
  { label: 'Marked by', render: (row: any) => row.marked_by },
  { label: 'Status', render: (row: any) => <StatusBadge status={row.status} /> }
];
