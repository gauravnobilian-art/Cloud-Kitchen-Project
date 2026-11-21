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

// Popular Indian City Hubs matching registered cloud kitchen clusters
export const POPULAR_INDIAN_LOCATION_HUBS = [
  {
    name: 'Mayur Vihar, New Delhi',
    city: 'New Delhi',
    pincode: '110091',
    latitude: 28.6083,
    longitude: 77.2952,
    description: 'Servicing Maa Ki Rasoi (Within 6 km)'
  },
  {
    name: 'Indiranagar, Bengaluru',
    city: 'Bengaluru',
    pincode: '560038',
    latitude: 12.9716,
    longitude: 77.6412,
    description: 'Servicing The Awadhi Biryani Handi (Within 7 km)'
  },
  {
    name: 'BTM Layout, Bengaluru',
    city: 'Bengaluru',
    pincode: '560076',
    latitude: 12.9166,
    longitude: 77.6101,
    description: 'Servicing Madras Tiffin Cloud (Within 5.5 km)'
  },
  {
    name: 'Viman Nagar, Pune',
    city: 'Pune',
    pincode: '411014',
    latitude: 18.5679,
    longitude: 73.9143,
    description: 'Servicing Satvik Rasoi & Jain Bhojanalaya (Within 6.5 km)'
  },
  {
    name: 'Indirapuram, Ghaziabad',
    city: 'Ghaziabad',
    pincode: '201014',
    latitude: 28.6385,
    longitude: 77.3687,
    description: 'Servicing The Crust & Crumb Micro-Bakery (Within 5 km)'
  },
  {
    name: 'Connaught Place, Central Delhi',
    city: 'New Delhi',
    pincode: '110001',
    latitude: 28.6315,
    longitude: 77.2167,
    description: 'Central Delhi Hub'
  }
];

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
