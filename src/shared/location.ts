export type Coordinates = { latitude: number; longitude: number; accuracy: number };
export type Place = Coordinates & { address: string };

export const showCoordinates = (latitude: unknown, longitude: unknown) => `${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`;
export const mapLink = (latitude: unknown, longitude: unknown) => `https://www.google.com/maps?q=${Number(latitude)},${Number(longitude)}`;

export async function getCoordinates(): Promise<Coordinates> {
  if (!window.isSecureContext || !navigator.geolocation) {
    throw new Error('Location is not available. Open this website over HTTPS in an up-to-date browser.');
  }
  const position = await new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, (error) => reject(new Error(
      error.code === error.PERMISSION_DENIED ? 'Location permission was denied. Allow it in your browser settings and retry.'
        : error.code === error.TIMEOUT ? 'Finding your location took too long. Move to an area with a clear signal and retry.'
          : 'Your location is unavailable. Turn on location services and retry.')),
    { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 }));
  const { latitude, longitude, accuracy } = position.coords;
  return { latitude, longitude, accuracy };
}

async function lookUpAddress({ latitude, longitude }: Coordinates): Promise<string> {
  const signal = AbortSignal.timeout(12_000);
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (import.meta.env.VITE_GEOCODER === 'google' && key) {
    const reply = await (await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${encodeURIComponent(key)}`, { signal })).json();
    return reply.results?.[0]?.formatted_address || '';
  }
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`, { signal });
  return response.ok ? (await response.json()).display_name || '' : '';
}

/** Coordinates with a readable address. As in the mobile app, attendance needs both. */
export async function getPlace(): Promise<Place> {
  const coordinates = await getCoordinates();
  let address = '';
  try { address = await lookUpAddress(coordinates); } catch (error) { console.warn('Address lookup failed:', error); }
  if (!address) throw new Error('A readable address could not be found for your location. Check your internet connection and retry.');
  return { ...coordinates, address };
}
