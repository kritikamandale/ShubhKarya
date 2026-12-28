export const VENDOR_CATEGORIES = [
  { value: 'venue',          label: 'Venue',              icon: '🏛️' },
  { value: 'catering',       label: 'Catering',           icon: '🍽️' },
  { value: 'photography',    label: 'Photography',        icon: '📸' },
  { value: 'entertainment',  label: 'Entertainment',      icon: '🎭' },
  { value: 'decoration',     label: 'Decoration',         icon: '🌸' },
  { value: 'music',          label: 'Music / DJ',         icon: '🎵' },
  { value: 'mehendi',        label: 'Mehendi Artist',     icon: '✋' },
  { value: 'makeup',         label: 'Makeup & Hair',      icon: '💄' },
  { value: 'priest',         label: 'Pandit / Priest',    icon: '🙏' },
  { value: 'flowers',        label: 'Florist',            icon: '💐' },
  { value: 'cake',           label: 'Cake & Desserts',    icon: '🎂' },
  { value: 'invitation',     label: 'Invitation Design',  icon: '💌' },
  { value: 'tent',           label: 'Tent & Furniture',   icon: '⛺' },
  { value: 'light',          label: 'Lighting',           icon: '💡' },
  { value: 'transport',      label: 'Travel & Transport', icon: '🚌' },
  { value: 'security',       label: 'Security',           icon: '🛡️' },
  { value: 'event_planner',  label: 'Event Planner',      icon: '📋' },
  { value: 'choreographer',  label: 'Choreographer',      icon: '💃' },
  { value: 'anchor',         label: 'Anchor / MC',        icon: '🎙️' },
  { value: 'other',          label: 'Other',              icon: '📦' },
] as const;

export type VendorCategoryValue = typeof VENDOR_CATEGORIES[number]['value'];

export interface DiscoveryCategory {
  key: string;
  label: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  filterCategory: VendorCategoryValue;
  filterSearch?: string;
}

