'use client';

import { useState, useEffect } from 'react';
import { HistoryItem } from '@/types';
import { getHistory, removeHistory, clearHistory } from '@/lib/storage';
import { styleLabels, styleColors } from '@/lib/promptBuilder';
import { eventTypes } from '@/data/eventTypes';
import { Clock, Trash2, Copy, Check, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

export default function HistoricoPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleDelete = (id: string) => {
    removeHistory(id);
    setHistory(getHistory());
  };

  const handleClear = () => {
    clearHistory();
    setHistory([]);
    setShowClearConfirm(false);
  };

  const copyPrompt = async (prompt: string, id: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(id);
    setTimeout(() => setCopiedPrompt(null), 2000);
  };

  const getEventLabel = (eventType: string) => {
    return eventTypes.find((e) => e.id === eventType)?.label || eventType;
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">Histórico</h1>
          </div>
          <p className="text-sm text-muted">
            Suas gerações anteriores. Reutilize prompts a qualquer momento.
          </p>
        </div>
        {history.length > 0 && (
          <div>
            {showClearConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-400">Limpar tudo?</span>
                <button
                  onClick={handleClear}
                  className="px-3 py-1.5 rounded bg-red-500 text-white text-xs font-medium"
                >
                  Confirmar
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-3 py-1.5 rounded bg-card border border-border text-muted text-xs"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-sm text-muted hover:text-red-400 hover:border-red-400/50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Limpar Histórico
              </button>
            )}
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-12 h-12 text-muted/30 mx-auto mb-4" />
          <p className="text-muted text-sm">Nenhuma geração no histórico.</p>
          <p className="text-muted/50 text-xs mt-1">
            Gere uma arte para começar a registrar o histórico.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-card overflow-hidden"
              >
                {/* Header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-card-hover transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="font-medium text-sm text-foreground">
                        {getEventLabel(item.input.eventType)}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted">{item.input.format.toUpperCase()}</span>
                        <span className="text-xs text-muted">|</span>
                        <span className="text-xs text-muted">{item.input.date} {item.input.time}</span>
                        <span className="text-xs text-muted">|</span>
                        <div className="flex gap-1">
                          {item.prompts.map((p) => (
                            <span
                              key={p.style}
                              className="w-2 h-2 rounded-full"
                              style={{ background: styleColors[p.style] }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted">{formatDate(item.createdAt)}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-muted" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted" />
                    )}
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t border-border p-4 space-y-3">
                    {item.input.theme && (
                      <p className="text-xs text-muted">
                        Tema: <span className="text-foreground">{item.input.theme}</span>
                      </p>
                    )}
                    {item.prompts.map((prompt, i) => {
                      const promptKey = `${item.id}-${i}`;
                      return (
                        <div
                          key={i}
                          className="rounded-lg bg-background border border-border p-3"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ background: styleColors[prompt.style] }}
                              />
                              <span
                                className="text-xs font-medium"
                                style={{ color: styleColors[prompt.style] }}
                              >
                                {styleLabels[prompt.style]}
                              </span>
                            </div>
                            <button
                              onClick={() => copyPrompt(prompt.prompt, promptKey)}
                              className="flex items-center gap-1 text-xs text-muted hover:text-accent transition-colors"
                            >
                              {copiedPrompt === promptKey ? (
                                <>
                                  <Check className="w-3 h-3 text-green-400" />
                                  Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  Copiar
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-foreground/70 leading-relaxed line-clamp-3">
                            {prompt.prompt}
                          </p>
                        </div>
                      );
                    })}
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-muted hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
