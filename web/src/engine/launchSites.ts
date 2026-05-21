/** The launch site catalogue. */

export interface LaunchSiteData {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  elevation: number;
  operator: string;
}

export const LAUNCH_SITES: LaunchSiteData[] = [
  {
    name: 'Kennedy Space Center',
    country: 'United States',
    latitude: 28.5729,
    longitude: -80.649,
    elevation: 3,
    operator: 'NASA',
  },
  {
    name: 'Cape Canaveral',
    country: 'United States',
    latitude: 28.4889,
    longitude: -80.5778,
    elevation: 3,
    operator: 'US Space Force',
  },
  {
    name: 'Vandenberg Space Force Base',
    country: 'United States',
    latitude: 34.742,
    longitude: -120.5724,
    elevation: 100,
    operator: 'US Space Force',
  },
  {
    name: 'Baikonur Cosmodrome',
    country: 'Kazakhstan',
    latitude: 45.965,
    longitude: 63.305,
    elevation: 90,
    operator: 'Roscosmos',
  },
  {
    name: 'Guiana Space Centre',
    country: 'France',
    latitude: 5.236,
    longitude: -52.768,
    elevation: 10,
    operator: 'ESA and CNES',
  },
  {
    name: 'Satish Dhawan Space Centre',
    country: 'India',
    latitude: 13.733,
    longitude: 80.235,
    elevation: 30,
    operator: 'ISRO',
  },
  {
    name: 'Tanegashima Space Center',
    country: 'Japan',
    latitude: 30.401,
    longitude: 130.969,
    elevation: 30,
    operator: 'JAXA',
  },
  {
    name: 'Jiuquan Satellite Launch Center',
    country: 'China',
    latitude: 40.958,
    longitude: 100.291,
    elevation: 1000,
    operator: 'CNSA',
  },
  {
    name: 'Wenchang Space Launch Site',
    country: 'China',
    latitude: 19.614,
    longitude: 110.951,
    elevation: 10,
    operator: 'CNSA',
  },
  {
    name: 'Plesetsk Cosmodrome',
    country: 'Russia',
    latitude: 62.927,
    longitude: 40.578,
    elevation: 130,
    operator: 'Roscosmos',
  },
  {
    name: 'Rocket Lab Launch Complex 1',
    country: 'New Zealand',
    latitude: -39.261,
    longitude: 177.865,
    elevation: 20,
    operator: 'Rocket Lab',
  },
];

const SITES_BY_NAME: Record<string, LaunchSiteData> = Object.fromEntries(
  LAUNCH_SITES.map((site) => [site.name, site]),
);

/** Return a single launch site record by name. */
export function getLaunchSite(name: string): LaunchSiteData {
  const site = SITES_BY_NAME[name];
  if (!site) {
    const known = LAUNCH_SITES.map((item) => item.name).join(', ');
    throw new Error(`unknown launch site '${name}'; known sites: ${known}`);
  }
  return site;
}
