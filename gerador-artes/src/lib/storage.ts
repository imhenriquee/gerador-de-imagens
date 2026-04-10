import { HistoryItem, GalleryImage, PinterestReference } from '@/types';

const HISTORY_KEY = 'genesis-art-history';
const GALLERY_KEY = 'genesis-art-gallery';
const REFS_KEY = 'genesis-art-refs';

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

// History
export function getHistory(): HistoryItem[] {
  return getItem<HistoryItem[]>(HISTORY_KEY, []);
}

export function addHistory(item: HistoryItem): void {
  const history = getHistory();
  history.unshift(item);
  if (history.length > 100) history.pop();
  setItem(HISTORY_KEY, history);
}

export function removeHistory(id: string): void {
  const history = getHistory().filter((h) => h.id !== id);
  setItem(HISTORY_KEY, history);
}

export function clearHistory(): void {
  setItem(HISTORY_KEY, []);
}

// Gallery
export function getGallery(): GalleryImage[] {
  return getItem<GalleryImage[]>(GALLERY_KEY, []);
}

export function addGalleryImage(image: GalleryImage): void {
  const gallery = getGallery();
  gallery.unshift(image);
  setItem(GALLERY_KEY, gallery);
}

export function removeGalleryImage(id: string): void {
  const gallery = getGallery().filter((g) => g.id !== id);
  setItem(GALLERY_KEY, gallery);
}

// Pinterest References
export function getSavedRefs(): PinterestReference[] {
  return getItem<PinterestReference[]>(REFS_KEY, []);
}

export function saveRef(ref: PinterestReference): void {
  const refs = getSavedRefs();
  if (refs.some((r) => r.id === ref.id)) return;
  refs.unshift(ref);
  setItem(REFS_KEY, refs);
}

export function removeRef(id: string): void {
  const refs = getSavedRefs().filter((r) => r.id !== id);
  setItem(REFS_KEY, refs);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
