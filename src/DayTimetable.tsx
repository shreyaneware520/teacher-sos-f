import React from 'react';
import { Badge, Card, currentDay, DAYS, Empty, Loaded, Tabs, useApi } from '@sos/shared';

/** One school day. `ownId` marks the periods a teacher covers for someone else. */
export function PeriodList({ slots, ownId }: { slots: any[]; ownId?: string }) {
  if (!slots.length) return <Empty>No periods on this day.</Empty>;
  return <ol>{slots.map((slot) => {
    const covering = !!ownId && slot.substitute_teacher_id === ownId;
    const replaced = !!slot.is_absent_slot && !!slot.substitute_teacher_id;
    return (
      <li key={slot.id} className="flex items-start gap-3 border-b border-line px-4 py-3 last:border-0 sm:gap-4 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft font-semibold text-brand-ink">{slot.period_number}</span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{(replaced && slot.substitute_subject) || slot.subject}</p>
          <p className="text-sm text-muted">{ownId ? `${slot.class_name}-${slot.section}` : replaced ? slot.substitute_teacher_name : slot.teacher_name}{slot.room && `, ${slot.room}`}</p>
          <div className="mt-1 flex flex-wrap gap-1.5 empty:hidden">
            {covering && <Badge tone="brand">Substitute for {slot.teacher_name}</Badge>}
            {!ownId && replaced && <Badge tone="brand">Substitute for {slot.teacher_name}</Badge>}
            {ownId && !covering && replaced && <Badge tone="warn">Covered by {slot.substitute_teacher_name}</Badge>}
            {!!slot.is_absent_slot && !replaced && <Badge tone="warn">Teacher absent</Badge>}
          </div>
        </div>
        <span className="shrink-0 text-right text-xs text-muted sm:text-sm">{slot.time_slot}</span>
      </li>
    );
  })}</ol>;
}

export function DayTimetable({ path, ownId }: { path: string; ownId?: string }) {
  const [day, setDay] = React.useState(currentDay());
  const query = useApi(`${path}?day=${day}`);
  return <div className="grid gap-4"><Tabs label="Day" value={day} onChange={setDay} options={DAYS} /><Card flush><Loaded query={query}><PeriodList slots={query.data?.timetable || []} ownId={ownId} /></Loaded></Card></div>;
}