export const DISCOVERY_CATEGORIES: readonly DiscoveryCategory[] = [
  {
    key: 'event_planner',
    label: 'Wedding Planners',
    subtitle: 'Full timelines & coordination',
    image: '/images/vendors/event_planner.webp',
    imageAlt: 'Indian wedding planner coordinating guests inside a decorated hall',
    filterCategory: 'event_planner',
  },
  {
    key: 'venue',
    label: 'Venues',
    subtitle: 'Palaces, havelis & lawns',
    image: '/images/vendors/venue.webp',
    imageAlt: 'Illuminated Indian heritage palace wedding venue at night',
    filterCategory: 'venue',
  },
  {
    key: 'photography',
    label: 'Photography',
    subtitle: 'Candid rituals & portraits',
    image: '/images/vendors/photography.webp',
    imageAlt: 'Indian wedding photographer capturing a bride and groom under a mandap',
    filterCategory: 'photography',
  },
  {
    key: 'film',
    label: 'Cinematography',
    subtitle: 'Heirloom wedding films',
    image: '/images/vendors/cinematography.webp',
    imageAlt: 'Indian wedding cinematographer filming a courtyard ceremony on a gimbal',
    filterCategory: 'photography',
    filterSearch: 'cinemat',
  },
  {
    key: 'decoration',
    label: 'Decoration',
    subtitle: 'Mandaps & scenic styling',
    image: '/images/vendors/decoration.webp',
    imageAlt: 'Marigold and crimson silk Indian wedding mandap ceremony',
    filterCategory: 'decoration',
  },
  {
    key: 'catering',
    label: 'Catering',
    subtitle: 'Royal feasts & regional fare',
    image: '/images/vendors/catering-editorial.webp',
    imageAlt: 'Traditional Indian wedding buffet served in hammered copper handis',
    filterCategory: 'catering',
  },
  {
    key: 'makeup',
    label: 'Makeup & Hair',
    subtitle: 'Bridal artistry & draping',
    image: '/images/vendors/makeup.webp',
    imageAlt: 'Makeup artist preparing an Indian bride wearing maroon and gold bridal attire',
    filterCategory: 'makeup',
  },
  {
    key: 'mehendi',
    label: 'Mehendi Artists',
    subtitle: 'Intricate bridal henna',
    image: '/images/vendors/mehendi.webp',
    imageAlt: 'Artist applying intricate bridal mehendi henna onto an Indian bride',
    filterCategory: 'mehendi',
  },
  {
    key: 'flowers',
    label: 'Florists',
    subtitle: 'Marigolds, jasmine & roses',
    image: '/images/vendors/flowers.webp',
    imageAlt: 'Marigold, jasmine and rose floral arrangements framing an Indian wedding stage',
    filterCategory: 'flowers',
  },
  {
    key: 'music',
    label: 'Music & DJs',
    subtitle: 'Dhol, live bands & DJs',
    image: '/images/vendors/music.webp',
    imageAlt: 'Traditional dhol players and DJ energising an Indian sangeet celebration',
    filterCategory: 'music',
  },
  {
    key: 'entertainment',
    label: 'Entertainment',
    subtitle: 'Folk troupes & performers',
    image: '/images/vendors/entertainment.webp',
    imageAlt: 'Traditional Indian folk dancers performing beneath floral canopies',
    filterCategory: 'entertainment',
  },
  {
    key: 'invitation',
    label: 'Invitation Designers',
    subtitle: 'Foil suites & heirloom cards',
    image: '/images/vendors/invitation.webp',
    imageAlt: 'Gold-foil embossed Indian wedding invitation suite with wax seal and jasmine',
    filterCategory: 'invitation',
  },
  {
    key: 'priest',
    label: 'Pandits & Priests',
    subtitle: 'Sacred rituals & muhurats',
    image: '/images/occasions/puja.webp',
    imageAlt: 'Indian priest performing a traditional aarti lamp ceremony with garlands',
    filterCategory: 'priest',
  },
  {
    key: 'tent',
    label: 'Tent & Furniture',
    subtitle: 'Shamianas & lounge seating',
    image: '/images/vendors/tent.webp',
    imageAlt: 'Royal draped Indian wedding shamiana tent illuminated by chandeliers',
    filterCategory: 'tent',
  },
  {
    key: 'light',
    label: 'Lighting',
    subtitle: 'Lanterns & fairy canopies',
    image: '/images/vendors/lighting-editorial.webp',
    imageAlt: 'Warm golden fairy lights and brass lanterns illuminating an Indian wedding garden',
    filterCategory: 'light',
  },
  {
    key: 'transport',
    label: 'Travel & Transport',
    subtitle: 'Vintage cars & guest fleet',
    image: '/images/vendors/transport.webp',
    imageAlt: 'Vintage wedding car garlanded with fresh marigolds outside a Rajasthani archway',
    filterCategory: 'transport',
  },
  {
    key: 'choreographer',
    label: 'Choreographers',
    subtitle: 'Sangeet & family routines',
    image: '/images/vendors/choreographer.webp',
    imageAlt: 'Indian family rehearsing a sangeet dance routine with a choreographer',
    filterCategory: 'choreographer',
  },
  {
    key: 'cake',
    label: 'Cakes & Desserts',
    subtitle: 'Tiered cakes & royal mithai',
    image: '/images/vendors/cake.webp',
    imageAlt: 'Tiered ivory and gold paisley Indian wedding cake adorned with marigolds and roses',
    filterCategory: 'cake',
  },
];

export const VENDOR_STATUS = {
  PENDING:   'pending',
  VERIFIED:  'verified',
  SUSPENDED: 'suspended',
  REJECTED:  'rejected',
} as const;

export type VendorStatus = typeof VENDOR_STATUS[keyof typeof VENDOR_STATUS];

export const BOOKING_STATUS = {
  ENQUIRY:   'enquiry',
  QUOTED:    'quoted',
  CONFIRMED: 'confirmed',
  ADVANCE_PAID: 'advance_paid',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DISPUTED:  'disputed',
} as const;

export type BookingStatus = typeof BOOKING_STATUS[keyof typeof BOOKING_STATUS];
