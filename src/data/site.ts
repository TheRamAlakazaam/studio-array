import { mediaLibrary, placeholderImages, type MediaKey } from './media';

export const instagramUrl = 'https://www.instagram.com/wearearraystudio/';
export const emailAddress = 'hello@studio-array.com';
export const emailUrl = `mailto:${emailAddress}?subject=Array%20Studio%20project%20inquiry`;

export { placeholderImages } from './media';

type EditableMedia = MediaKey | `/${string}` | `http://${string}` | `https://${string}`;

const isMediaKey = (value: string): value is MediaKey => value in mediaLibrary;
const isPublicOrRemoteMedia = (value: string) =>
  value.startsWith('/') || value.startsWith('http://') || value.startsWith('https://');

const getPlaceholderImage = (index: number) => {
  const normalizedIndex = ((Math.trunc(index) % placeholderImages.length) + placeholderImages.length) % placeholderImages.length;
  return placeholderImages[normalizedIndex] ?? placeholderImages[0];
};

const getEditableMedia = (media: unknown, fallbackIndex: number) => {
  if (typeof media === 'string') {
    const value = media.trim();

    if (isMediaKey(value)) {
      return mediaLibrary[value];
    }

    if (isPublicOrRemoteMedia(value)) {
      return value;
    }
  }

  return getPlaceholderImage(fallbackIndex);
};

const getPlaceholderGallery = (startIndex: number) => [
  getPlaceholderImage(startIndex),
  getPlaceholderImage(startIndex + 1),
  getPlaceholderImage(startIndex + 2),
];

const getEditableGallery = (gallery: unknown, fallbackStartIndex: number) => {
  if (Array.isArray(gallery) && gallery.length > 0) {
    return gallery.map((media, index) => getEditableMedia(media, fallbackStartIndex + index));
  }

  return getPlaceholderGallery(fallbackStartIndex);
};

export const homepageVideo = {
  src: '/images/home-hero.mp4',
  type: 'video/mp4',
  poster: getPlaceholderImage(0),
} as const;

export const socialLinks = [
  { label: 'Instagram', href: instagramUrl },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/wearearraystudio/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@wearearraystudio' },
];

export const footerUtilityLinks = [
  { label: 'Privacy', href: '/privacy/' },
];

export const navItems = [
  { label: 'Work', href: '/work/' },
  { label: 'About', href: '/about/' },
  { label: 'News', href: '/news/' },
  {
    label: 'Public Art',
    href: '/public-art/open-calls/',
    children: [{ label: 'Open Calls', href: '/public-art/open-calls/' }],
  },
  { label: 'Services', href: '/services/' },
  { label: 'Contact', href: '/contact/' },
];

export const focusTags = [
  'Brand Foundations',
  'Visual Systems',
  'Social Presence',
  'Marketing and Comms',
  'Campaign Worlds',
  'Illustration and Assets',
];

export const services = [
  {
    title: 'Brand Foundations',
    description:
      'The point of view, voice, audience, and offer behind the brand, cleaned up so the next move feels obvious.',
  },
  {
    title: 'Visual Identity',
    description:
      'A recognizable look and design logic that can stretch across your website, social posts, printed pieces, and public moments.',
  },
  {
    title: 'Social Presence',
    description:
      'Post ideas, series, captions, and video direction for feeds that need rhythm, clarity, and a little more life.',
  },
  {
    title: 'Marketing and Comms',
    description:
      'The words and planning around offers, programs, announcements, and launches so people know what is happening and why it matters.',
  },
  {
    title: 'Design and Illustration',
    description:
      'Graphic pieces, drawn details, layouts, and supporting visuals that make the brand feel more specific.',
  },
  {
    title: 'Campaign Builds',
    description:
      'A campaign idea with the right pieces around it, whether the moment is a launch, event, product, program, or pop-up.',
  },
];

export const methodology = [
  {
    title: 'Listen First',
    description:
      'We sort through what is already there, ask the useful questions, and find the thing people need to understand first.',
  },
  {
    title: 'Make the Map',
    description:
      'We pick the priorities, channels, timing, and creative pieces before the work starts piling up.',
  },
  {
    title: 'Build the Look',
    description:
      'We create the language, visuals, layouts, and content direction, then tighten it until it feels easy to use.',
  },
  {
    title: 'Send It Out',
    description:
      'We prep the pieces, organize the handoff, and stay close enough to help the work land cleanly.',
  },
];

type WorkContent = {
  order: number;
  slug: string;
  client: string;
  title: string;
  category: string;
  sector: string;
  region: string;
  capability: string;
  year: string;
  image?: EditableMedia;
  gallery?: EditableMedia[];
  imageIndex?: number;
  galleryStart?: number;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  quote?: string;
};

type NewsContent = {
  order: number;
  slug: string;
  category: string;
  title: string;
  dek: string;
  date: string;
  image?: EditableMedia;
  imageIndex?: number;
  body: string[];
};

type OpenCallContent = {
  order: number;
  slug: string;
  status: string;
  title: string;
  dek: string;
  deadline: string;
  eligibility: string;
  budget: string;
  image?: EditableMedia;
  imageIndex?: number;
  body: string[];
};

type JsonModule<T> = {
  default: T;
};

const getImageIndex = (index: unknown) => {
  const value = Number(index);
  return Number.isFinite(value) ? value : 0;
};

const workContent = Object.values(
  import.meta.glob<JsonModule<WorkContent>>('./work/*.json', { eager: true }),
)
  .map((module) => module.default)
  .sort((a, b) => a.order - b.order);

const newsContent = Object.values(
  import.meta.glob<JsonModule<NewsContent>>('./news/*.json', { eager: true }),
)
  .map((module) => module.default)
  .sort((a, b) => a.order - b.order);

const openCallsContent = Object.values(
  import.meta.glob<JsonModule<OpenCallContent>>('./open-calls/*.json', { eager: true }),
)
  .map((module) => module.default)
  .sort((a, b) => a.order - b.order);

export const workItems = workContent.map((item, index) => {
  const imageIndex = getImageIndex(item.imageIndex);
  const galleryStart = item.galleryStart ?? imageIndex + 1;

  return {
    ...item,
    number: String(index + 1).padStart(2, '0'),
    image: getEditableMedia(item.image, imageIndex),
    gallery: getEditableGallery(item.gallery, galleryStart),
  };
});

export const newsItems = newsContent.map((item) => ({
  ...item,
  body: item.body ?? [],
  image: getEditableMedia(item.image, getImageIndex(item.imageIndex)),
}));

export const openCallItems = openCallsContent.map((item) => ({
  ...item,
  body: item.body ?? [],
  image: getEditableMedia(item.image, getImageIndex(item.imageIndex)),
}));
