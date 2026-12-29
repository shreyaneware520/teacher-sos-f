import React from 'react';
import { Badge, Card, countStatus, DataTable, Field, Input, Loaded, PageHeader, Select, showDate, StatusBadge, Tabs, today, useApi } from '@sos/shared';
import { NO_CLASSES, useClasses } from './useClasses';

export function StudentRecords() {
  const classes = useClasses();
  const [tab, setTab] = React.useState<'By student' | 'Every entry'>('By student');
  const [subject, setSubject] = React.useState('All');
  const [date, setDate] = React.useState('');
  const params = new URLSearchParams({ className: classes.className, section: classes.section, subject: classes.subjects.includes(subject) ? subject : 'All' });
  if (date) params.set('date', date);
  const query = useApi(classes.className ? `/teacher/attendance/history?${params}` : null);
  const records: any[] = query.data?.records || [];
  const students = new Map<string, any[]>();
  for (const row of records) { const key = `${row.student_id}|${row.subject}`; students.set(key, [...(students.get(key) || []), row]); }
  const summary = [...students].map(([key, rows]) => ({ key, ...rows[0], ...countStatus(rows) })).sort((a, b) => Number(a.roll_no) - Number(b.roll_no) || a.subject.localeCompare(b.subject));
  return <>
    <PageHeader title="Attendance records" detail="Only classes assigned to you." />
    <Loaded query={classes.query} empty={!classes.groups.length} message={NO_CLASSES}><div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Class"><Select value={classes.group} onChange={(event) => classes.setGroup(event.target.value)} options={classes.groups} /></Field>
        <Field label="Subject"><Select value={subject} onChange={(event) => setSubject(event.target.value)} options={[{ value: 'All', label: 'All subjects' }, ...classes.subjects]} /></Field>
        <Field label="Date"><Input type="date" max={today()} value={date} onChange={(event) => setDate(event.target.value)} /></Field>
        <Tabs label="View" value={tab} onChange={setTab} options={['By student', 'Every entry']} />
      </div>
      <Card flush><Loaded query={query}>{tab === 'By student'
        ? <DataTable rows={summary} rowKey={(row) => row.key} message="No attendance recorded yet." columns={[
          { label: 'Student', render: (row) => row.student_name }, { label: 'Roll', render: (row) => row.roll_no }, { label: 'Subject', render: (row) => row.subject },
          { label: 'Present', render: (row) => row.Present }, { label: 'Absent', render: (row) => row.Absent }, { label: 'Half days', render: (row) => row['Half Day'] }, { label: 'Attendance', render: (row) => <Badge tone={row.percent >= 75 ? 'good' : 'warn'}>{row.percent}%</Badge> }
        ]} />
        : <DataTable rows={records} rowKey={(row) => row.id} message="No attendance recorded yet." columns={[
          { label: 'Student', render: (row) => `${row.student_name} (Roll ${row.roll_no})` }, { label: 'Date', render: (row) => showDate(row.date) }, { label: 'Subject', render: (row) => `${row.subject} (Period ${row.period_number})` }, { label: 'Marked by', render: (row) => row.marked_by }, { label: 'Status', render: (row) => <StatusBadge status={row.status} /> }
        ]} />}</Loaded></Card>
    </div></Loaded>
  </>;
}
