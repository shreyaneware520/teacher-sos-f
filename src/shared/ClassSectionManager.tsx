import React from 'react';
import { save } from './api';
import { useAction, useApi } from './hooks';
import { Banner, Button, Card, Field, Input, Loaded, Select } from './ui';

type ClassRecord = { name: string; sections: string[] };
type ClassCatalog = { classes: ClassRecord[]; managedClassNames?: string[]; managedPairs?: { className: string; section: string }[] };

export function ClassSectionManager({ catalogPath, createPath, title }: { catalogPath: string; createPath: string; title: string }) {
  const query = useApi<ClassCatalog>(catalogPath);
  const { busy, error, setError, run } = useAction();
  const classes = query.data?.classes || [];
  const managed = query.data?.managedClassNames;
  const manageableClasses = managed ? classes.filter((item) => managed.includes(item.name)) : classes;
  const [className, setClassName] = React.useState('');
  const [sectionName, setSectionName] = React.useState('');
  const [editing, setEditing] = React.useState<{ className: string; sectionName: string }>();
  const [newName, setNewName] = React.useState('');
  const selectedClass = manageableClasses.some((item) => item.name === className) ? className : manageableClasses[0]?.name || '';

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const section = sectionName.trim();
    if (!selectedClass) { setError('There are no classes you are authorized to manage.'); return; }
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]{0,15}$/u.test(section)) {
      setError('Enter a section name with up to 16 letters, numbers, spaces, hyphens, or underscores.');
      return;
    }
    if (classes.find((item) => item.name === selectedClass)?.sections.some((name) => name.toLowerCase() === section.toLowerCase())) {
      setError(`${selectedClass} already has a section named ${section}.`);
      return;
    }
    void run(async () => {
      await save('POST', createPath, { className: selectedClass, sectionName: section });
      setSectionName('');
    });
  };
  const rename = (event: React.FormEvent) => {
    event.preventDefault();
    const updatedName = newName.trim();
    if (!editing || !/^[\p{L}\p{N}][\p{L}\p{N} _-]{0,15}$/u.test(updatedName)) {
      setError('Enter a section name with up to 16 letters, numbers, spaces, hyphens, or underscores.');
      return;
    }
    if (updatedName.toLowerCase() === editing.sectionName.toLowerCase()) {
      setError('Choose a different section name.');
      return;
    }
    void run(async () => {
      await save('PATCH', createPath, { className: editing.className, sectionName: editing.sectionName, newName: updatedName });
      setEditing(undefined);
      setNewName('');
    });
  };

  return (
    <Card title={title}>
      <Loaded query={query}>
        <div className="grid gap-5">
          {error && <Banner>{error}</Banner>}
          {manageableClasses.length ? <form onSubmit={submit} noValidate className="grid items-end gap-3 sm:grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_auto]">
            <Field label="Class">
              <Select value={selectedClass} onChange={(event) => setClassName(event.target.value)} options={manageableClasses.map((item) => item.name)} />
            </Field>
            <Field label="New section" hint="For example A, B, or C">
              <Input value={sectionName} maxLength={16} onChange={(event) => setSectionName(event.target.value)} />
            </Field>
            <Button type="submit" busy={!!busy}>Add section</Button>
          </form> : managed && <Banner tone="warn">Ask an administrator to assign you to a class before creating sections.</Banner>}
          {editing && <form onSubmit={rename} noValidate className="grid items-end gap-3 rounded-lg bg-tint p-3 sm:grid-cols-[minmax(14rem,1fr)_minmax(10rem,1fr)_auto_auto]">
            <p className="text-sm text-muted sm:pb-3">Rename {editing.className} Section {editing.sectionName}</p>
            <Field label="New section name"><Input value={newName} maxLength={16} onChange={(event) => setNewName(event.target.value)} /></Field>
            <Button type="submit" busy={!!busy}>Save name</Button>
            <Button kind="outline" onClick={() => { setEditing(undefined); setNewName(''); }}>Cancel</Button>
          </form>}
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((item) => (
              <li key={item.name} className="min-w-0 rounded-lg border border-line p-3">
                <h3 className="font-medium">{item.name}</h3>
                {item.sections.length ? <ul className="mt-2 flex flex-wrap gap-2">
                  {item.sections.map((section) => {
                    const canRename = !query.data?.managedPairs || query.data.managedPairs.some((pair) =>
                      pair.className === item.name && pair.section.toLowerCase() === section.toLowerCase()
                    );
                    return <li key={section} className="flex items-center gap-1 rounded-full bg-tint py-1 pr-1 pl-3 text-sm">
                      <span>Section {section}</span>
                      {canRename && <Button kind="ghost" small onClick={() => { setEditing({ className: item.name, sectionName: section }); setNewName(section); setError(''); }}>Rename</Button>}
                    </li>;
                  })}
                </ul> : <p className="mt-1 text-sm text-muted">No sections added.</p>}
              </li>
            ))}
          </ul>
        </div>
      </Loaded>
    </Card>
  );
}
