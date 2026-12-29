import React from 'react';
import { SwitchCamera } from 'lucide-react';
import { errorText } from './api';
import { showDate, schoolDay, showTime } from './dates';
import { getPlace, Place, showCoordinates } from './location';
import { Banner, Button, Dialog, Loading } from './ui';

export type Shot = Place & { blob: Blob; url: string; capturedAt: string; metadata: Record<string, unknown> };
const MAX_SIDE = 1280;

function cameraError(error: unknown) {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Camera permission was denied. Allow it in your browser settings and retry.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No camera was found on this device.';
  if (name === 'NotReadableError') return 'The camera is being used by another app. Close it and retry.';
  return errorText(error, 'The camera could not be started.');
}

/** Breaks text into lines that fit the photo. */
function wrap(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && context.measureText(`${lines[last]} ${word}`).width <= width) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** Live camera only, with `stamp` printed on the photo. There is deliberately no way to choose an existing photo for attendance. */
export function LiveCamera({ title, stamp, onShot, onClose }: { title: string; stamp: string[]; onShot: (shot: Shot) => void; onClose: () => void }) {
  const video = React.useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = React.useState<'user' | 'environment'>('user');
  const [ready, setReady] = React.useState(false);
  const [busy, setBusy] = React.useState('');
  const [error, setError] = React.useState('');
  const [attempt, setAttempt] = React.useState(0);
  const open = React.useRef(true);
  React.useEffect(() => { open.current = true; return () => { open.current = false; }; }, []);

  React.useEffect(() => {
    let stream: MediaStream | undefined;
    let stopped = false;
    setReady(false);
    setError('');
    (async () => {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new Error('The camera needs a secure (HTTPS) connection and an up-to-date browser.');
      const found = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } } });
      if (stopped) { found.getTracks().forEach((track) => track.stop()); return; }
      stream = found;
      if (video.current) { video.current.srcObject = found; await video.current.play(); }
    })().catch((e) => { if (!stopped) setError(cameraError(e)); });
    return () => { stopped = true; stream?.getTracks().forEach((track) => track.stop()); };
  }, [facing, attempt]);

  const capture = async () => {
    const source = video.current;
    if (!source?.videoWidth) return;
    setError('');
    setBusy('Getting your location…');
    try {
      const place = await getPlace();
      if (!open.current) return;
      const capturedAt = new Date().toISOString();
      const scale = Math.min(1, MAX_SIDE / Math.max(source.videoWidth, source.videoHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(source.videoWidth * scale);
      canvas.height = Math.round(source.videoHeight * scale);
      const context = canvas.getContext('2d')!;
      context.drawImage(source, 0, 0, canvas.width, canvas.height);

      // The same stamp the mobile app prints on its photos.
      const size = Math.max(13, Math.round(canvas.width / 46));
      const pad = size;
      context.font = `600 ${size}px sans-serif`;
      const lines = [
        ...stamp, `Date: ${showDate(schoolDay(capturedAt))} | Time: ${showTime(capturedAt)}`,
        `Location: ${place.address}`, `Lat/Long: ${showCoordinates(place.latitude, place.longitude)}`
      ].flatMap((line) => wrap(context, line, canvas.width - pad * 2));
      const height = lines.length * size * 1.35 + pad * 1.5;
      context.fillStyle = 'rgba(0,0,0,.68)';
      context.fillRect(0, canvas.height - height, canvas.width, height);
      context.fillStyle = '#fff';
      lines.forEach((line, index) => context.fillText(line, pad, canvas.height - height + pad + size * (0.8 + index * 1.35)));

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
      if (!blob) throw new Error('The photo could not be created. Please retry.');
      if (!open.current) return;
      onShot({ ...place, blob, url: URL.createObjectURL(blob), capturedAt, metadata: { source: 'website', accuracyMeters: Math.round(place.accuracy) } });
    } catch (e) {
      if (open.current) setError(errorText(e));
    } finally {
      if (open.current) setBusy('');
    }
  };

  return (
    <Dialog title={title} onClose={onClose} wide>
      <div className="grid gap-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-black">
          <video ref={video} playsInline muted onPlaying={() => setReady(true)} aria-label="Live camera preview" className={`size-full object-contain ${facing === 'user' ? '-scale-x-100' : ''}`} />
          {!ready && !error && <div className="absolute inset-0 grid place-items-center [&_*]:text-white"><Loading label="Starting the camera…" /></div>}
        </div>
        <Banner onRetry={!ready ? () => setAttempt(attempt + 1) : undefined}>{error}</Banner>
        <p className="text-sm text-muted">Your browser asks for camera and location permission. The time and your location are printed on the photo.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button kind="outline" icon={SwitchCamera} disabled={!ready || !!busy} onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')}>Switch camera</Button>
          <Button disabled={!ready} busy={!!busy} onClick={() => void capture()}>{busy || 'Take photo'}</Button>
        </div>
      </div>
    </Dialog>
  );
}
