import React, { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  BookmarkCheck,
  BookmarkPlus,
  Globe,
  Loader2,
  Paperclip,
  Send,
  X,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { callChatApi, readFileAsAttachment } from '../services/aiClient';
import { ChatAttachment, ChatMessage } from '../types/blast';
import { TransparencyPanel } from './TransparencyPanel';

export function ChatView() {
  const { language, t, saveDecision, openedDecision, setOpenedDecision } = useWorkspace();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [useWebSearch, setUseWebSearch] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (openedDecision && openedDecision.kind === 'chat') {
      const savedMsgs = openedDecision.data?.messages;
      if (Array.isArray(savedMsgs)) {
        setMessages(savedMsgs as ChatMessage[]);
      }
      setOpenedDecision(null);
    }
  }, [openedDecision, setOpenedDecision]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    try {
      const encoded = await Promise.all(files.slice(0, 3).map(readFileAsAttachment));
      setAttachments((prev) => [...prev, ...encoded].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read attachment.');
    } finally {
      e.target.value = '';
    }
  }

  async function submitMessage(textOverride?: string) {
    const queryText = (textOverride ?? input).trim();
    if (!queryText && attachments.length === 0) return;
    setError(null);
    setSavedNotice(false);

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: queryText || 'Please analyze the attached file(s).',
      attachmentNames: attachments.map((a) => a.name),
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    const currentAttachments = [...attachments];
    setAttachments([]);
    setLoading(true);

    try {
      const res = await callChatApi({
        message: userMsg.content,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
        attachments: currentAttachments,
        language,
        useWebSearch,
      });

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        transparency: res.transparency,
        createdAt: new Date().toISOString(),
      };
      setMessages([...nextHistory, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveConversation() {
    if (messages.length === 0) return;
    const firstUser = messages.find((m) => m.role === 'user')?.content || 'BLAST Decision Chat';
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant')?.content || '';
    await saveDecision({
      kind: 'chat',
      title: firstUser.slice(0, 120),
      summary: lastAssistant.slice(0, 300),
      data: { messages },
    });
    setSavedNotice(true);
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.chat.title}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.chat.subtitle}</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => void handleSaveConversation()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-800 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {savedNotice ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>{t.header.saved}</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>{t.header.saveToWorkspace}</span>
              </>
            )}
          </button>
        )}
      </div>

      {messages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-base font-semibold text-slate-900">{t.chat.emptyTitle}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.chat.emptyDescription}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {t.chat.starterPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => void submitMessage(prompt)}
                className="text-start p-4 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 transition-colors text-xs text-slate-700 leading-relaxed"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5" data-testid="chat-messages">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-xl border p-5 space-y-4 ${
                msg.role === 'user'
                  ? 'bg-slate-100/70 border-slate-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                <span className="font-semibold text-slate-800">
                  {msg.role === 'user' ? 'You' : t.brandName}
                </span>
                {msg.attachmentNames && msg.attachmentNames.length > 0 && (
                  <span className="truncate">{msg.attachmentNames.join(' · ')}</span>
                )}
              </div>

              <div className="prose prose-slate prose-sm max-w-none text-slate-800 leading-relaxed">
                <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
              </div>

              {msg.transparency && <TransparencyPanel transparency={msg.transparency} compact />}
            </article>
          ))}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-2.5 text-sm text-slate-600 bg-white border border-slate-200 rounded-xl px-5 py-4">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
          <span>{t.chat.thinking}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4"
        >
          <span>
            {t.common.errorPrefix} {error}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const lastUser = [...messages].reverse().find((m) => m.role === 'user');
                if (lastUser) {
                  void submitMessage(lastUser.content);
                }
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-rose-200 text-rose-800 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap shrink-0"
            >
              {t.common.retry}
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitMessage();
        }}
        className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
      >
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1">
            {attachments.map((att, idx) => (
              <div
                key={`${att.name}_${idx}`}
                className="inline-flex items-center gap-2 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-md text-xs text-slate-700"
              >
                <span className="max-w-[180px] truncate">{att.name}</span>
                <button
                  type="button"
                  aria-label={`${t.common.remove} ${att.name}`}
                  onClick={() =>
                    setAttachments((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-slate-500 hover:text-slate-900"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        <label htmlFor="chat-prompt-input" className="sr-only">
          {t.chat.title}
        </label>
        <textarea
          id="chat-prompt-input"
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chat.placeholder}
          className="w-full resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,application/pdf,text/plain,text/csv,text/markdown"
              onChange={(e) => void handleFileSelect(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.chat.attachFile}</span>
            </button>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useWebSearch}
                onChange={(e) => setUseWebSearch(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <Globe className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>{t.chat.useWebSearch}</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || (!input.trim() && attachments.length === 0)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.chat.send}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
