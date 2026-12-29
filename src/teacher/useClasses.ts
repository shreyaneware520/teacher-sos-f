import React from 'react';
import { useApi } from '@sos/shared';

type Pair = { className: string; section: string; subjects: string[] };
const keyOf = (pair: Pair) => `${pair.className} - ${pair.section}`;

/** The classes and subjects assigned to the signed-in teacher, with one of them chosen. */
export function useClasses() {
  const query = useApi<{ pairs: Pair[]; subjects: string[] }>('/teacher/assigned-options');
  const [picked, setPicked] = React.useState({ group: '', subject: '' });
  const pairs = [...(query.data?.pairs || [])].sort((a, b) => keyOf(a).localeCompare(keyOf(b)));
  const pair = pairs.find((item) => keyOf(item) === picked.group) || pairs[0];
  const subjects = pair?.subjects.length ? pair.subjects : query.data?.subjects || [];
  return {
    query, groups: pairs.map(keyOf), group: pair ? keyOf(pair) : '', className: pair?.className || '', section: pair?.section || '', subjects,
    subject: subjects.includes(picked.subject) ? picked.subject : subjects[0] || '',
    setGroup: (group: string) => setPicked({ group, subject: picked.subject }),
    setSubject: (subject: string) => setPicked({ ...picked, subject })
  };
}
export const NO_CLASSES = 'No classes are assigned to you yet. The school office can add them.';
