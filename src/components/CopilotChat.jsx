import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare, Bot, ArrowRight, HelpCircle } from 'lucide-react';

const API_URL = 'http://localhost:8000';

// Simple custom formatter for Copilot's markdown responses
function FormatResponse({ text }) {
  if (!text) return null;

  const lines = text.split('\n');
  const renderedElements = [];
  let tableHeaders = null;
  let tableRows = [];
  let inTable = false;

  const parseInlineStyles = (str) => {
    // Regex for bold text (**text**)
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx} className="font-extrabold text-indigo-300">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Table parser
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true;
      const cells = trimmed.split('|').map(c => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);
      
      // Skip division lines like | --- | --- |
      if (cells.every(cell => cell.startsWith('-'))) {
        return;
      }
      
      if (!tableHeaders) {
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      return;
    } else if (inTable && !trimmed.startsWith('|')) {
      // Flush table
      if (tableHeaders && tableRows.length > 0) {
        renderedElements.push(
          <div key={`table-${index}`} className="my-4 overflow-x-auto border border-white/5 rounded-xl">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-indigo-950/20 border-b border-white/5 text-gray-400 font-bold">
                  {tableHeaders.map((h, idx) => (
                    <th key={idx} className="py-2.5 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/2 transition">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="py-2.5 px-4 text-gray-300 font-medium">
                        {parseInlineStyles(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      tableHeaders = null;
      tableRows = [];
      inTable = false;
    }

    if (trimmed.startsWith('###')) {
      renderedElements.push(
        <h4 key={index} className="text-sm font-bold text-gray-200 mt-4 mb-2 uppercase tracking-wide">
          {parseInlineStyles(trimmed.slice(3).trim())}
        </h4>
      );
    } else if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
      renderedElements.push(
        <div key={index} className="flex items-start gap-2 pl-2 my-1.5 text-xs text-gray-300">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
          <span>{parseInlineStyles(trimmed.slice(1).trim())}</span>
        </div>
      );
    } else if (trimmed) {
      renderedElements.push(
        <p key={index} className="text-xs text-gray-300 leading-relaxed my-2">
          {parseInlineStyles(trimmed)}
        </p>
      );
    }
  });

  // Flush remaining table
  if (inTable && tableHeaders && tableRows.length > 0) {
    renderedElements.push(
      <div key="table-flush" className="my-4 overflow-x-auto border border-white/5 rounded-xl">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-indigo-950/20 border-b border-white/5 text-gray-400 font-bold">
              {tableHeaders.map((h, idx) => (
                <th key={idx} className="py-2.5 px-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {tableRows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-white/2 transition">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="py-2.5 px-4 text-gray-300 font-medium">
                    {parseInlineStyles(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return <div className="space-y-1">{renderedElements}</div>;
}

const PRESETS = [
  'Show top Python candidates',
  'Compare top 3 candidates',
  'List hidden gems',
  'Show candidates lacking Kubernetes'
];

function CopilotChat() {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I am your AI Recruiter Copilot. Ask me queries about our candidate pool, ask to compare profiles, recommend interview questions, or extract specific technical fits!"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/copilot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { sender: 'bot', text: data.response }]);
      } else {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I hit a snag querying the candidate matching models. Make sure our backend server is active.' }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error connecting to the Recruiter API.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)] text-left">
      
      {/* Suggestions Panel */}
      <div className="glass-panel p-5 bg-[#0c0f17]/80 flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase text-gray-500 tracking-wider mb-4 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-400" />
            Quick Copilot Queries
          </h3>
          <div className="space-y-2">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(p)}
                disabled={loading}
                className="w-full text-left p-3 rounded-xl bg-white/3 border border-white/5 hover:border-indigo-500/40 text-xs text-gray-300 font-medium transition cursor-pointer flex items-center justify-between group"
              >
                <span>{p}</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:text-indigo-400 transition" />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-indigo-950/20 border border-indigo-500/10 p-4 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1">Search Logic</span>
          <p className="text-[10px] text-gray-400 leading-relaxed">
            The Copilot utilizes a combination of regex-based skill filtering and Sentence-Transformer cosine distance searches.
          </p>
        </div>
      </div>

      {/* Chat Stream Panel */}
      <div className="lg:col-span-3 glass-panel bg-[#0c0f17]/70 flex flex-col justify-between overflow-hidden">
        
        {/* Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                m.sender === 'user' ? 'bg-indigo-600 font-bold text-white text-xs' : 'bg-purple-950/40 border border-purple-500/20 text-purple-300'
              }`}>
                {m.sender === 'user' ? 'ME' : <Bot className="w-4 h-4" />}
              </div>

              {/* Box */}
              <div className={`p-4 rounded-2xl ${
                m.sender === 'user' 
                  ? 'bg-indigo-600/25 border border-indigo-500/25 text-gray-100 rounded-tr-none'
                  : 'bg-white/3 border border-white/5 text-gray-300 rounded-tl-none'
              }`}>
                {m.sender === 'user' ? (
                  <p className="text-xs font-medium leading-relaxed">{m.text}</p>
                ) : (
                  <FormatResponse text={m.text} />
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-500/20 text-purple-300 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 bg-white/3 border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/5 bg-[#080b11]/50 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendMessage();
            }}
            placeholder="Ask copilot: 'List python candidates with AWS', 'Compare top 3', etc."
            className="flex-1 bg-[#111420]/80 border border-white/5 rounded-xl px-4 py-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500/50 transition"
            disabled={loading}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition cursor-pointer flex-shrink-0 ${
              loading || !input.trim()
                ? 'bg-white/5 text-gray-600'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}

export default CopilotChat;
