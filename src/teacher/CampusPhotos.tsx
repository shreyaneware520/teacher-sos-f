import React from 'react';
import { Camera } from 'lucide-react';
import { Banner, Button, Card, Dialog, Empty, Field, fileUrl, Input, LiveCamera, Loaded, MapPoint, PageHeader, Photo, save, schoolDay, Shot, showTime, useAction, useApi, useAuth } from '@sos/shared';

export function CampusPhotos() {
  const { user } = useAuth();
  const query = useApi('/teacher/photos');
  const { busy, error, setError, run } = useAction();
  const [camera, setCamera] = React.useState(false);
  const [shot, setShot] = React.useState<Shot | null>(null);
  const [title, setTitle] = React.useState('');
  React.useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url); }, [shot]);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!shot) return;
    const form = new FormData();
    const fields = { title: title.trim() || 'Campus Activity Photo', latitude: shot.latitude, longitude: shot.longitude, capturedDate: schoolDay(shot.capturedAt), capturedTime: showTime(shot.capturedAt), locationDetails: shot.address };
    Object.entries(fields).forEach(([key, value]) => form.append(key, String(value)));
    form.append('photo', shot.blob, 'campus.jpg');
    void run(async () => { await save('POST', '/teacher/photos', form); setShot(null); setTitle(''); });
  };
  const photos: any[] = query.data?.photos || [];
  return <>
    <PageHeader title="Campus photos" detail="Activities you photographed, with the place and time."><Button icon={Camera} onClick={() => { setError(''); setCamera(true); }}>Take photo</Button></PageHeader>
    <Loaded query={query}>{photos.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map((photo) => (
      <li key={photo.id} className="rounded-xl border border-line bg-white p-4"><Photo src={fileUrl(photo.image_url)} alt={photo.title} className="aspect-video w-full" /><p className="mt-3 font-medium">{photo.title}</p><p className="text-sm text-muted">{photo.captured_date}, {photo.captured_time}</p><p className="text-sm text-muted">{photo.location_details}</p><p className="text-sm"><MapPoint latitude={photo.latitude} longitude={photo.longitude} /></p></li>
    ))}</ul> : <Card><Empty>No photos yet.</Empty></Card>}</Loaded>
    {camera && <LiveCamera title="Campus photo" stamp={['SCHOOL OF SCHOLARS, KATOL', `By: ${user?.name}`]} onClose={() => setCamera(false)} onShot={(value) => { setCamera(false); setShot(value); }} />}
    {shot && <Dialog title="Save photo" wide onClose={() => { if (!busy) setShot(null); }}><form onSubmit={submit} className="grid gap-4">
      <img src={shot.url} alt="The photo you took" className="mx-auto max-h-[50dvh] rounded-lg" />
      <Field label="Title"><Input value={title} placeholder="Campus Activity Photo" onChange={(event) => setTitle(event.target.value)} /></Field><Banner>{error}</Banner>
      <div className="flex justify-end gap-2"><Button kind="outline" disabled={!!busy} onClick={() => { setShot(null); setCamera(true); }}>Retake</Button><Button type="submit" busy={!!busy}>Save photo</Button></div>
    </form></Dialog>}
  </>;
}
