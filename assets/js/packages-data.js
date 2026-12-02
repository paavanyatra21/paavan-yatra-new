/* ==========================================================================
   PAAVAN YATRA — PUBLIC SITE CONFIGURATION & PACKAGE CATALOG
   Note: Internal supplier costs & profit margins are NEVER stored in public JS.
   ========================================================================== */

window.PY_CONFIG = {
  brandName: 'Paavan Yatra Tours and Travels',
  shortName: 'Paavan Yatra',
  tagline: 'Your journey, our responsibility.',
  whatsappNumber: '919324829663',
  phoneDisplay: '+91 93248 29663',
  website: 'https://paavanyatra.website',
  instagram: 'https://www.instagram.com/paavan.yatra/',
  facebook: 'https://www.facebook.com/share/1FVQv43M3u/?mibextid=wwXIfr',
  // Set your deployed Render/backend URL here when ready for live/test Razorpay checkout:
  apiBaseUrl: window.localStorage.getItem('py_api_base') || ''
};

window.PY_DESTINATIONS = [
  {
    slug: 'ganpatipule',
    name: 'Ganpatipule',
    subtitle: 'Sacred coastal shrine, golden sands and serene Konkan sunsets.',
    tag: 'Coastal & Pilgrimage',
    image: 'public/images/destinations/ganpatipule-temple-beach-aerial.jpg',
    startingPrice: '₹5,499',
    url: 'destinations/ganpatipule.html'
  },
  {
    slug: 'malvan-tarkarli',
    name: 'Malvan & Tarkarli',
    subtitle: 'Crystal-clear waters, scuba diving, coral reefs and historic Sindhudurg.',
    tag: 'Water Sports & Island',
    image: 'public/images/destinations/malvan-tarkarli-scuba-diving.jpg',
    startingPrice: '₹5,499',
    url: 'destinations/malvan-tarkarli.html'
  },
  {
    slug: 'devgad',
    name: 'Devgad',
    subtitle: 'Iconic coastal windmill ridges, historic forts and pristine beaches.',
    tag: 'Scenic Coast',
    image: 'public/images/destinations/devgad-beach-wind-farm-konkan.jpg',
    startingPrice: '₹5,600',
    url: 'destinations/devgad.html'
  },
  {
    slug: 'ratnagiri',
    name: 'Ratnagiri',
    subtitle: 'Royal Thiba Palace, sea-facing forts, marine life and coastal heritage.',
    tag: 'Heritage & Sea Views',
    image: 'public/images/destinations/ratnagiri-heritage-building.jpg',
    startingPrice: '₹5,499',
    url: 'destinations/ratnagiri.html'
  },
  {
    slug: 'nashik',
    name: 'Nashik & Trimbakeshwar',
    subtitle: 'Sacred Godavari ghats, Panchavati heritage and Trimbakeshwar Jyotirlinga.',
    tag: 'Jyotirlinga Pilgrimage',
    image: 'public/images/destinations/nashik-godavari-ghats-ramkund.jpg',
    startingPrice: '₹4,499',
    url: 'destinations/nashik.html'
  },
  {
    slug: 'dapoli',
    name: 'Dapoli',
    subtitle: 'Quiet coastal plateaus, Murud-Harnai beaches and historic sea forts.',
    tag: 'Weekend Retreat',
    image: 'public/images/destinations/dapoli-murud-beach-aerial.jpg',
    startingPrice: '₹4,799',
    url: 'destinations/dapoli.html'
  },
  {
    slug: 'goa',
    name: 'Goa',
    subtitle: 'Golden sunsets, Portuguese heritage quarters, beaches and island vibes.',
    tag: 'Beach Holiday',
    image: 'public/images/destinations/goa-beach-sunset-holiday.jpg',
    startingPrice: '₹9,000',
    url: 'destinations/goa.html'
  },
  {
    slug: 'mahabaleshwar',
    name: 'Mahabaleshwar',
    subtitle: 'Misty Sahyadri viewpoints, tranquil Venna Lake boating and strawberry hills.',
    tag: 'Hill Station',
    image: 'public/images/destinations/mahabaleshwar-lake-sunset-boating.jpg',
    startingPrice: '₹5,999',
    url: 'destinations/mahabaleshwar.html'
  }
];

