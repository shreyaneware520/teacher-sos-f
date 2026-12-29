import React from 'react';
import { AssignmentList, Avatar, Card, ChangePassword, dayKey, Details, fileUrl, Loaded, PageHeader, Photo, ResultCard, showDate, Tabs, today, useApi } from '@sos/shared';
import { DayTimetable } from '../DayTimetable';

export function Assignments() {
  const query = useApi('/student/assignments');
  const [tab, setTab] = React.useState<'Upcoming' | 'Past'>('Upcoming');
  const items = (query.data?.assignments || []).filter((item: any) => (dayKey(item.due_date) >= today()) === (tab === 'Upcoming'));
  return <><PageHeader title="Assignments" detail="Work set for your class." /><div className="grid gap-4">
    <Tabs label="Due" value={tab} onChange={setTab} options={['Upcoming', 'Past']} />
    <Loaded query={query} empty={!items.length} message={tab === 'Upcoming' ? 'Nothing is due.' : 'No past assignments.'}><AssignmentList items={items} /></Loaded>
  </div></>;
}

export function Results() {
  const query = useApi('/student/results');
  const items = query.data?.results || [];
  return <><PageHeader title="Results" detail="Marks entered by your teachers." /><Loaded query={query} empty={!items.length} message="No results published yet."><div className="grid items-start gap-5 lg:grid-cols-2">{items.map((item: any) => <ResultCard key={item.id} result={item} />)}</div></Loaded></>;
}

export const Timetable = () => <><PageHeader title="Timetable" detail="Substitute teachers appear here as soon as they are assigned." /><DayTimetable path="/student/timetable" /></>;

export function Profile() {
  const query = useApi('/student/profile');
  const student = query.data?.student;
  return <><PageHeader title="Profile" /><div className="grid gap-5">
    <Card title="My details"><Loaded query={query}>{student && <div className="flex flex-col gap-6 sm:flex-row">
      {student.profile_photo_url ? <Photo src={fileUrl(student.profile_photo_url)} alt="My photo" className="size-32 shrink-0" /> : <Avatar name={student.name} />}
      <div className="flex-1"><Details items={[
        ['Name', student.name], ['Admission number', student.admission_no], ['Class', `${student.class_name}-${student.section}`], ['Roll number', student.roll_no], ['Date of birth', student.dob && showDate(student.dob)], ['Gender', student.gender],
        ['Blood group', student.blood_group], ['House', student.house], ['Parent or guardian', student.parent_name], ['Mobile', student.contact_number], ['Address', student.address]
      ]} /></div>
    </div>}</Loaded><p className="mt-5 text-sm text-muted">To correct something here, contact the school office.</p></Card>
    <ChangePassword />
  </div></>;
}
