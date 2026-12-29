import React from 'react';
import { attendanceColumns, byMonth, Card, countStatus, DataTable, Loaded, PageHeader, showMonth, Stats, Tabs, useApi } from '@sos/shared';
import { PercentLine, StatusBars } from '@sos/shared/charts';

export default function Attendance() {
  const query = useApi('/student/attendance');
  const [view, setView] = React.useState<'By month' | 'By subject'>('By month');
  const { records = [], summary } = query.data || {};
  const months = byMonth(records);
  const subjects = [...new Set<string>(records.map((row: any) => row.subject))].sort().map((name) => ({ name, ...countStatus(records.filter((row: any) => row.subject === name)) }));
  return <><PageHeader title="Attendance" detail="Recorded by your teachers for each period." />
    <Loaded query={query} empty={!records.length} message="No attendance recorded yet.">{summary && <div className="grid gap-5">
      <Stats items={[{ label: 'Attendance', value: `${summary.percentage}%`, tone: 'brand', note: `${summary.total} periods` }, { label: 'Present', value: summary.present, tone: 'good' }, { label: 'Absent', value: summary.absent, tone: 'bad' }, { label: 'Half days', value: summary.halfDay, tone: 'warn' }]} />
      <Tabs label="Graph" value={view} onChange={setView} options={['By month', 'By subject']} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Present and absent"><StatusBars data={view === 'By month' ? months.map((month) => ({ ...month, name: showMonth(`${month.month}-01`) })) : subjects} /></Card>
        {view === 'By month' ? <Card title="Attendance over time"><PercentLine data={months.map((month) => ({ name: showMonth(`${month.month}-01`), Attendance: month.percent ?? 0 }))} /></Card>
          : <Card title="Subjects" flush><DataTable rows={subjects} rowKey={(row) => row.name} columns={[{ label: 'Subject', render: (row) => row.name }, { label: 'Periods', render: (row) => row.total }, { label: 'Attendance', render: (row) => `${row.percent}%` }]} /></Card>}
      </div>
      <Card title="Every period" flush><DataTable rows={records as any[]} rowKey={(row) => row.id} columns={attendanceColumns} /></Card>
    </div>}</Loaded></>;
}
