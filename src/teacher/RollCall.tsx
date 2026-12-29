import React from 'react';
import { Banner, Button, Card, Empty, Field, Input, Loaded, PageHeader, save, Select, showDate, today, useAction, useApi } from '@sos/shared';
import { NO_CLASSES, useClasses } from './useClasses';

const PERIODS = ['1', '2', '3', '4', '5', '6'];

export function RollCall() {
  const classes = useClasses();
  const { className, section, subject } = classes;
  const [date, setDate] = React.useState(today());
  const [period, setPeriod] = React.useState('1');
  const filter = new URLSearchParams({ className, section });
  const students = useApi(className ? `/teacher/students?${filter}` : null);
  const saved = useApi(className && subject && date ? `/teacher/attendance/history?${new URLSearchParams({ className, section, subject, date })}` : null);
  const { busy, error, run } = useAction();
  const [message, setMessage] = React.useState('');
  const sheet = [className, section, subject, date, period].join('|');
  // Changes belong to one sheet, so switching class or date never carries them over.
  const [changes, setChanges] = React.useState<{ sheet: string; marks: Record<string, string> }>({ sheet: '', marks: {} });
  const marks = changes.sheet === sheet ? changes.marks : {};
  const earlier = new Map<string, string>((saved.data?.records || []).filter((row: any) => String(row.period_number) === period).map((row: any) => [row.student_id, row.status]));
  const list: any[] = (students.data?.students || []).filter((student: any) => student.status !== 'Inactive' || earlier.has(student.id));
  // Everyone starts present, as in the mobile app, unless this period was already saved.
  const statusOf = (id: string) => marks[id] || earlier.get(id) || 'Present';
  const count = (status: string) => list.filter((student) => statusOf(student.id) === status).length;
  React.useEffect(() => setMessage(''), [sheet]);

  const submit = () => void run(async () => {
    setMessage('');
    const result = await save('POST', '/teacher/attendance/mark', { date, className, section, subject, periodNumber: Number(period), entries: list.map((student) => ({ studentId: student.id, status: statusOf(student.id) })) });
    setChanges({ sheet: '', marks: {} });
    setMessage(result.message);
  });

  return <>
    <PageHeader title="Mark attendance" detail="Roll call for one period of a class assigned to you." />
    <Loaded query={classes.query} empty={!classes.groups.length} message={NO_CLASSES}><div className="grid gap-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Class"><Select value={classes.group} onChange={(event) => classes.setGroup(event.target.value)} options={classes.groups} /></Field>
        <Field label="Subject"><Select value={subject} onChange={(event) => classes.setSubject(event.target.value)} options={classes.subjects} /></Field>
        <Field label="Date"><Input type="date" max={today()} value={date} onChange={(event) => setDate(event.target.value)} /></Field>
        <Field label="Period"><Select value={period} onChange={(event) => setPeriod(event.target.value)} options={PERIODS} /></Field>
      </div>
      <Banner>{error}</Banner>{message && <Banner tone="good">{message}</Banner>}
      {earlier.size > 0 && !message && <Banner tone="warn">This period was already saved for {showDate(date)}. Saving again corrects it.</Banner>}
      <Card title={<span>{count('Present')} present, {count('Absent')} absent</span>} flush action={<Button small kind="outline" onClick={() => setChanges({ sheet, marks: Object.fromEntries(list.map((student) => [student.id, 'Present'])) })}>Mark all present</Button>}>
        {!date ? <Empty>Choose a date.</Empty> : <Loaded query={students}><Loaded query={saved} empty={!list.length} message="No students in this class yet.">
          <ul>{list.map((student) => (
            <li key={student.id} className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line px-3.5 py-2.5 last:border-0 sm:flex-nowrap sm:gap-3 sm:px-5">
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{student.name}</span><span className="text-sm text-muted">Roll {student.roll_no}{statusOf(student.id) === 'Half Day' && ', saved as half day'}</span></span>
              <span role="group" aria-label={`Attendance of ${student.name}`} className="flex shrink-0 overflow-hidden rounded-lg border border-line">{(['Present', 'Absent'] as const).map((status) => {
                const active = statusOf(student.id) === status;
                return <button key={status} type="button" aria-pressed={active} onClick={() => setChanges({ sheet, marks: { ...marks, [student.id]: status } })} className={`min-h-11 px-3 text-sm font-medium sm:px-3.5 ${active ? (status === 'Present' ? 'bg-good text-white' : 'bg-bad text-white') : 'bg-white text-muted hover:bg-tint'}`}>{status}</button>;
              })}</span>
            </li>
          ))}</ul>
        </Loaded></Loaded>}
      </Card>
      <div className="sticky bottom-0 -mx-4 border-t border-line bg-page/95 p-4 backdrop-blur sm:mx-0 sm:rounded-xl sm:border"><Button className="w-full sm:w-auto" busy={!!busy} disabled={!list.length || !subject || !saved.data || saved.loading} onClick={submit}>Save attendance for {list.length} students</Button></div>
    </div></Loaded>
  </>;
}
