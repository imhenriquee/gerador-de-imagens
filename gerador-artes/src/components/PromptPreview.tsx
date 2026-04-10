'use client';

import { useState } from 'react';
import { GeneratedPrompt } from '@/types';
import { GenerationInput } from '@/types';
import { styleLabels, styleColors } from '@/lib/promptBuilder';
import { Copy, Check, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  prompts: GeneratedPrompt[];
  input: GenerationInput;
}

export default function PromptPreview({ prompts, input }: Props) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [showPrompts, setShowPrompts] = useState(false);

  const copyToClipboard = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyCommand = async () => {
    const stylesText =
      input.styles.length > 0
        ? input.styles.map((s) => styleLabels[s]).join(', ')
        : 'todos';
    const formatMap: Record<string, string> = {
      story: 'Story',
      feed: 'Feed',
      poster: 'Poster',
    };
    const extras = [
      input.theme ? `tema: "${input.theme}"` : '',
      input.verse ? `versículo: "${input.verse}"` : '',
      input.speaker ? `preletor: ${input.speaker}` : '',
      input.ribbonText ? `faixa: "${input.ribbonText}"` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const command = `Gera no Canva: ${input.eventType}, ${formatMap[input.format]}, ${input.date} ${input.time}, estilos: ${stylesText}${extras ? `, ${extras}` : ''}`;

    await navigator.clipboard.writeText(command);
    setCopiedIndex(-99);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAllPrompts = async () => {
    const allText = prompts
      .map((p) => `--- ${styleLabels[p.style].toUpperCase()} ---\n${p.prompt}`)
      .join('\n\n');
    await navigator.clipboard.writeText(allText);
    setCopiedIndex(-1);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Main CTA - Copy Command for Claude */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-accent/20 to-accent/5 border border-accent/30">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-foreground mb-1">
              Pronto para gerar no Canva!
            </h3>
            <p className="text-xs text-muted mb-3">
              Copie o comando abaixo e cole no chat do Claude para gerar os designs automaticamente.
            </p>
            <button
              onClick={copyCommand}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-background font-bold text-sm transition-all"
            >
              {copiedIndex === -99 ? (
                <>
                  <Check className="w-4 h-4" />
                  Comando Copiado! Cole no Claude
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar Comando para o Claude
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Toggle Prompts */}
      <button
        onClick={() => setShowPrompts(!showPrompts)}
        className="flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
      >
        {showPrompts ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {showPrompts ? 'Ocultar' : 'Ver'} prompts detalhados ({prompts.length})
      </button>

      {showPrompts && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              onClick={copyAllPrompts}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border text-xs text-muted hover:text-accent hover:border-accent transition-colors"
            >
              {copiedIndex === -1 ? (
                <Check className="w-3.5 h-3.5 text-green-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              Copiar Todos
            </button>
          </div>

          {prompts.map((prompt, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-card overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: styleColors[prompt.style] }}
                  />
                  <span className="font-medium text-sm" style={{ color: styleColors[prompt.style] }}>
                    {styleLabels[prompt.style]}
                  </span>
                  <span className="text-xs text-muted bg-background px-2 py-0.5 rounded">
                    {prompt.canvaDesignType}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(prompt.prompt, index)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-muted hover:text-accent transition-colors"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
              <div className="p-4">
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                  {prompt.prompt}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
