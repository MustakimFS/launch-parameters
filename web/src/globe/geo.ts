/** Geometry helpers that map between geographic coordinates and the globe. */

import * as THREE from 'three';

import { LAUNCH_SITES, type LaunchSiteData } from '../engine';

/** Radius of the rendered Earth in scene units. */
export const GLOBE_RADIUS = 2;

const DEG = Math.PI / 180;
const EARTH_RADIUS_KM = 6371;

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** Position on a sphere of the given radius for a latitude and longitude. */
export function latLngToVector3(
  latDeg: number,
  lngDeg: number,
  radius: number,
): THREE.Vector3 {
  const lat = latDeg * DEG;
  const lng = lngDeg * DEG;
  return new THREE.Vector3(
    radius * Math.cos(lat) * Math.cos(lng),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.sin(lng),
  );
}

/** Latitude and longitude for a point on the globe. */
export function vector3ToLatLng(point: THREE.Vector3): GeoPoint {
  const unit = point.clone().normalize();
  return {
    lat: Math.asin(Math.max(-1, Math.min(1, unit.y))) / DEG,
    lng: Math.atan2(-unit.z, unit.x) / DEG,
  };
}

/** Great circle distance between two geographic points (km). */
export function greatCircleDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = (b.lat - a.lat) * DEG;
  const dLng = (b.lng - a.lng) * DEG;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * DEG) * Math.cos(b.lat * DEG) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export interface NearestSite {
  site: LaunchSiteData;
  distanceKm: number;
}

/** The catalogued launch site closest to a geographic point. */
export function nearestLaunchSite(point: GeoPoint): NearestSite {
  let nearest: NearestSite = {
    site: LAUNCH_SITES[0],
    distanceKm: Infinity,
  };
  for (const site of LAUNCH_SITES) {
    const distanceKm = greatCircleDistanceKm(point, {
      lat: site.latitude,
      lng: site.longitude,
    });
    if (distanceKm < nearest.distanceKm) {
      nearest = { site, distanceKm };
    }
  }
  return nearest;
}
