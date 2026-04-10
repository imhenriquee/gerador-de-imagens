export type EventType =
  | 'culto-domingo'
  | 'culto-quarta'
  | 'culto-sabado'
  | 'culto-sexta'
  | 'santa-ceia'
  | 'louvorzao'
  | 'vigilia'
  | 'conferencia'
  | 'pascoa'
  | 'evento-especial';

export type Style = 'dramatico' | 'elegante' | 'moderno';

export type Format = 'story' | 'feed' | 'poster';

export interface ChurchData {
  name: string;
  address: string;
  logoUrl?: string;
}

export interface GenerationInput {
  eventType: EventType;
  format: Format;
  styles: Style[];
  date: string;
  time: string;
  churchName: string;
  address: string;
  theme?: string;
  verse?: string;
  speaker?: string;
  ribbonText?: string;
}

export interface GeneratedPrompt {
  style: Style;
  prompt: string;
  canvaDesignType: string;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  input: GenerationInput;
  prompts: GeneratedPrompt[];
}

export interface GalleryImage {
  id: string;
  src: string;
  category: string;
  tags: string[];
  addedAt: string;
}

export interface PinterestReference {
  id: string;
  imageUrl: string;
  sourceUrl: string;
  title: string;
  savedAt?: string;
}

export interface EventTypeInfo {
  id: EventType;
  label: string;
  icon: string;
  description: string;
}
