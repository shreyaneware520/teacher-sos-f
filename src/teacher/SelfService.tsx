import React from 'react';
import { Camera } from 'lucide-react';
import { ApiError, AttendancePhotoRow, Banner, Button, Card, Details, Dialog, Empty, LiveCamera, Loaded, MapPoint, notifyDataChanged, PageHeader, save, schoolDay, Shot, showDate, showDateTime, showTime, StatusBadge, today, useAction, useApi, useAuth } from '@sos/shared';

/** What the teacher can do next today. Only photo check-ins count, as in the mobile app. */
export function dayState(status?: { events: any[] }) {
  const done = (type: string) => (status?.events || []).some((event) => event.attendance_type === type && schoolDay(event.captured_at) === today());
  return { type: done('Check-In') ? 'Check-Out' : 'Check-In', complete: done('Check-Out') } as const;
}

export function SelfService() {
  const { user } = useAuth();
  const query = useApi('/teacher/self-service/status');
  const { busy, error, setError, run } = useAction();
  const [camera, setCamera] = React.useState(false);
  const [shot, setShot] = React.useState<Shot | null>(null);
  const [saved, setSaved] = React.useState('');
  const record = query.data?.record;
  const events: any[] = query.data?.events || [];
  const { type, complete } = dayState(query.data);

  // The preview's memory is freed when it is replaced or the page closes.
  React.useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url); }, [shot]);

  const submit = () => {
    if (!shot) return;
    const form = new FormData();
    const fields = { attendanceType: type, latitude: shot.latitude, longitude: shot.longitude, address: shot.address, capturedAt: shot.capturedAt, photoMetadata: JSON.stringify(shot.metadata) };
    Object.entries(fields).forEach(([key, value]) => form.append(key, String(value)));
    form.append('photo', shot.blob, 'attendance.jpg');
    void run(async () => {
      try { await save('POST', '/teacher/self-service/geotagged', form); } catch (e) {
        // Someone who already checked in on the phone sees the real state again.
        if (e instanceof ApiError && e.status === 409) { setShot(null); notifyDataChanged(); }
        throw e;
      }
      setShot(null);
      setSaved(`${type} saved at ${showTime(shot.capturedAt)}.`);
    });
  };
  const openCamera = () => { setError(''); setSaved(''); setShot(null); setCamera(true); };

  return <>
    <PageHeader title="My attendance" detail="Check in and out with a live photo and your location." />
    <Loaded query={query}><div className="grid items-start gap-5 lg:grid-cols-2">
      <Card title={`Today, ${showDate(today())}`}><div className="grid gap-5">
        {!shot && <Banner>{error}</Banner>}{saved && <Banner tone="good">{saved}</Banner>}
        <Details items={[
          ['Status', <StatusBadge status={complete ? 'Checked out' : type === 'Check-Out' ? 'Present' : record?.status || 'Not checked in'} />], ['Method', record?.method || '—'],
          ['Check-in', record?.check_in_time || '—'], ['Check-out', record?.check_out_time || '—']
        ]} />
        {complete ? <Banner tone="good">Today’s attendance is complete.</Banner> : <Button icon={Camera} onClick={openCamera}>{type === 'Check-In' ? 'Check in' : 'Check out'}</Button>}
      </div></Card>
      <Card title="My history" flush>{events.length ? <ul className="max-h-[40rem] overflow-y-auto">{events.map((event) => <AttendancePhotoRow key={event.id} event={event} />)}</ul> : <Empty>No check-ins yet.</Empty>}</Card>
    </div></Loaded>
    {camera && <LiveCamera title={`${type} photo`} stamp={['TEACHER ATTENDANCE', `Teacher: ${user?.name} | ${type}`]} onClose={() => setCamera(false)} onShot={(value) => { setCamera(false); setShot(value); }} />}
    {shot && <Dialog title={`Confirm ${type.toLowerCase()}`} wide onClose={() => { if (!busy) setShot(null); }}><div className="grid gap-4">
      <img src={shot.url} alt="Your attendance photo with the location printed on it" className="mx-auto max-h-[50dvh] rounded-lg" />
      <Details items={[['Captured', showDateTime(shot.capturedAt)], ['Coordinates', <MapPoint latitude={shot.latitude} longitude={shot.longitude} />], ['Address', shot.address], ['Accuracy', `about ${Math.round(shot.accuracy)} m`]]} />
      <Banner>{error && `${error} Your photo is kept, so you can try again.`}</Banner>
      <div className="flex justify-end gap-2"><Button kind="outline" disabled={!!busy} onClick={openCamera}>Retake</Button><Button busy={!!busy} onClick={submit}>{busy ? 'Saving…' : `Submit ${type.toLowerCase()}`}</Button></div>
    </div></Dialog>}
  </>;
}
