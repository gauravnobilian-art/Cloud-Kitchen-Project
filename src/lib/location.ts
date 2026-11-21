import { Kitchen } from '@/types';

// Earth radius in kilometers (IUGG recommended mean radius for geodesy)
const EARTH_RADIUS_KM = 6371.0088;

/**
 * Calculate accurate pinpoint distance in kilometers using the Haversine formula
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = degreesToRadians(lat2 - lat1);
  const dLon = degreesToRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degreesToRadians(lat1)) *
      Math.cos(degreesToRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;

  // Round to 2 decimal places for internal mathematical precision (e.g. 1.25 km)
  return Math.round(distance * 100) / 100;
}

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Formats distance in an intuitive, human-readable Indian format:
 * Under 1 km -> "850 m away"
 * 1 km or more -> "2.4 km away"
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Check if customer is within the restaurant's self-delivery radius
 */
export function isWithinDeliveryRadius(
  customerLat: number,
  customerLng: number,
  kitchenLat: number,
  kitchenLng: number,
  deliveryRadiusKm: number
): { isDeliverable: boolean; distanceKm: number } {
  const distanceKm = calculateHaversineDistance(customerLat, customerLng, kitchenLat, kitchenLng);
  return {
    isDeliverable: distanceKm <= deliveryRadiusKm,
    distanceKm,
  };
}

/**
 * Filter kitchens: Only returns kitchens that deliver to the customer's coordinates.
 * Kitchens whose self-delivery radius is exceeded remain completely HIDDEN.
 */
export function filterKitchensByCustomerLocation(
  kitchens: Kitchen[],
  customerLat: number,
  customerLng: number
): Kitchen[] {
  return kitchens
    .map(kitchen => {
      // Default to Delhi centre coordinates if kitchen coordinates missing
      const kLat = kitchen.latitude || 28.6139;
      const kLng = kitchen.longitude || 77.2090;
      const radius = kitchen.deliveryRadiusKm || 5.0;

      const { isDeliverable, distanceKm } = isWithinDeliveryRadius(
        customerLat,
        customerLng,
        kLat,
        kLng,
        radius
      );

      return {
        ...kitchen,
        distanceKm,
        isDeliverable,
      };
    })
    .filter(k => k.isDeliverable)
    .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
}

/**
 * Generate Google Maps Pinpoint directions link (Opens in Google Maps app or website)
 */
export function getGoogleMapsDirectionsUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=two_wheeler`;
}

/**
 * Generate Google Maps Pinpoint search URL
 */
export function getGoogleMapsPinUrl(lat: number, lng: number, label?: string): string {
  const query = label ? encodeURIComponent(`${label}, ${lat},${lng}`) : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/**
 * Free OpenStreetMap iframe embed link (Zero cost, no API keys)
 */
export function getFreeOpenStreetMapEmbedUrl(lat: number, lng: number, zoom = 14): string {
  const delta = 0.015;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
}

export interface LocationLocality {
  name: string;
  locality: string;
  city: string;
  pincode: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface CityHubGroup {
  city: string;
  label: string;
  localities: LocationLocality[];
}

// Indian Localities Grouped Strictly by City
export const CITY_LOCALITY_GROUPS: CityHubGroup[] = [
  {
    city: 'Delhi NCR',
    label: 'Delhi NCR',
    localities: [
      {
        name: 'Mayur Vihar, Delhi',
        locality: 'Mayur Vihar',
        city: 'New Delhi',
        pincode: '110091',
        latitude: 28.6083,
        longitude: 77.2952,
        description: 'East Delhi Hub'
      },
      {
        name: 'Connaught Place, Delhi',
        locality: 'Connaught Place',
        city: 'New Delhi',
        pincode: '110001',
        latitude: 28.6315,
        longitude: 77.2167,
        description: 'Central Delhi Hub'
      },
      {
        name: 'Lajpat Nagar, South Delhi',
        locality: 'Lajpat Nagar',
        city: 'New Delhi',
        pincode: '110024',
        latitude: 28.5677,
        longitude: 77.2433,
        description: 'South Delhi Hub'
      },
      {
        name: 'Indirapuram, Ghaziabad',
        locality: 'Indirapuram',
        city: 'Ghaziabad',
        pincode: '201014',
        latitude: 28.6385,
        longitude: 77.3687,
        description: 'Trans-Hindon NCR Hub'
      },
      {
        name: 'Noida Sector 62',
        locality: 'Noida Sec 62',
        city: 'Noida',
        pincode: '201301',
        latitude: 28.6256,
        longitude: 77.3621,
        description: 'Noida Commercial & Residential'
      },
      {
        name: 'Saket, South Delhi',
        locality: 'Saket',
        city: 'New Delhi',
        pincode: '110017',
        latitude: 28.5244,
        longitude: 77.2167,
        description: 'South Delhi Hub'
      }
    ]
  },
  {
    city: 'Bengaluru',
    label: 'Bengaluru',
    localities: [
      {
        name: 'Indiranagar, Bengaluru',
        locality: 'Indiranagar',
        city: 'Bengaluru',
        pincode: '560038',
        latitude: 12.9716,
        longitude: 77.6412,
        description: 'East Bengaluru Hub'
      },
      {
        name: 'BTM Layout, Bengaluru',
        locality: 'BTM Layout',
        city: 'Bengaluru',
        pincode: '560076',
        latitude: 12.9166,
        longitude: 77.6101,
        description: 'South Bengaluru Hub'
      },
      {
        name: 'Koramangala, Bengaluru',
        locality: 'Koramangala',
        city: 'Bengaluru',
        pincode: '560034',
        latitude: 12.9352,
        longitude: 77.6245,
        description: 'Central-South Bengaluru Hub'
      },
      {
        name: 'HSR Layout, Bengaluru',
        locality: 'HSR Layout',
        city: 'Bengaluru',
        pincode: '560102',
        latitude: 12.9121,
        longitude: 77.6446,
        description: 'HSR Tech Hub'
      },
      {
        name: 'Whitefield, Bengaluru',
        locality: 'Whitefield',
        city: 'Bengaluru',
        pincode: '560066',
        latitude: 12.9698,
        longitude: 77.7499,
        description: 'East Bengaluru IT Corridor'
      },
      {
        name: 'Jayanagar, Bengaluru',
        locality: 'Jayanagar',
        city: 'Bengaluru',
        pincode: '560011',
        latitude: 12.9308,
        longitude: 77.5838,
        description: 'South Bengaluru Hub'
      }
    ]
  },
  {
    city: 'Mumbai',
    label: 'Mumbai',
    localities: [
      {
        name: 'Bandra West, Mumbai',
        locality: 'Bandra West',
        city: 'Mumbai',
        pincode: '400050',
        latitude: 19.0596,
        longitude: 72.8295,
        description: 'Western Suburbs Hub'
      },
      {
        name: 'Andheri East, Mumbai',
        locality: 'Andheri East',
        city: 'Mumbai',
        pincode: '400069',
        latitude: 19.1136,
        longitude: 72.8697,
        description: 'Central Suburbs Hub'
      },
      {
        name: 'Powai, Mumbai',
        locality: 'Powai',
        city: 'Mumbai',
        pincode: '400076',
        latitude: 19.1176,
        longitude: 72.9060,
        description: 'Hiranandani Powai Hub'
      },
      {
        name: 'Juhu, Mumbai',
        locality: 'Juhu',
        city: 'Mumbai',
        pincode: '400049',
        latitude: 19.1075,
        longitude: 72.8263,
        description: 'Coastal Suburbs Hub'
      },
      {
        name: 'Dadar, Mumbai',
        locality: 'Dadar',
        city: 'Mumbai',
        pincode: '400028',
        latitude: 19.0178,
        longitude: 72.8478,
        description: 'Central Mumbai Hub'
      },
      {
        name: 'Thane West',
        locality: 'Thane West',
        city: 'Thane',
        pincode: '400601',
        latitude: 19.2183,
        longitude: 72.9781,
        description: 'Thane Metropolitan Hub'
      }
    ]
  },
  {
    city: 'Pune',
    label: 'Pune',
    localities: [
      {
        name: 'Viman Nagar, Pune',
        locality: 'Viman Nagar',
        city: 'Pune',
        pincode: '411014',
        latitude: 18.5679,
        longitude: 73.9143,
        description: 'East Pune Hub'
      },
      {
        name: 'Koregaon Park, Pune',
        locality: 'Koregaon Park',
        city: 'Pune',
        pincode: '411001',
        latitude: 18.5362,
        longitude: 73.8940,
        description: 'Central Pune Hub'
      },
      {
        name: 'Kothrud, Pune',
        locality: 'Kothrud',
        city: 'Pune',
        pincode: '411038',
        latitude: 18.5074,
        longitude: 73.8077,
        description: 'West Pune Hub'
      },
      {
        name: 'Baner, Pune',
        locality: 'Baner',
        city: 'Pune',
        pincode: '411045',
        latitude: 18.5590,
        longitude: 73.7868,
        description: 'North-West Pune Hub'
      },
      {
        name: 'Hinjewadi, Pune',
        locality: 'Hinjewadi',
        city: 'Pune',
        pincode: '411057',
        latitude: 18.5913,
        longitude: 73.7389,
        description: 'IT Park Phase 1-3'
      },
      {
        name: 'Wakad, Pune',
        locality: 'Wakad',
        city: 'Pune',
        pincode: '411057',
        latitude: 18.5987,
        longitude: 73.7661,
        description: 'Pimpri-Chinchwad Hub'
      }
    ]
  }
];

// Helper to get strictly local localities matching user city or location
export function getLocalizedHubs(
  userLat: number | null,
  userLng: number | null,
  activeCity?: string
): LocationLocality[] {
  // If specific city is selected
  if (activeCity) {
    const matched = CITY_LOCALITY_GROUPS.find(
      g => g.city.toLowerCase() === activeCity.toLowerCase() || g.label.toLowerCase() === activeCity.toLowerCase()
    );
    if (matched) return matched.localities;
  }

  // If user GPS coordinates are detected, find closest city cluster
  if (userLat !== null && userLng !== null) {
    let closestGroup = CITY_LOCALITY_GROUPS[0];
    let minDistance = Infinity;

    for (const group of CITY_LOCALITY_GROUPS) {
      for (const loc of group.localities) {
        const dist = calculateHaversineDistance(userLat, userLng, loc.latitude, loc.longitude);
        if (dist < minDistance) {
          minDistance = dist;
          closestGroup = group;
        }
      }
    }
    return closestGroup.localities;
  }

  // Default to first city cluster (Delhi NCR)
  return CITY_LOCALITY_GROUPS[0].localities;
}

// Flat list for fallback compatibility
export const POPULAR_INDIAN_LOCATION_HUBS = CITY_LOCALITY_GROUPS.flatMap(g => g.localities);

/**
 * Reverse geocode GPS coordinates to Indian street / locality name using free OpenStreetMap Nominatim
 */
export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      {
        headers: { 'Accept-Language': 'en' },
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const locality =
        addr.suburb ||
        addr.neighbourhood ||
        addr.residential ||
        addr.road ||
        addr.city_district ||
        addr.county;
      const city = addr.city || addr.town || addr.state_district || addr.state || '';
      const pincode = addr.postcode ? ` (${addr.postcode})` : '';

      if (locality && city) {
        return `${locality}, ${city}${pincode}`;
      } else if (data.display_name) {
        const parts = data.display_name.split(',');
        return parts.slice(0, 3).join(', ').trim();
      }
    }
  } catch (err) {
    // Graceful fallback if offline or request aborted
  }
  return `GPS Pinpoint (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
}