window.PY_PACKAGES = [
  {
    id: 'ganpatipule-ratnagiri',
    name: 'Ganpatipule – Ratnagiri',
    duration: '1 Night / 2 Days',
    category: ['weekend', 'family', 'bestseller'],
    categoryLabel: 'Weekend Getaway',
    startingPrice: 5499,
    priceDisplay: '₹5,499',
    priceUnit: 'per adult',
    departure: 'Mumbai & Pune',
    image: 'public/images/destinations/ganpatipule-temple-beach-aerial.jpg',
    highlights: ['Shri Ganpati Temple', 'Prachin Konkan Museum', '10 Ratnagiri Points', '3 Meals Included'],
    shortDesc: 'Overnight bus tour from Mumbai/Pune covering Ganpatipule Temple, beach, museum and 10 Ratnagiri sightseeing spots.',
    url: 'packages/ganpatipule-ratnagiri.html'
  },
  {
    id: 'konkan-darshan',
    name: 'Konkan Darshan Tour Package',
    duration: '4 Nights / 5 Days',
    category: ['family', 'group', 'bestseller'],
    categoryLabel: 'Grand Coastal Tour',
    startingPrice: 5600,
    priceDisplay: '₹5,600',
    priceUnit: 'per person (6+ pax Std)',
    departure: 'Ratnagiri Station Pickup',
    image: 'public/images/destinations/devgad-beach-wind-farm-konkan.jpg',
    highlights: ['2N Ganpatipule + 2N Malvan', '₹1,000 Water Sports Incl.', '4 Breakfasts', 'Private Cab'],
    shortDesc: 'Complete 5-day coastal journey across Ratnagiri, Ganpatipule, Devgad, Kunkeshwar, Malvan, Tarkarli & Devbagh.',
    url: 'packages/konkan-darshan.html'
  },
  {
    id: 'malvan-tarkarli',
    name: 'Malvan – Tarkarli Tour',
    duration: '1 Night / 2 Days',
    category: ['weekend', 'group', 'bestseller'],
    categoryLabel: 'Water Sports & Beach',
    startingPrice: 5499,
    priceDisplay: '₹5,499',
    priceUnit: 'per person',
    departure: 'Mumbai & Pune',
    image: 'public/images/destinations/malvan-tarkarli-scuba-diving.jpg',
    highlights: ['Scuba & Parasailing Incl.', 'Devbag Boat Ride', 'Sindhudurg Fort Area', '4 Meals Included'],
    shortDesc: 'Action-packed coastal weekend with included water sports, Devbag Sangam boat ride, Rock Garden and Tarkarli Beach.',
    url: 'packages/malvan-tarkarli.html'
  },
  {
    id: 'mahabaleshwar-weekend',
    name: 'Mahabaleshwar Weekend Getaway',
    duration: '1 Night / 2 Days',
    category: ['weekend', 'family'],
    categoryLabel: 'Hill Station',
    startingPrice: 5999,
    priceDisplay: '₹5,999',
    priceUnit: 'per person',
    departure: 'Mumbai & Pune',
    image: 'public/images/destinations/mahabaleshwar-lake-sunset-boating.jpg',
    highlights: ['Darshan 1 & Darshan 3', 'Venna Lake & Lingmala', '4 Meals Included', 'AC/Private Upgrades'],
    shortDesc: 'Classic hill station escape covering Arthur’s Seat, Echo Point, Panchganga Mandir, Lingmala Waterfall and Venna Lake.',
    url: 'packages/mahabaleshwar-weekend.html'
  },
  {
    id: 'dapoli-private-tour',
    name: 'Dapoli – Murud – Harnai – Anjarle',
    duration: '1 Night / 2 Days',
    category: ['weekend', 'family', 'custom'],
    categoryLabel: 'Private Tour',
    startingPrice: 4799,
    priceDisplay: '₹4,799',
    priceUnit: 'per person (8 pax)',
    departure: 'Mumbai',
    image: 'public/images/destinations/dapoli-murud-beach-aerial.jpg',
    highlights: ['Murud Beach & Harnai Port', 'Kadyawaril Ganpati', 'Suvarnadurg Fort View', '4 Meals Included'],
    shortDesc: 'Private coastal tour for 2, 4, 6 or 8 guests exploring Murud Beach, Anjarle, Harnai Lighthouse and Keshavraj Temple.',
    url: 'packages/dapoli-private-tour.html'
  },
  {
    id: 'nashik-trimbakeshwar',
    name: 'Nashik & Trimbakeshwar Jyotirling',
    duration: '1 Night / 2 Days',
    category: ['family', 'weekend'],
    categoryLabel: 'Jyotirlinga Darshan',
    startingPrice: 4499,
    priceDisplay: '₹4,499',
    priceUnit: 'per person',
    departure: 'Nashik (Opt. Mumbai/Pune Bus)',
    image: 'public/images/destinations/nashik-godavari-ghats-ramkund.jpg',
    highlights: ['Trimbakeshwar Jyotirlinga', 'Panchavati & Ramkund', 'Private Vehicle', 'Breakfast Included'],
    shortDesc: 'Sacred 2-day pilgrimage to Trimbakeshwar Jyotirlinga, Kushavarta Kund, Panchavati, Kalaram Temple and Muktidham.',
    url: 'packages/nashik-trimbakeshwar.html'
  },
  {
    id: '3-jyotirlinga-yatra',
    name: 'Maharashtra 3 Jyotirlinga Yatra',
    duration: '2 Nights / 3 Days',
    category: ['family', 'group', 'custom'],
    categoryLabel: 'Sacred Pilgrimage',
    startingPrice: 12050,
    priceDisplay: '₹12,050',
    priceUnit: 'per person (Pune · 2A Std)',
    departure: 'Mumbai & Pune',
    image: 'public/images/destinations/maharashtra-3-jyotirlinga-yatra.jpg',
    highlights: ['Bhimashankar', 'Trimbakeshwar', 'Grishneshwar', 'Private Sedan / SUV / TT'],
    shortDesc: 'Private pilgrimage across three sacred Jyotirlingas with flexible vehicle options from Sedan to 15-seater Tempo Traveller.',
    url: 'packages/3-jyotirlinga-yatra.html'
  },
  {
    id: 'goa-highlights',
    name: 'Goa Highlights Package',
    duration: '3 Nights / 4 Days',
    category: ['family', 'bestseller'],
    categoryLabel: 'Beach Holiday',
    startingPrice: 9000,
    priceDisplay: '₹9,000',
    priceUnit: 'per person (2A Std)',
    departure: 'Airport / Railway Station',
    image: 'public/images/destinations/goa-beach-sunset-holiday.jpg',
    highlights: ['3N Std Non-AC / Prem & Lux AC', 'Daily Breakfast', 'Airport / Rail Transfers', 'North & Old Goa'],
    shortDesc: 'Relaxed 4-day Goa getaway with private AC cab, Fort Aguada, Calangute-Baga, Basilica of Bom Jesus and Fontainhas.',
    url: 'packages/goa-highlights.html'
  },
  {
    id: 'goa-complete',
    name: 'Goa Complete Tour (North + South)',
    duration: '4 Nights / 5 Days',
    category: ['family', 'custom'],
    categoryLabel: 'Complete Goa',
    startingPrice: 12499,
    priceDisplay: '₹12,499',
    priceUnit: 'per person (2A Std)',
    departure: 'Airport / Railway Station',
    image: 'public/images/destinations/goa-complete-tour-coastline-aerial.jpg',
    highlights: ['2N North + 2N South Goa', 'Complimentary Breakfast', 'Old Goa & Palolem', 'Private AC Cab'],
    shortDesc: 'Comprehensive 5-day Goa holiday covering North Goa beaches, Panjim heritage and serene South Goa beaches.',
    url: 'packages/goa-complete.html'
  },
  {
    id: 'diveagar-1n2d',
    name: 'Diveagar, Shrivardhan & Harihareshwar',
    duration: '1 Night / 2 Days',
    category: ['weekend', 'family'],
    categoryLabel: 'Weekend Retreat',
    startingPrice: 7350,
    priceDisplay: '₹7,350',
    priceUnit: 'per person (2A Pune Std)',
    departure: 'Mumbai & Pune',
    image: 'public/images/destinations/diveagar-beach-parasailing-weekend.jpg',
    highlights: ['Suvarna Ganesh Temple', 'Diveagar & Shrivardhan', 'Harihareshwar Temple', 'Private Sedan / Ertiga'],
    shortDesc: 'Quick private coastal weekend from Mumbai or Pune to Diveagar, Shrivardhan Beach and Harihareshwar.',
    url: 'packages/diveagar-1n2d.html'
  },
  {
    id: 'diveagar-2n3d',
    name: 'Diveagar Relaxing Coastal Getaway',
    duration: '2 Nights / 3 Days',
    category: ['family', 'weekend'],
    categoryLabel: 'Relaxing Coastal',
    startingPrice: 10150,
    priceDisplay: '₹10,150',
    priceUnit: 'per person (2A Pune Std)',
    departure: 'Mumbai & Pune',
    image: 'public/images/destinations/diveagar-harihareshwar-temple-coast.jpg',
    highlights: ['2 Nights Diveagar Stay', 'Suvarna Ganesh Temple', 'Shrivardhan & Harihareshwar', 'Private Cab'],
    shortDesc: 'Unhurried 3-day private coastal getaway with extra leisure time at Diveagar Beach and local markets.',
    url: 'packages/diveagar-2n3d.html'
  }
];
