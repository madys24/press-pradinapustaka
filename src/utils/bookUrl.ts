import { BookProject } from '../types';

export function slugifyBookTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getBookSlug(book: Pick<BookProject, 'id' | 'title' | 'slug'>): string {
  const customSlug = book.slug?.trim();
  if (customSlug) {
    return customSlug
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
  }
  const titleSlug = slugifyBookTitle(book.title || '');
  return titleSlug || book.id.toLowerCase();
}

export function getBookProductPath(book: Pick<BookProject, 'id' | 'title' | 'slug'>): string {
  return `/product/${encodeURIComponent(getBookSlug(book))}`;
}

export function getBookPublicUrl(
  book: Pick<BookProject, 'id' | 'title' | 'slug'>,
  origin?: string
): string {
  const baseOrigin =
    origin ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://www.pradinapustaka.com');
  return `${baseOrigin}${getBookProductPath(book)}`;
}

export function findBookBySlugOrId(
  books: BookProject[],
  slugOrId: string | null | undefined
): BookProject | null {
  if (!slugOrId) return null;
  const normalized = slugOrId.trim().replace(/\/+$/, '').toLowerCase();
  if (!normalized) return null;

  return (
    books.find((b) => b.slug?.trim().toLowerCase() === normalized) ||
    books.find((b) => slugifyBookTitle(b.title) === normalized) ||
    books.find((b) => b.id.toLowerCase() === normalized) ||
    null
  );
}

export function getBookSlugOrIdFromLocation(): string | null {
  if (typeof window === 'undefined') return null;

  const productMatch = window.location.pathname.match(/^\/product\/([^/?#]+)/i);
  if (productMatch && productMatch[1]) {
    try {
      return decodeURIComponent(productMatch[1]);
    } catch {
      return productMatch[1];
    }
  }

  const legacyBukuMatch = window.location.pathname.match(/^\/buku\/([^/?#]+)/i);
  if (legacyBukuMatch && legacyBukuMatch[1]) {
    try {
      return decodeURIComponent(legacyBukuMatch[1]);
    } catch {
      return legacyBukuMatch[1];
    }
  }

  const params = new URLSearchParams(window.location.search);
  const queryKey = params.get('product') || params.get('buku');
  return queryKey ? queryKey.trim() : null;
}
