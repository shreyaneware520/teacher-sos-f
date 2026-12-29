import React from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, Banner, Button, Card, ChangePassword, ClassSectionManager, DataTable, Details, Dialog, Field, HolidayList, IconButton, Input, Loaded, PageHeader, save, SearchBox, Select, showDate, StatusBadge, TextArea, today, useAction, useApi, useConfirm, useDebounced } from '@sos/shared';
import { DayTimetable } from '../DayTimetable';
import { NO_CLASSES, useClasses } from './useClasses';

export function TeacherTimetable() {
  const query = useApi('/teacher/profile');
  return <><PageHeader title="Timetable" detail="Your periods, including substitute duties." /><Loaded query={query}><DayTimetable path="/teacher/timetable" ownId={query.data?.profile.id} /></Loaded></>;
}

export function Classes() {
  const { query } = useClasses();
  const students = useApi('/teacher/students');
  const pairs = query.data?.pairs || [];
  return <>
    <PageHeader title="Classes" detail="Classes and subjects assigned to you." />
    <div className="mb-5">
      <ClassSectionManager catalogPath="/teacher/classes" createPath="/teacher/sections" title="Manage sections for my classes" />
    </div>
    <Loaded query={query} empty={!pairs.length} message={NO_CLASSES}><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{pairs.map((pair) => (
      <Card key={pair.className + pair.section} title={`${pair.className}-${pair.section}`}>
        <Details items={[['Subjects', pair.subjects.join(', ')], ['Students', students.data ? String(students.data.students.filter((item: any) => item.class_name === pair.className && item.section === pair.section).length) : '…']]} />
        <p className="mt-4"><Link to={`/teacher/students?${new URLSearchParams({ class: `${pair.className} - ${pair.section}` })}`} className="font-medium text-brand hover:underline">View students</Link></p>
      </Card>
    ))}</div></Loaded>
  </>;
}

function StudentForm({ onClose }: { onClose: () => void }) {
  const classes = useClasses();
  const { busy, error, setError, run } = useAction();
  const [pickedClass, setPickedClass] = React.useState('');
  const [pickedSection, setPickedSection] = React.useState('');
  const [form, setForm] = React.useState({ name: '', studentId: '', rollNo: '', phone: '', gender: '', parentName: '' });
  const [photo, setPhoto] = React.useState<File>();
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: event.target.value });
  const classNames = [...new Set((classes.query.data?.pairs || []).map((pair) => pair.className))];
  const selectedClass = classNames.includes(pickedClass) ? pickedClass : classNames.includes(classes.className) ? classes.className : classNames[0] || '';
  const sections = [...new Set((classes.query.data?.pairs || []).filter((pair) => pair.className === selectedClass).map((pair) => pair.section))];
  const selectedSection = sections.includes(pickedSection) ? pickedSection : sections[0] || '';
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.studentId.trim() || !form.rollNo.trim() || !selectedClass || !selectedSection || !form.gender) { setError('Enter the name, Student ID, roll number, class, section and gender.'); return; }
    if (form.phone.trim() && form.phone.replace(/\D/g, '').length !== 10) { setError('Enter a 10-digit mobile number, or leave it empty.'); return; }
    if (photo && photo.size > 4 * 1024 * 1024) { setError('Choose a photo smaller than 4 MB.'); return; }
    const body = new FormData();
    Object.entries({ ...form, className: selectedClass, section: selectedSection }).forEach(([key, value]) => body.append(key, value));
    if (photo) body.append('profilePhoto', photo);
    void run(async () => { await save('POST', '/teacher/students', body); onClose(); });
  };
  return <Dialog title="Add student" onClose={onClose} wide><form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
    {error && <div className="sm:col-span-2"><Banner>{error}</Banner></div>}
    <Field label="Full name"><Input value={form.name} onChange={set('name')} /></Field><Field label="Student ID"><Input value={form.studentId} onChange={set('studentId')} placeholder="SOS-26-1050" /></Field>
    <Field label="Class"><Select value={selectedClass} onChange={(event) => { setPickedClass(event.target.value); setPickedSection(''); }} options={classNames} /></Field>
    <Field label="Section"><Select value={selectedSection} onChange={(event) => setPickedSection(event.target.value)} options={sections} /></Field>
    <Field label="Roll number"><Input value={form.rollNo} onChange={set('rollNo')} /></Field>
    <Field label="Mobile number" hint="Optional"><Input type="tel" inputMode="numeric" value={form.phone} onChange={set('phone')} /></Field><Field label="Parent or guardian" hint="Optional"><Input value={form.parentName} onChange={set('parentName')} /></Field>
    <Field label="Gender"><Select placeholder="Select gender" value={form.gender} onChange={set('gender')} options={['Male', 'Female', 'Other']} /></Field><Field label="Photo" hint="Optional"><Input type="file" accept="image/*" className="py-2" onChange={(event) => setPhoto(event.target.files?.[0])} /></Field>
    <div className="flex justify-end gap-2 sm:col-span-2"><Button kind="outline" onClick={onClose}>Cancel</Button><Button type="submit" busy={!!busy}>Add student</Button></div>
  </form></Dialog>;
}

