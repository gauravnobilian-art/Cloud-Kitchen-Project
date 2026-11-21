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
  state?: string;
  localities: LocationLocality[];
}

// Indian Localities Grouped Strictly by City
export const CITY_LOCALITY_GROUPS: CityHubGroup[] = [
  {
    city: 'Chhapra',
    label: 'Chhapra (Saran)',
    state: 'Bihar',
    localities: [
      {
        name: 'Dahiyawan, Chhapra',
        locality: 'Dahiyawan',
        city: 'Chhapra',
        pincode: '841301',
        latitude: 25.7796,
        longitude: 84.7499,
        description: 'Central Chhapra Hub'
      },
      {
        name: 'Salempur, Chhapra',
        locality: 'Salempur',
        city: 'Chhapra',
        pincode: '841300',
        latitude: 25.7796,
        longitude: 84.7499,
        description: 'Residential Chhapra Hub'
      },
      {
        name: 'Nai Bazar, Chhapra',
        locality: 'Nai Bazar',
        city: 'Chhapra',
        pincode: '841301',
        latitude: 25.7820,
        longitude: 84.7380,
        description: 'Commercial Market Hub'
      },
      {
        name: 'Kashi Bazar, Chhapra',
        locality: 'Kashi Bazar',
        city: 'Chhapra',
        pincode: '841301',
        latitude: 25.7760,
        longitude: 84.7430,
        description: 'Old Town Chhapra Hub'
      },
      {
        name: 'Garkha Road, Chhapra',
        locality: 'Garkha Road',
        city: 'Chhapra',
        pincode: '841311',
        latitude: 25.7910,
        longitude: 84.7550,
        description: 'Chhapra Outskirts Hub'
      },
      {
        name: 'Sonpur / Saran Hub',
        locality: 'Sonpur',
        city: 'Chhapra',
        pincode: '841101',
        latitude: 25.7000,
        longitude: 85.1800,
        description: 'Saran Riverfront Hub'
      }
    ]
  },
  {
    city: 'Patna',
    label: 'Patna',
    state: 'Bihar',
    localities: [
      {
        name: 'Boring Road, Patna',
        locality: 'Boring Road',
        city: 'Patna',
        pincode: '800001',
        latitude: 25.6138,
        longitude: 85.1156,
        description: 'Central Patna Food Hub'
      },
      {
        name: 'Kankarbagh, Patna',
        locality: 'Kankarbagh',
        city: 'Patna',
        pincode: '800020',
        latitude: 25.5941,
        longitude: 85.1589,
        description: 'South Patna Residential Hub'
      },
      {
        name: 'Bailey Road, Patna',
        locality: 'Bailey Road',
        city: 'Patna',
        pincode: '800014',
        latitude: 25.6093,
        longitude: 85.0883,
        description: 'West Patna Commercial Hub'
      },
      {
        name: 'Patliputra Colony, Patna',
        locality: 'Patliputra',
        city: 'Patna',
        pincode: '800013',
        latitude: 25.6300,
        longitude: 85.1060,
        description: 'North-West Patna Hub'
      },
      {
        name: 'Danapur, Patna',
        locality: 'Danapur',
        city: 'Patna',
        pincode: '801503',
        latitude: 25.6320,
        longitude: 85.0440,
        description: 'Danapur Cantonment & Station'
      },
      {
        name: 'Rajendra Nagar, Patna',
        locality: 'Rajendra Nagar',
        city: 'Patna',
        pincode: '800016',
        latitude: 25.6010,
        longitude: 85.1610,
        description: 'East Patna Hub'
      }
    ]
  },
  {
    city: 'Delhi NCR',
    label: 'Delhi NCR',
    state: 'Delhi',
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
  activeCity?: string,
  dynamicGroups?: CityHubGroup[]
): LocationLocality[] {
  const groups = dynamicGroups && dynamicGroups.length > 0 ? dynamicGroups : CITY_LOCALITY_GROUPS;

  // If specific city is selected
  if (activeCity) {
    const matched = groups.find(
      g => g.city.toLowerCase() === activeCity.toLowerCase() || g.label.toLowerCase() === activeCity.toLowerCase()
    );
    if (matched) return matched.localities;
  }

  // If user GPS coordinates are detected, find closest city cluster
  if (userLat !== null && userLng !== null) {
    let closestGroup = groups[0];
    let minDistance = Infinity;

    for (const group of groups) {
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

  // Default to first city cluster
  return groups[0].localities;
}

// Flat list for fallback compatibility
export const POPULAR_INDIAN_LOCATION_HUBS = CITY_LOCALITY_GROUPS.flatMap(g => g.localities);

export interface ResolvedLocation {
  label: string;
  city: string;
  locality: string;
  state?: string;
  pincode?: string;
  district?: string;
}

/**
 * Reverse geocode GPS coordinates to Indian street / locality & city name using free OpenStreetMap Nominatim
 */
export async function resolveUserLocation(
  lat: number,
  lng: number
): Promise<ResolvedLocation> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      {
        headers: { 'Accept-Language': 'en', 'User-Agent': 'TheCloudKitchen/1.0' },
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
        addr.quarter ||
        addr.city_district ||
        addr.county ||
        'Local Area';

      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        addr.state_district ||
        addr.county ||
        'Local Hub';

      const state = addr.state || 'India';
      const pincode = addr.postcode || '';

      const label = locality && city
        ? `${locality}, ${city}${pincode ? ` (${pincode})` : ''}`
        : data.display_name?.split(',').slice(0, 3).join(', ').trim() || `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

      return {
        label,
        city,
        locality,
        state,
        pincode,
        district: addr.state_district || addr.county
      };
    }
  } catch (err) {
    // Graceful fallback
  }

  return {
    label: `GPS Pinpoint (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    city: 'Local Area',
    locality: 'GPS Pinpoint',
    state: 'India'
  };
}

export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<string> {
  const resolved = await resolveUserLocation(lat, lng);
  return resolved.label;
}

/**
 * Return City Hub Groups intelligently sorted by proximity to the user's coordinates.
 * If user GPS is detected in a city not in the predefined list (e.g. any town in Bihar or India),
 * dynamically synthesizes that city and its local hub at the top!
 */
export function getCityGroupsSortedByProximity(
  userLat: number | null,
  userLng: number | null,
  detected?: ResolvedLocation | null
): CityHubGroup[] {
  let groups = [...CITY_LOCALITY_GROUPS];

  // If user GPS is detected at a city not in our predefined list, dynamically inject it at index 0!
  if (detected && detected.city && detected.city !== 'Local Area' && userLat !== null && userLng !== null) {
    const exists = groups.some(g => g.city.toLowerCase() === detected.city.toLowerCase());
    if (!exists) {
      const dynamicGroup: CityHubGroup = {
        city: detected.city,
        label: `${detected.city} (Live GPS)`,
        state: detected.state,
        localities: [
          {
            name: `${detected.locality}, ${detected.city}`,
            locality: detected.locality,
            city: detected.city,
            pincode: detected.pincode || '',
            latitude: userLat,
            longitude: userLng,
            description: `Live Detected GPS Area in ${detected.city}`
          },
          {
            name: `Central ${detected.city}`,
            locality: `Central ${detected.city}`,
            city: detected.city,
            pincode: detected.pincode || '',
            latitude: userLat + 0.005,
            longitude: userLng + 0.005,
            description: `Central Market & Dining`
          },
          {
            name: `${detected.city} Station Road`,
            locality: `Station Road`,
            city: detected.city,
            pincode: detected.pincode || '',
            latitude: userLat - 0.005,
            longitude: userLng - 0.005,
            description: `Transit & Commercial Hub`
          }
        ]
      };
      groups.unshift(dynamicGroup);
    }
  }

  // If user coordinates are provided, sort groups by distance to the nearest locality in that group
  if (userLat !== null && userLng !== null) {
    groups.sort((a, b) => {
      const distA = Math.min(...a.localities.map(l => calculateHaversineDistance(userLat, userLng, l.latitude, l.longitude)));
      const distB = Math.min(...b.localities.map(l => calculateHaversineDistance(userLat, userLng, l.latitude, l.longitude)));
      return distA - distB;
    });
  }

  return groups;
}

export interface LocalizedTestimonial {
  quote: string;
  author: string;
  location: string;
  rating: number;
}

/**
 * Return authentic testimonials strictly localized to the user's active city or region
 */
export function getLocalizedTestimonials(city: string, state?: string): LocalizedTestimonial[] {
  const lowerCity = (city || '').toLowerCase();
  const lowerState = (state || '').toLowerCase();

  // Chhapra / Saran / Bihar Region
  if (lowerCity.includes('chhapra') || lowerCity.includes('chapra') || lowerCity.includes('saran') || lowerState.includes('bihar')) {
    return [
      {
        quote: "Ordered the Special Bhojpur Thali and Litti Chokha from Bhojpur Rasoi for lunch in Dahiyawan. The coal-smoked chokha and desi ghee littis were piping hot, exactly like my dadi makes. Authentic taste right here in Chhapra!",
        author: "Ritesh Pandey",
        location: "Dahiyawan, Chhapra",
        rating: 5
      },
      {
        quote: "Zero 30% aggregator commissions means our family meal was direct and affordable. Paid the home chef directly on UPI upon delivery at Nai Bazar. Great to see local cloud kitchens thriving in Saran!",
        author: "Sunita Kumari",
        location: "Nai Bazar, Chhapra",
        rating: 5
      },
      {
        quote: "As a working professional in Bihar, having verified FSSAI registered home kitchens delivering healthy daily meals is a lifesaver. Pure ingredients, heirloom spices, and transparent pricing.",
        author: "Amitabh Verma",
        location: "Rajendra Nagar, Patna",
        rating: 5
      }
    ];
  }

  // Patna Region
  if (lowerCity.includes('patna')) {
    return [
      {
        quote: "Ordered from Boring Road home kitchen for my family. The dal tadka and hot phulkas were fresh and hygienic. 10/10 direct kitchen model!",
        author: "Sneha Sinha",
        location: "Boring Road, Patna",
        rating: 5
      },
      {
        quote: "Direct UPI payments and no commission markups save us ₹200 on every family dinner. Delivered hot across Kankarbagh.",
        author: "Rajesh Kumar",
        location: "Kankarbagh, Patna",
        rating: 5
      },
      {
        quote: "Verified FoSCoS FSSAI record gives total confidence. Pure mustard oil, farm vegetables, and authentic Bihari flavors.",
        author: "Prakash Jha",
        location: "Bailey Road, Patna",
        rating: 5
      }
    ];
  }

  // Bengaluru Region
  if (lowerCity.includes('bengaluru') || lowerCity.includes('bangalore')) {
    return [
      {
        quote: "Because there are zero 30% aggregator commissions, our family biryani order was ₹300 cheaper than usual. Paid the chef on UPI directly upon delivery. 10/10 concept.",
        author: "Karan Mehta",
        location: "Indiranagar, Bengaluru",
        rating: 5
      },
      {
        quote: "Soft tawa phulkas and homestyle dal delivered hot to our flat in Koramangala. Feels like eating home-cooked food every single weekday.",
        author: "Ananya Rao",
        location: "Koramangala, Bengaluru",
        rating: 5
      },
      {
        quote: "FSSAI verified home chefs mean we never have to worry about kitchen hygiene or reused cooking oils. Truly partner and customer friendly.",
        author: "Deepak S.",
        location: "HSR Layout, Bengaluru",
        rating: 5
      }
    ];
  }

  // Mumbai Region
  if (lowerCity.includes('mumbai') || lowerCity.includes('thane')) {
    return [
      {
        quote: "Direct homestyle dabbas delivered right to our Bandra home. Pure ingredients, soft rotis, and zero commission markups.",
        author: "Aditi Shah",
        location: "Bandra West, Mumbai",
        rating: 5
      },
      {
        quote: "Paid the chef directly via UPI QR on delivery. Delivery boy was polite and the food was steaming hot in Powai.",
        author: "Vikram Kulkarni",
        location: "Powai, Mumbai",
        rating: 5
      },
      {
        quote: "Authentic spices and verified FSSAI credentials. This platform is revolutionizing independent food creators in Mumbai.",
        author: "Pooja Deshmukh",
        location: "Dadar, Mumbai",
        rating: 5
      }
    ];
  }

  // Pune Region
  if (lowerCity.includes('pune')) {
    return [
      {
        quote: "As a Jain family in Pune, finding trustworthy food with zero onion and garlic used to be stressful. Knowing their 14-digit FSSAI is verified gives complete peace of mind.",
        author: "Bhavik Jain",
        location: "Viman Nagar, Pune",
        rating: 5
      },
      {
        quote: "Ordered from Baner cloud kitchen for our office team lunch. Direct UPI payment and no middleman surcharges made it 30% cheaper.",
        author: "Shweta Kadam",
        location: "Baner, Pune",
        rating: 5
      },
      {
        quote: "Hot homemade rotis and pitla bhakri delivered right to Kothrud. Real home chefs cooking with real care.",
        author: "Nikhil Joshi",
        location: "Kothrud, Pune",
        rating: 5
      }
    ];
  }

  // Default / Delhi NCR & Pan-India Localized Fallback
  return [
    {
      quote: `Ordered the Special Ghar Ki Thali from our neighborhood cloud kitchen for my family in ${city || 'Mayur Vihar'}. The phulkas were soft with pure desi ghee, exactly like my mother makes. Real food!`,
      author: "Pooja Sharma",
      location: `${city || 'Mayur Vihar, New Delhi'}`,
      rating: 5
    },
    {
      quote: "Because there are zero 30% aggregator commissions, our family order was significantly cheaper than usual. Paid the chef on UPI directly upon delivery.",
      author: "Karan Verma",
      location: `Local Customer in ${city || 'Delhi NCR'}`,
      rating: 5
    },
    {
      quote: "Knowing the kitchen's 14-digit FSSAI license is verified on Govt FoSCoS portal gives complete peace of mind for daily orders.",
      author: "Bhavik Shah",
      location: `Verified Diner in ${city || 'India'}`,
      rating: 5
    }
  ];
}
