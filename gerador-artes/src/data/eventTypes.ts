import { EventTypeInfo } from '@/types';

export const eventTypes: EventTypeInfo[] = [
  {
    id: 'culto-domingo',
    label: 'Culto de Domingo',
    icon: 'Sun',
    description: 'Culto principal de domingo',
  },
  {
    id: 'culto-quarta',
    label: 'Culto de Quarta',
    icon: 'Flame',
    description: 'Culto de quarta-feira',
  },
  {
    id: 'culto-sabado',
    label: 'Culto de Sábado',
    icon: 'Moon',
    description: 'Culto de sábado à noite',
  },
  {
    id: 'culto-sexta',
    label: 'Culto de Sexta',
    icon: 'HandHeart',
    description: 'Culto de oração na sexta',
  },
  {
    id: 'santa-ceia',
    label: 'Santa Ceia',
    icon: 'Wine',
    description: 'Ceia do Senhor',
  },
  {
    id: 'louvorzao',
    label: 'Louvorzão',
    icon: 'Music',
    description: 'Noite de louvor e adoração',
  },
  {
    id: 'vigilia',
    label: 'Vigília',
    icon: 'Star',
    description: 'Vigília de oração',
  },
  {
    id: 'conferencia',
    label: 'Conferência',
    icon: 'Mic',
    description: 'Conferência ou congresso',
  },
  {
    id: 'pascoa',
    label: 'Páscoa',
    icon: 'Cross',
    description: 'Celebração da Páscoa',
  },
  {
    id: 'evento-especial',
    label: 'Evento Especial',
    icon: 'Sparkles',
    description: 'Eventos especiais diversos',
  },
];