export function Students() {
  const classes = useClasses();
  const [group, setGroup] = React.useState(() => new URLSearchParams(window.location.search).get('class') || '');
  const [search, setSearch] = React.useState('');
  const settled = useDebounced(search.trim());
  const [adding, setAdding] = React.useState(false);
  const [className = '', section = ''] = group.split(' - ');
  const params = new URLSearchParams({ className: className || 'All', section: section || 'All', search: settled }).toString();
  const query = useApi(`/teacher/students?${params}`);
  const rows: any[] = query.data?.students || [];
  return <>
    <PageHeader title="Students" detail="Students in the classes assigned to you."><Button icon={UserPlus} disabled={!classes.groups.length} onClick={() => setAdding(true)}>Add student</Button></PageHeader>
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3"><SearchBox label="Search name, roll or Student ID" value={search} onChange={setSearch} /><Select aria-label="Class" className="w-auto" value={group} onChange={(event) => setGroup(event.target.value)} options={[{ value: '', label: 'All my classes' }, ...classes.groups]} /></div>
      <Card flush><Loaded query={query}><DataTable key={params} rows={rows} rowKey={(row) => row.id} message={classes.query.data && !classes.groups.length ? NO_CLASSES : 'No students match.'} columns={[
        { label: 'Name', render: (row) => <span className="flex items-center gap-3 font-medium"><Avatar name={row.name} />{row.name}</span> }, { label: 'Class', render: (row) => `${row.class_name}-${row.section}` }, { label: 'Roll', render: (row) => row.roll_no },
        { label: 'Student ID', render: (row) => row.admission_no }, { label: 'Parent', render: (row) => row.parent_name || '—' }, { label: 'Mobile', render: (row) => row.contact_number || '—' }, { label: 'Status', render: (row) => <StatusBadge status={row.status} /> }
      ]} /></Loaded></Card>
    </div>
    {adding && <StudentForm onClose={() => setAdding(false)} />}
  </>;
}

const LEAVE_TYPES = ['Casual Leave (CL)', 'Sick Leave (SL)', 'Earned Leave (EL)', 'Duty Leave (DL)'];
export function Leaves() {
  const query = useApi('/teacher/leaves');
  const confirm = useConfirm();
  const { busy, error, setError, run } = useAction();
  const blank = { leaveType: LEAVE_TYPES[0], fromDate: today(), toDate: today(), reason: '' };
  const [form, setForm] = React.useState(blank);
  const [saved, setSaved] = React.useState(false);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSaved(false);
    if (!form.fromDate || !form.toDate || !form.reason.trim()) { setError('Choose the dates and enter a reason.'); return; }
    if (form.toDate < form.fromDate) { setError('The end date cannot be before the start date.'); return; }
    void run(async () => { await save('POST', '/teacher/leaves', form); setForm(blank); setSaved(true); });
  };
  const withdraw = async (leave: any) => {
    if (await confirm({ title: 'Withdraw request', detail: `${leave.leave_type}, ${showDate(leave.from_date)} to ${showDate(leave.to_date)}, will be deleted.`, action: 'Withdraw', danger: true })) void run(() => save('DELETE', `/teacher/leaves/${leave.id}`), leave.id);
  };
  return <>
    <PageHeader title="Leave" detail="Apply for leave and follow the decision." />
    <div className="grid items-start gap-5 xl:grid-cols-[24rem_1fr]">
      <Card title="New request"><form onSubmit={submit} noValidate className="grid gap-4">
        <Banner>{error}</Banner>{saved && <Banner tone="good">Request sent to the administrator.</Banner>}
        <Field label="Type"><Select value={form.leaveType} onChange={(event) => setForm({ ...form, leaveType: event.target.value })} options={LEAVE_TYPES} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="From"><Input type="date" value={form.fromDate} onChange={(event) => setForm({ ...form, fromDate: event.target.value })} /></Field><Field label="To"><Input type="date" min={form.fromDate} value={form.toDate} onChange={(event) => setForm({ ...form, toDate: event.target.value })} /></Field></div>
        <Field label="Reason"><TextArea value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} /></Field>
        <Button type="submit" busy={busy === 'save'}>Send request</Button>
      </form></Card>
      <Card title="My requests" flush><Loaded query={query}><DataTable rows={(query.data?.leaves || []) as any[]} rowKey={(row) => row.id} message="No requests yet." columns={[
        { label: 'Type', render: (row) => row.leave_type }, { label: 'Dates', render: (row) => `${showDate(row.from_date)} to ${showDate(row.to_date)}` }, { label: 'Reason', render: (row) => row.reason }, { label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
        { label: 'Withdraw', right: true, render: (row) => (row.status === 'Pending' ? <IconButton icon={Trash2} label={`Withdraw ${row.leave_type}`} disabled={!!busy} onClick={() => void withdraw(row)} /> : '—') }
      ]} /></Loaded></Card>
    </div>
  </>;
}

export function HolidaysPage() {
  const query = useApi('/teacher/holidays');
  return <><PageHeader title="Holidays" /><Loaded query={query}><HolidayList holidays={query.data?.holidays || []} /></Loaded></>;
}

export function Profile() {
  const query = useApi('/teacher/profile');
  const profile = query.data?.profile;
  return <><PageHeader title="Profile" /><div className="grid gap-5">
    <Card title="My details"><Loaded query={query}>{profile && <Details items={[
      ['Name', profile.name], ['Employee ID', profile.employee_id], ['Designation', profile.designation], ['Department', profile.department], ['Mobile', profile.phone], ['Email', profile.email],
      ['Qualification', profile.qualification], ['Joined', profile.joining_date && showDate(profile.joining_date)], ['Class teacher of', profile.assigned_class], ['Subjects', profile.subjects.join(', ')]
    ]} />}</Loaded><p className="mt-5 text-sm text-muted">To correct something here, contact the school office.</p></Card>
    <ChangePassword />
  </div></>;
}
