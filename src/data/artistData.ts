export type VideoCategory = 'all' | 'sufi' | 'wedding' | 'campus' | 'unplugged';

export interface PerformanceVideo {
  id: string;
  code: string;
  category: Exclude<VideoCategory, 'all'>;
  categoryLabel: string;
  title: string;
  venue: string;
  caption: string;
  duration: string;
  ensemble: string;
  occasionId: string;
  bandId: string;
  videoUrl: string;
  poster: string;
}

export type GalleryCategory = 'all' | 'stage' | 'wedding' | 'mehfil' | 'backstage';

export interface GalleryPhoto {
  id: string;
  code: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  title: string;
  venue: string;
  caption: string;
  image: string;
  layoutSpan: 'wide' | 'tall' | 'standard';
  showTitle?: boolean;
}

export interface ShowFormat {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  ensemble: string;
  venues: string;
  image: string;
  accentNote: string;
}

export interface TrackItem {
  id: string;
  number: string;
  title: string;
  mood: string;
  scale: string;
  tempo: string;
  frequencies: number[]; // Harmonic chord frequencies for live Web Audio preview
  durationLabel: string;
}

export interface PrayagrajLandmark {
  area: string;
  tag: string;
  vibe: string;
  coordinates: string;
}

export const ARTIST_PROFILE = {
  stageName: 'Singer Gurmeet',
  fullName: 'Gurmeet Singh Jaggi',
  phoneRaw: '9305981723',
  phoneDisplay: '+91 93059 81723',
  whatsappBase: 'https://wa.me/919305981723',
  city: 'Prayagraj',
  state: 'Uttar Pradesh',
  coordinates: '25.4358° N · 81.8463° E',
  tagline: 'Where the Sangam twilight meets raw live resonance.',
};

export const VIDEO_CATEGORIES: { id: VideoCategory; label: string }[] = [
  { id: 'all', label: 'All Reels' },
  { id: 'sufi', label: 'Sufi & Mehfil' },
  { id: 'wedding', label: 'Wedding & Sangeet' },
  { id: 'campus', label: 'Campus & Arena' },
  { id: 'unplugged', label: 'Unplugged' },
];

export const DEFAULT_HERO_IMAGE =
  'https://static.wixstatic.com/media/df56a9_38f2aa4a869947e497c8cff0d39a19f6~mv2.jpeg';

export const VIDEO_GALLERY: PerformanceVideo[] = [];

export const GALLERY_CATEGORIES: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Frames' },
  { id: 'stage', label: 'Live Stage' },
  { id: 'wedding', label: 'Wedding Nights' },
  { id: 'mehfil', label: 'Mehfil & Acoustic' },
  { id: 'backstage', label: 'Backstage' },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'img-1797602198008-11',
    code: 'FRAME // 18',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: '081c7e51 dc21 4c63 bda2 2f5f848df0fd',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_00689b20a26543e1aca9bc6b5c187579~mv2.jpg',
    layoutSpan: 'wide',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-10',
    code: 'FRAME // 17',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: '3a8879e8 4c16 4e7e 811e b4aca89145b5',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_14a0a78554964653a9693c0cd0ed7e48~mv2.jpg',
    layoutSpan: 'tall',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-9',
    code: 'FRAME // 16',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: '4a4f3a6a e847 4d90 87ef bdb62c9c6390',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_c5dc50345e6d44c3b0f761d8f4764a74~mv2.jpg',
    layoutSpan: 'standard',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-8',
    code: 'FRAME // 15',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: '621147a1 1bef 404a 83f0 cbc002c5345b',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_052e93ca98394d5a8586de62e1601de1~mv2.jpg',
    layoutSpan: 'wide',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-7',
    code: 'FRAME // 14',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: '9ad820c8 0ac2 4b6a af92 a3dc52932e52 1',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_0ff82a3b0f524a6b8d4622cbace41ced~mv2.jpg',
    layoutSpan: 'wide',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-5',
    code: 'FRAME // 12',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: 'c2d0df2f 49cd 4ebc a4b8 6690b80a5940',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_151cb5ead4324c31b67f490aa194ce6f~mv2.jpg',
    layoutSpan: 'tall',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-4',
    code: 'FRAME // 11',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: 'e83f38af fcd1 47fa 8b6e 0ebb13a6f05c',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_7f431a684a5045e4b8841014ef9f2879~mv2.jpg',
    layoutSpan: 'standard',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-3',
    code: 'FRAME // 10',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: 'ea48ec6e c5d3 4ed6 8b95 d3ee9bcf7040',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_75328d0d3bd549b78404ed9e0b976040~mv2.jpg',
    layoutSpan: 'wide',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-2',
    code: 'FRAME // 09',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: 'IMG 3229',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_6fb2d03403724ef4a8ad1de070c2185e~mv2.jpeg',
    layoutSpan: 'wide',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-1',
    code: 'FRAME // 08',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: 'IMG 3231',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_766fc2b099504464a01acf94aaaba3ae~mv2.jpeg',
    layoutSpan: 'tall',
    showTitle: false,
  },
  {
    id: 'img-1797602198008-0',
    code: 'FRAME // 07',
    category: 'stage',
    categoryLabel: 'Live Stage',
    title: 'IMG 3257 1',
    venue: 'Prayagraj, Uttar Pradesh',
    caption: 'Live performance photography from Singer Gurmeet.',
    image: 'https://static.wixstatic.com/media/df56a9_088acd559d1b4530afafd109c75d0da3~mv2.jpeg',
    layoutSpan: 'standard',
    showTitle: false,
  },
];

