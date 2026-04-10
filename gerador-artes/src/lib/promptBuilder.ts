import { GenerationInput, GeneratedPrompt, Style } from '@/types';
import { prompts, formatToCanvaType } from '@/data/prompts';

export function buildPrompts(input: GenerationInput): GeneratedPrompt[] {
  const basePrompts = prompts[input.eventType];
  if (!basePrompts) return [];

  const stylesToGenerate: Style[] =
    input.styles.length > 0 ? input.styles : ['dramatico', 'elegante', 'moderno'];

  return stylesToGenerate.map((style) => {
    let prompt = basePrompts[style];

    prompt = prompt.replace(/\[NOME DA IGREJA\]/g, input.churchName);
    prompt = prompt.replace(/\[ENDEREÇO\]/g, input.address);
    prompt = prompt.replace(/\[DATA\]/g, input.date);
    prompt = prompt.replace(/\[HORÁRIO\]/g, input.time);

    if (input.theme) {
      prompt += ` Main theme title: "${input.theme}".`;
    }
    if (input.verse) {
      prompt += ` Include Bible verse: "${input.verse}".`;
    }
    if (input.speaker) {
      prompt += ` Featured speaker: ${input.speaker}.`;
    }
    if (input.ribbonText) {
      prompt += ` Add diagonal ribbon banners at top with repeated text: "${input.ribbonText}".`;
    }

    return {
      style,
      prompt,
      canvaDesignType: formatToCanvaType[input.format] || 'your_story',
    };
  });
}

export const styleLabels: Record<Style, string> = {
  dramatico: 'Dramático',
  elegante: 'Elegante',
  moderno: 'Moderno',
};

export const styleColors: Record<Style, string> = {
  dramatico: '#ff6b35',
  elegante: '#d4a853',
  moderno: '#4ecdc4',
};

export const styleDescriptions: Record<Style, string> = {
  dramatico: 'Impactante, fogo, luz divina, contraste intenso',
  elegante: 'Refinado, dourado, ornamental, clássico',
  moderno: 'Contemporâneo, minimalista, neon, geométrico',
};
