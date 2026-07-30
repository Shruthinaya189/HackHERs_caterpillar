import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, RefreshCw, ChevronDown, Cpu, MessageSquare } from 'lucide-react';
import { aiService } from '../../services/aiService';

export default function AIChatWidget({ inline = false }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am **CAT-AI**, your Caterpillar AI Assistant.\n\nI can help you diagnose telemetry anomalies, recommend machinery for specific projects, explain geofence breaches, or optimize fleet idle hours.',
      suggestions: [
        'Which machines have Overheating Risk?',
        'Explain Unauthorized Move geofence alerts',
        'Best heavy equipment for high-rise demolition',
        'How to reduce High Idle fuel wastage',
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (userPrompt = input) => {
    if (!userPrompt.trim()) return;

    const userMessage = { role: 'user', content: userPrompt };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Send message to Module 2 AI Service
      const historyForApi = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await aiService.askAIAssistant(userPrompt, historyForApi);

      const botMessage = {
        role: 'assistant',
        content: response.response,
        model_used: response.model_used,
        suggestions: response.quick_suggestions || [],
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      console.error('Chat AI error:', err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered a temporary connection issue. Please retry.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`glass-panel border border-slate-800 rounded-2xl flex flex-col ${
        inline ? 'h-[650px] w-full' : 'h-[550px] w-full max-w-md shadow-2xl'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center text-slate-950 font-bold shadow-md">
            <Bot className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              CAT-AI Studio Assistant
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Powered by Ollama / Caterpillar AI Engine</p>
          </div>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                role: 'assistant',
                content: 'Chat session reset. How can CAT-AI assist you?',
                suggestions: [
                  'Which machines have Overheating Risk?',
                  'Explain Unauthorized Move geofence alerts',
                ],
              },
            ])
          }
          title="Reset conversation"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-xs">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-xl p-3.5 space-y-2 ${
                msg.role === 'user'
                  ? "bg-amber-400 text-slate-950 font-medium font-sans shadow-md"
                  : "bg-slate-900 border border-slate-800 text-slate-200 shadow-sm"
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed font-sans">
                {msg.content}
              </div>

              {msg.model_used && (
                <div className="text-[10px] opacity-60 pt-1 border-t border-slate-800/60 font-mono">
                  Engine: {msg.model_used}
                </div>
              )}

              {/* Quick Suggestions Chips */}
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {msg.suggestions.map((sug, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => handleSend(sug)}
                      className="text-[11px] px-2.5 py-1 rounded-md bg-slate-950 hover:bg-amber-400 hover:text-slate-950 text-amber-300 border border-amber-400/30 transition-all text-left cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Cpu className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-400 animate-pulse flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              CAT-AI is analyzing telemetry & processing context...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-800/80 bg-slate-900/40 rounded-b-2xl flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask CAT-AI about anomalies, machine specs, or maintenance..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="p-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-all disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
