import React from 'react';
import { Banner, Button, Card, Field, Input, Loaded, PageHeader, ResultCard, save, Select, useAction, useApi } from '@sos/shared';
import { NO_CLASSES, useClasses } from './useClasses';

export function Results() {
  const classes = useClasses();
  const { className, section, subject } = classes;
  const query = useApi('/teacher/my-academics');
  const students = useApi(className ? `/teacher/students?${new URLSearchParams({ className, section })}` : null);
  const { busy, error, setError, run } = useAction();
  const [form, setForm] = React.useState({ examName: '', studentId: '', obtained: '', total: '25' });
  const [saved, setSaved] = React.useState('');
  const all: any[] = query.data?.results || [];
  const results = all.filter((row) => row.class_name === className && row.section === section);
  const roster: any[] = students.data?.students || [];
  const student = roster.find((item) => item.id === form.studentId);
  const earlier = results.find((row) => row.student_id === form.studentId && row.exam_name === form.examName.trim())?.marks.find((mark: any) => mark.subject === subject);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSaved('');
    const obtained = Number(form.obtained), total = Number(form.total);
    if (!form.examName.trim() || !student) { setError('Enter the exam name and choose a student.'); return; }
    if (!form.obtained.trim() || !(total > 0) || !(obtained >= 0) || obtained > total) { setError('Marks must be between 0 and the total.'); return; }
    void run(async () => {
      await save('POST', '/teacher/results', { examName: form.examName.trim(), className, section, studentId: student.id, subject, obtained, total });
      setSaved(`${subject}: ${obtained} / ${total} saved for ${student.name}.`);
      setForm({ ...form, studentId: '', obtained: '' });
    });
  };
  return <>
    <PageHeader title="Marks and results" detail="Enter marks for your classes. Students see them at once." />
    <Loaded query={classes.query} empty={!classes.groups.length} message={NO_CLASSES}><div className="grid items-start gap-5 xl:grid-cols-[24rem_1fr]">
      <Card title="Enter marks"><form onSubmit={submit} noValidate className="grid gap-4">
        <Banner>{error || students.error}</Banner>{saved && <Banner tone="good">{saved}</Banner>}
        <Field label="Exam"><Input list="exams" value={form.examName} onChange={(event) => setForm({ ...form, examName: event.target.value })} placeholder="Unit Test II" /></Field>
        <datalist id="exams">{[...new Set(all.map((row) => row.exam_name))].map((name) => <option key={name} value={name} />)}</datalist>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Class"><Select value={classes.group} onChange={(event) => { classes.setGroup(event.target.value); setForm({ ...form, studentId: '' }); }} options={classes.groups} /></Field>
          <Field label="Subject"><Select value={subject} onChange={(event) => classes.setSubject(event.target.value)} options={classes.subjects} /></Field>
        </div>
        <Field label="Student"><Select placeholder="Select a student" value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} options={roster.map((item) => ({ value: item.id, label: `${item.roll_no}. ${item.name}` }))} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Marks obtained"><Input type="number" min={0} step="any" value={form.obtained} onChange={(event) => setForm({ ...form, obtained: event.target.value })} /></Field>
          <Field label="Out of"><Input type="number" min={1} step="any" value={form.total} onChange={(event) => setForm({ ...form, total: event.target.value })} /></Field>
        </div>
        {earlier && <Banner tone="warn">Already entered: {earlier.obtained} / {earlier.total}. Saving replaces it.</Banner>}
        <Button type="submit" busy={!!busy}>Save marks</Button>
      </form></Card>
      <Loaded query={query} empty={!results.length} message="No results for this class yet."><div className="grid items-start gap-5 lg:grid-cols-2">{results.map((row) => <ResultCard named key={row.id} result={row} />)}</div></Loaded>
    </div></Loaded>
  </>;
}