export const SHOW_FORMATS: ShowFormat[] = [
  {
    id: 'sufi-mehfil',
    code: 'FMT // 01',
    title: 'Sufi & Ghazal Mehfil',
    subtitle: 'Intimate, soul-drenched acoustic storytelling',
    description:
      'Built for courtyard gatherings, heritage bungalows in Civil Lines, and candlelit family evenings. Layered vocals, acoustic strings, and slow-burn qawwali crescendos.',
    duration: '120 – 150 Mins',
    ensemble: 'Acoustic Trio / Sufi Quartet',
    venues: 'Private Lawns, Heritage Courtyards, Terrace Soirées',
    image: 'https://static.wixstatic.com/media/df56a9_c316a23368114a7fb90f5d5ac32e864d~mv2.jpg',
    accentNote: 'Raag Yaman · Acoustic Unplugged',
  },
  {
    id: 'grand-sangeet',
    code: 'FMT // 02',
    title: 'Royal Wedding & Sangeet',
    subtitle: 'High-voltage Bollywood, Punjabi & Anthems',
    description:
      'Commanding live stage energy crafted for Prayagraj’s grandest wedding lawns. Seamless transitions from romantic bridal entries to full-floor Punjabi and Bollywood medleys.',
    duration: '150 – 180 Mins',
    ensemble: '5 to 7-Piece Concert Live Band',
    venues: 'Grand Banquets, Naini & Jhalwa Lawns, Cantonment Clubs',
    image: 'https://static.wixstatic.com/media/df56a9_4f0213712e70487f85f7c0d6c9d6e5e6~mv2.jpg',
    accentNote: 'Full Arena Sound · Live Percussion',
  },
  {
    id: 'campus-gala',
    code: 'FMT // 03',
    title: 'Concert & Campus Headliner',
    subtitle: 'Open-air arena presence & crowd choruses',
    description:
      'Designed for university fests, corporate galas, and cultural nights across Prayagraj. Precision vocal dynamics, call-and-response hooks, and festival-grade production.',
    duration: '90 – 120 Mins',
    ensemble: 'Full Touring Ensemble + Live Keys/Bass',
    venues: 'University Auditoriums, Sangam Grounds, Corporate Galas',
    image: 'https://static.wixstatic.com/media/df56a9_45383da73f554c94acfad7939f82ffbe~mv2.jpg',
    accentNote: 'Festival Rig · Crowd Choreography',
  },
  {
    id: 'unplugged-private',
    code: 'FMT // 04',
    title: 'Midnight Unplugged Session',
    subtitle: 'Minimalist voice, guitar & raw emotion',
    description:
      'Strip everything back to breath, timber, and melody. Ideal for milestone anniversaries, house concerts, and curated VIP dinner lounges.',
    duration: '90 Mins',
    ensemble: 'Solo Vocal + Lead Acoustic Guitar',
    venues: 'George Town Residences, Boutique Lounges, Rooftops',
    image: 'https://static.wixstatic.com/media/df56a9_c316a23368114a7fb90f5d5ac32e864d~mv2.jpg',
    accentNote: 'Near-Field Warmth · Zero Backing Tracks',
  },
];

