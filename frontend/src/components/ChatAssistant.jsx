import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, AI_SERVICE_URL } from '../config';
import { X, Send, Bot, User, Sparkles } from 'lucide-react';

const ChatAssistant = ({ onClose, onComplaintCreated }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am the Voice of the People AI assistant. Describe your issue, and I will instantly categorize, route, and file a complaint for you.' }
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setInput('');
    setIsProcessing(true);

    try {
      const aiRes = await axios.post(`${AI_SERVICE_URL}/parse-chat`, { text: userText });
      const structuredData = aiRes.data;

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `I've analyzed your report. I categorized this as a "${structuredData.category}" issue with "${structuredData.priority}" priority. I have filed the complaint and routed it to the appropriate department.`
      }]);

      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_BASE_URL}/complaints`, {
        title: structuredData.title,
        description: structuredData.description,
        location: structuredData.location
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (onComplaintCreated) onComplaintCreated(res.data);

    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error while processing your request. Please try again.' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:p-6 bg-black/40 backdrop-blur-sm">
      <div className="w-full sm:w-[400px] bg-[#0A0A0F]/95 backdrop-blur-xl border border-white/10 sm:rounded-2xl shadow-[0_0_50px_rgba(79,70,229,0.15)] flex flex-col h-[80vh] sm:h-[600px] animate-in slide-in-from-bottom sm:slide-in-from-right duration-300 relative overflow-hidden">
        
        {/* Decorative Top Gradient */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500"></div>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 relative">
              <Sparkles className="w-5 h-5" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0A0A0F]"></div>
            </div>
            <div>
              <h3 className="font-bold text-white tracking-wide">VOP Assistant</h3>
              <p className="text-[11px] font-semibold text-indigo-400 uppercase tracking-widest">AI Intelligence</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'user' ? 'bg-indigo-600' : 'bg-white/10 border border-white/5'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-indigo-300" />}
              </div>
              <div className={`px-4 py-3 text-[13px] leading-relaxed max-w-[80%] ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm shadow-lg shadow-indigo-600/20' 
                  : 'bg-white/5 text-slate-200 rounded-2xl rounded-tl-sm border border-white/5 shadow-lg'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="flex gap-3 animate-in fade-in">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/5 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-indigo-300" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-white/5 rounded-tl-sm border border-white/5 flex gap-1.5 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce delay-75"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce delay-150"></span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-white/[0.02]">
          <div className="relative flex items-center">
            <input 
              type="text" 
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all shadow-inner"
              placeholder="Describe your issue..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isProcessing}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isProcessing}
              className="absolute right-2 p-2 bg-indigo-600 text-white hover:bg-indigo-500 rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-indigo-600"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ChatAssistant;
