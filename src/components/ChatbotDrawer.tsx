import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ChatContext } from '../types/chat';
import { sendChatMessage } from '../services/chatService';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Code2, 
  Copy, 
  Check, 
  RotateCcw, 
  ArrowRight, 
  Zap, 
  Terminal, 
  CheckCircle2,
  Trash2,
  Cpu
} from 'lucide-react';

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  context: ChatContext;
  onReplaceCodeInEditor: (newCode: string) => void;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_welcome',
    role: 'assistant',
    content: `Hello! I'm your **BugBuster AI Assistant**. I've automatically ingested your active code from the editor along with its **Big-O analysis metrics**.

How can I help you optimize your algorithm today?`,
    timestamp: 'Just now',
  },
];

const SUGGESTION_CHIPS = [
  'Why is my inner loop O(n²)?',
  'Refactor to O(n) using HashMap',
  'Analyze space & memory complexity',
  'Can we eliminate recursion?',
];

export const ChatbotDrawer: React.FC<ChatbotDrawerProps> = ({
  isOpen,
  onClose,
  context,
  onReplaceCodeInEditor,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [appliedCodeId, setAppliedCodeId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await sendChatMessage(text, messages, context);
      
      const assistantMessage: ChatMessage = {
        id: `msg_asst_${Date.now()}`,
        role: 'assistant',
        content: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        codeSnippet: response.codeSnippet,
        language: context.language,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopyCode = async (snippet: string, id: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedCodeId(id);
      setTimeout(() => setCopiedCodeId(null), 2000);
    } catch {
      // Fallback
    }
  };

  const handleApplyToEditor = (snippet: string, id: string) => {
    onReplaceCodeInEditor(snippet);
    setAppliedCodeId(id);
    setTimeout(() => setAppliedCodeId(null), 2500);
  };

  const handleClearChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      {/* Outside click area */}
      <div className="flex-1" onClick={onClose} />

      {/* Slide-Over Panel Container */}
      <div 
        className="relative w-full max-w-lg bg-[#13131F] border-l border-cyan-500/40 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 🟢 Drawer Header */}
        <div className="p-4 border-b border-white/10 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 via-purple-600/20 to-transparent border border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.4)]">
              <Bot className="w-5 h-5 text-cyan-400" />
              <div className="absolute -inset-0.5 rounded-lg bg-cyan-400/20 blur-[2px] -z-10" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  BugBuster AI Assistant
                </h3>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  GPT-4 / Gemini
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                Context-Aware Complexity & Refactoring Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleClearChat}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
              title="Clear Conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 🔵 Live Context Feed Ribbon */}
        <div className="px-4 py-2 border-b border-white/5 bg-slate-950/90 flex items-center justify-between text-[11px] font-mono text-slate-400 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-500">Active Context:</span>
            <span className="px-1.5 py-0.5 rounded bg-white/5 text-slate-200 border border-white/10 font-bold">
              {context.filename}
            </span>
            <span className="text-cyan-400 font-bold">
              Time: {context.timeComplexity}
            </span>
            <span className="text-purple-400 font-bold">
              Space: {context.spaceComplexity}
            </span>
          </div>
          <span className="text-emerald-400 font-semibold shrink-0 ml-2">
            Score: {context.efficiencyScore}%
          </span>
        </div>

        {/* 🟣 Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] font-mono text-slate-500">
                <span>{msg.role === 'user' ? 'You' : 'BugBuster AI'}</span>
                <span>·</span>
                <span>{msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[90%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-cyan-500/20 text-cyan-50 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.15)] rounded-br-none'
                    : 'bg-slate-900/90 text-slate-200 border border-white/10 shadow-lg rounded-bl-none'
                }`}
              >
                {/* Message prose with simple markdown formatting */}
                <div className="whitespace-pre-line space-y-2">
                  {msg.content}
                </div>

                {/* Code Snippet Card with Copy to Editor Action */}
                {msg.codeSnippet && (
                  <div className="mt-3 rounded-xl bg-slate-950 border border-cyan-500/40 overflow-hidden font-mono text-xs">
                    {/* Snippet Header */}
                    <div className="px-3 py-1.5 bg-cyan-950/40 border-b border-cyan-500/30 flex items-center justify-between text-[10px] text-cyan-300">
                      <span className="flex items-center gap-1.5 font-bold">
                        <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Refactored Solution</span>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyCode(msg.codeSnippet!, msg.id)}
                          className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedCodeId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedCodeId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Snippet Code block */}
                    <pre className="p-3 text-[11px] text-cyan-200/95 overflow-x-auto leading-relaxed scrollbar-thin max-h-48">
                      <code>{msg.codeSnippet}</code>
                    </pre>

                    {/* Action Footer: [Replace in Monaco Editor] */}
                    <div className="p-2 bg-slate-900/60 border-t border-white/5 flex items-center justify-end">
                      <button
                        onClick={() => handleApplyToEditor(msg.codeSnippet!, msg.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          appliedCodeId === msg.id
                            ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                            : 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-95'
                        }`}
                      >
                        {appliedCodeId === msg.id ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Replaced in Monaco Editor!</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-3.5 h-3.5" />
                            <span>Replace in Monaco Editor</span>
                            <ArrowRight className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] font-mono text-slate-500">
                <span>BugBuster AI</span>
                <span>·</span>
                <span>Thinking...</span>
              </div>
              <div className="rounded-2xl rounded-bl-none p-3.5 bg-slate-900/90 border border-white/10 flex items-center gap-2 text-cyan-300 text-xs font-mono">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Auditing algorithmic bounds and generating response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 🟡 Suggestion Chips (Pre-built quick prompts) */}
        <div className="px-4 py-2 border-t border-white/5 bg-slate-950/60 overflow-x-auto scrollbar-none flex items-center gap-2">
          {SUGGESTION_CHIPS.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(chip)}
              disabled={isTyping}
              className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-200 border border-white/10 hover:border-cyan-500/40 text-[11px] font-mono whitespace-nowrap transition-all cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* 🔴 Input Area */}
        <div className="p-3.5 border-t border-white/10 bg-slate-950">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about complexity, refactoring, or Big-O..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isTyping}
              className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500/60 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-40 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-1.5 text-center text-[10px] font-mono text-slate-500">
            Powered by Gemini AI · Automatically fed with Monaco Editor AST
          </div>
        </div>

      </div>
    </div>
  );
};
