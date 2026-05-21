/**
 * Live data lookups for a clicked point.
 *
 * Elevation comes from the Open-Meteo elevation API and the place name from
 * the OpenStreetMap Nominatim service. Both are free and need no API key.
 * Every lookup fails softly: a network error yields null rather than an error.
 */

import type { GeoPoint } from '../globe/geo';

export interface SiteInfo {
  elevationM: number | null;
  placeName: string | null;
}

interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  hamlet?: string;
  county?: string;
  state?: string;
  country?: string;
}

/** Build a short place name from a reverse geocoding address. */
export function formatPlaceName(
  address: NominatimAddress | undefined,
  displayName: string | undefined,
): string | null {
  if (address) {
    const locality =
      address.city ||
      address.town ||
      address.village ||
      address.hamlet ||
      address.county ||
      address.state;
    const parts = [locality, address.country].filter(
      (part): part is string => Boolean(part),
    );
    if (parts.length > 0) {
      return parts.join(', ');
    }
  }
  return displayName ?? null;
}

async function fetchElevation(point: GeoPoint): Promise<number | null> {
  try {
    const url =
      'https://api.open-meteo.com/v1/elevation' +
      `?latitude=${point.lat.toFixed(5)}&longitude=${point.lng.toFixed(5)}`;
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const data: { elevation?: number[] } = await response.json();
    const value = data.elevation?.[0];
    return typeof value === 'number' ? value : null;
  } catch {
    return null;
  }
}

async function fetchPlaceName(point: GeoPoint): Promise<string | null> {
  try {
    const url =
      'https://nominatim.openstreetmap.org/reverse' +
      `?lat=${point.lat.toFixed(5)}&lon=${point.lng.toFixed(5)}` +
      '&format=jsonv2&zoom=10';
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }
    const data: { address?: NominatimAddress; display_name?: string } =
      await response.json();
    return formatPlaceName(data.address, data.display_name);
  } catch {
    return null;
  }
}

/** Look up elevation and a place name for a point. */
export async function lookupSite(point: GeoPoint): Promise<SiteInfo> {
  const [elevationM, placeName] = await Promise.all([
    fetchElevation(point),
    fetchPlaceName(point),
  ]);
  return { elevationM, placeName };
}
