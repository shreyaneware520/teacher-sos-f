import React from 'react';
import { Plus } from 'lucide-react';
import { AssignmentList, Banner, Button, Dialog, Field, Input, Loaded, PageHeader, save, Select, TextArea, today, useAction, useApi } from '@sos/shared';
import { NO_CLASSES, useClasses } from './useClasses';

function AssignmentForm({ onClose }: { onClose: () => void }) {
  const classes = useClasses();
  const { busy, error, setError, run } = useAction();
  const [form, setForm] = React.useState({ title: '', description: '', dueDate: today(), maxMarks: '25' });
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.dueDate) { setError('Enter the title, instructions and due date.'); return; }
    if (!(Number(form.maxMarks) > 0) || !Number.isInteger(Number(form.maxMarks))) { setError('Maximum marks must be a whole number above 0.'); return; }
    if (!classes.className || !classes.subject) { setError(NO_CLASSES); return; }
    void run(async () => { await save('POST', '/teacher/assignments', { ...form, maxMarks: Number(form.maxMarks), className: classes.className, section: classes.section, subject: classes.subject }); onClose(); });
  };
  return <Dialog title="New assignment" onClose={onClose}><form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
    {error && <div className="sm:col-span-2"><Banner>{error}</Banner></div>}
    <Field className="sm:col-span-2" label="Title"><Input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Field>
    <Field className="sm:col-span-2" label="Instructions"><TextArea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field>
    <Field label="Class"><Select value={classes.group} onChange={(event) => classes.setGroup(event.target.value)} options={classes.groups} /></Field>
    <Field label="Subject"><Select value={classes.subject} onChange={(event) => classes.setSubject(event.target.value)} options={classes.subjects} /></Field>
    <Field label="Due date"><Input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></Field>
    <Field label="Maximum marks"><Input type="number" min={1} value={form.maxMarks} onChange={(event) => setForm({ ...form, maxMarks: event.target.value })} /></Field>
    <div className="flex justify-end gap-2 sm:col-span-2"><Button kind="outline" onClick={onClose}>Cancel</Button><Button type="submit" busy={!!busy}>Publish assignment</Button></div>
  </form></Dialog>;
}

export function Academics() {
  const query = useApi('/teacher/my-academics');
  const [adding, setAdding] = React.useState(false);
  const items = query.data?.assignments || [];
  return <>
    <PageHeader title="Assignments" detail="For the classes assigned to you."><Button icon={Plus} onClick={() => setAdding(true)}>New assignment</Button></PageHeader>
    <Loaded query={query} empty={!items.length} message="No assignments yet."><AssignmentList showClass items={items} /></Loaded>
    {adding && <AssignmentForm onClose={() => setAdding(false)} />}
  </>;
}
