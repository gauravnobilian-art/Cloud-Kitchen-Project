import { Kitchen } from '@/types';

// Earth radius in kilometers
const EARTH_RADIUS_KM = 6371;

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

  // Round to 1 decimal place (e.g. 2.4 km)
  return Math.round(distance * 10) / 10;
}

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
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

// Popular Indian City Hubs for quick 1-click customer demonstration
export const POPULAR_INDIAN_LOCATION_HUBS = [
  {
    name: 'Mayur Vihar, New Delhi',
    city: 'New Delhi',
    pincode: '110091',
    latitude: 28.6083,
    longitude: 77.2952,
    description: 'Servicing Maa Ki Rasoi & East Delhi'
  },
  {
    name: 'Connaught Place, Central Delhi',
    city: 'New Delhi',
    pincode: '110001',
    latitude: 28.6315,
    longitude: 77.2167,
    description: 'Servicing Dilli Chaat & Central Hub'
  },
  {
    name: 'Gomti Nagar, Lucknow',
    city: 'Lucknow',
    pincode: '226010',
    latitude: 26.8500,
    longitude: 80.9995,
    description: 'Servicing The Awadhi Biryani Handi'
  },
  {
    name: 'T. Nagar, Chennai',
    city: 'Chennai',
    pincode: '600017',
    latitude: 13.0418,
    longitude: 80.2341,
    description: 'Servicing Madras Tiffin Cloud'
  },
  {
    name: 'Indirapuram, Ghaziabad',
    city: 'Ghaziabad',
    pincode: '201014',
    latitude: 28.6415,
    longitude: 77.3714,
    description: 'Servicing Satvik Rasoi & NCR Hub'
  }
];