export const SIGNATURE_SETLIST: TrackItem[] = [
  {
    id: 'track-01',
    number: '01',
    title: 'Kun Faya Kun — Live Sufi Prelude',
    mood: 'Meditative · Spiritual Crescendo',
    scale: 'F# Minor',
    tempo: '76 BPM',
    frequencies: [185.0, 277.18, 369.99, 440.0, 554.37],
    durationLabel: '06:40',
  },
  {
    id: 'track-02',
    number: '02',
    title: 'Channa Mereya × Acoustic Medley',
    mood: 'Heartbreak · Velvet Ballad',
    scale: 'C Major',
    tempo: '82 BPM',
    frequencies: [130.81, 196.0, 261.63, 329.63, 493.88],
    durationLabel: '05:15',
  },
  {
    id: 'track-03',
    number: '03',
    title: 'Teri Deewani — Sangam Dusk Edit',
    mood: 'Ecstatic · Folk-Rock Drive',
    scale: 'A Minor',
    tempo: '98 BPM',
    frequencies: [220.0, 261.63, 329.63, 440.0, 523.25],
    durationLabel: '05:48',
  },
  {
    id: 'track-04',
    number: '04',
    title: 'Kesariya × Punjabi Folk Fusion',
    mood: 'Euphoric · Sangeet Peak',
    scale: 'D Major',
    tempo: '112 BPM',
    frequencies: [146.83, 220.0, 293.66, 369.99, 587.33],
    durationLabel: '04:52',
  },
  {
    id: 'track-05',
    number: '05',
    title: 'Afreen Afreen — Mehfil Encore',
    mood: 'Timeless · Ghazal Swing',
    scale: 'G Minor',
    tempo: '88 BPM',
    frequencies: [196.0, 233.08, 293.66, 392.0, 466.16],
    durationLabel: '07:10',
  },
];

export const PRAYAGRAJ_ZONES: PrayagrajLandmark[] = [
  {
    area: 'Civil Lines',
    tag: 'Heritage Lawns & Galas',
    vibe: 'Grand colonial-era hotel lawns & corporate evenings',
    coordinates: '25.4519° N, 81.8358° E',
  },
  {
    area: 'Sangam & Daraganj',
    tag: 'Twilight Cultural Stages',
    vibe: 'Open-air riverfront acoustics & spiritual concerts',
    coordinates: '25.4292° N, 81.8834° E',
  },
  {
    area: 'George Town & Tagore Town',
    tag: 'Intimate Mehfils',
    vibe: 'Private courtyard soirées & family celebrations',
    coordinates: '25.4565° N, 81.8520° E',
  },
  {
    area: 'Naini & Jhalwa',
    tag: 'Royal Wedding Resorts',
    vibe: 'Large-scale sangeet nights & 600+ guest arenas',
    coordinates: '25.3941° N, 81.8682° E',
  },
  {
    area: 'Cantonment & University Belt',
    tag: 'Campus & Club Headliners',
    vibe: 'High-energy youth festivals & officers’ club nights',
    coordinates: '25.4612° N, 81.8195° E',
  },
];

export const BOOKING_OCCASIONS = [
  { id: 'wedding', label: 'Wedding / Sangeet', code: 'WED', tag: 'High-Energy & Romantic' },
  { id: 'sufi', label: 'Sufi & Ghazal Mehfil', code: 'SUF', tag: 'Soulful & Intimate' },
  { id: 'corporate', label: 'Corporate / Gala Night', code: 'CRP', tag: 'Refined & Dynamic' },
  { id: 'campus', label: 'College / Cultural Fest', code: 'FST', tag: 'Arena Headliner' },
  { id: 'private', label: 'Private House Concert', code: 'PVT', tag: 'Unplugged Lounge' },
];

export const SHOW_TYPES = [
  {
    id: 'live-band',
    code: 'LIVE',
    label: 'Live Band',
    subtitle: 'Full live musicians performing on stage with Singer Gurmeet',
    vibe: 'Keys, Guitar, Bass & Live Percussion — organic concert energy for weddings, mehfils & galas.',
  },
  {
    id: 'karaoke',
    code: 'TRK',
    label: 'With Karaoke',
    subtitle: 'Studio-mastered orchestral tracks + Gurmeet live on vocals',
    vibe: 'Crisp vocal-forward setup with compact sound footprint—ideal for intimate lounges, house shows & quick turnarounds.',
  },
];

export const OPTIONAL_INSTRUMENTS = [
  'Violin',
  'Saxophone',
  'Flute',
  'Dholak',
  'Tabla',
  'Acoustic Guitar',
  'Harmonium',
];

export interface VenueSuggestion {
  name: string;
  address: string;
  lat?: string;
  lon?: string;
}

export const PRAYAGRAJ_POPULAR_VENUES: VenueSuggestion[] = [
  {
    name: 'Hotel Kanha Shyam',
    address: 'Civil Lines, Prayagraj, Uttar Pradesh',
  },
  {
    name: 'Hotel Milan Palace',
    address: 'MG Marg, Civil Lines, Prayagraj, Uttar Pradesh',
  },
  {
    name: 'The Legend Hotel',
    address: 'Thornhill Road, Civil Lines, Prayagraj, Uttar Pradesh',
  },
  {
    name: 'Triveni Sangam Grounds',
    address: 'Daraganj / Sangam Area, Prayagraj, Uttar Pradesh',
  },
  {
    name: 'K.P. Community Hall',
    address: 'George Town, Prayagraj, Uttar Pradesh',
  },
  {
    name: 'Naini Banquet & Wedding Lawns',
    address: 'Naini Industrial / Mirzapur Road, Prayagraj, Uttar Pradesh',
  },
];
