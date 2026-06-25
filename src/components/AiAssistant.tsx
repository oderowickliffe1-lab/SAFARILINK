/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  HelpCircle, 
  ShieldAlert, 
  Truck, 
  Coins, 
  Settings, 
  PlaneTakeoff,
  Loader2
} from 'lucide-react';

interface AiAssistantProps {
  onAddAuditLog: (action: string, portal: string) => void;
  onRefreshProfile: () => void;
}

export default function AiAssistant({ onAddAuditLog, onRefreshProfile }: AiAssistantProps) {
  const [activeAgent, setActiveAgent] = useState<'travel' | 'support' | 'logistics' | 'finance' | 'operations'>('travel');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-init',
      sender: 'assistant',
      agentRole: 'travel',
      text: "Habari! I am Nia, your Pan-African Travel Planner. I can design customized safaris, predict regional flight price trends, and suggest the finest eco-lodges across the continent. How can I inspire your journey today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: ["Plan 5-day Kenya Safari", "Predict fares NBO -> LOS", "Show eco-hotels in Kigali"]
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const agents = [
    {
      id: 'travel' as const,
      name: 'Nia',
      title: 'Travel Planner & Expert',
      icon: Sparkles,
      color: 'bg-amber-100 text-amber-800 border-amber-200',
      desc: 'Eco-itineraries, localized recommendations, fare forecasting'
    },
    {
      id: 'support' as const,
      name: 'Kofi',
      title: 'Disruption & Baggage support',
      icon: ShieldAlert,
      color: 'bg-red-100 text-red-800 border-red-200',
      desc: 'Automatic rebooking, flight delays, RFID baggage tracking'
    },
    {
      id: 'logistics' as const,
      name: 'Amadi',
      title: 'AfCFTA Trade & Cargo',
      icon: Truck,
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      desc: 'Belly-hold bids, customs clearance guidelines, border rules'
    },
    {
      id: 'finance' as const,
      name: 'Zola',
      title: 'Travel Finance & Wallets',
      icon: Coins,
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      desc: 'Installment savings (SNTL), mobile money wallet optimization'
    },
    {
      id: 'operations' as const,
      name: 'Faraji',
      title: 'Fleet Ops & IoT Telemetry',
      icon: Settings,
      color: 'bg-slate-100 text-slate-800 border-slate-200',
      desc: 'Aircraft predictive diagnostics, drone routes, runway metrics'
    }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // When agent changes, send a friendly greeting
  const handleAgentChange = (agentId: 'travel' | 'support' | 'logistics' | 'finance' | 'operations') => {
    setActiveAgent(agentId);
    let greeting = '';
    let suggestions: string[] = [];
    
    switch (agentId) {
      case 'travel':
        greeting = "Habari! I am Nia, your Travel Planner. I can design custom safaris, predict regional flight price trends, and suggest the finest eco-lodges across Africa. Where are we flying today?";
        suggestions = ["Plan 5-day Kenya Safari", "Predict fares NBO -> LOS", "Show eco-hotels in Kigali"];
        break;
      case 'support':
        greeting = "Jambo! I am Kofi, your Support & Disruption Manager. I track RFID baggage containers and automate flight rebooking alternatives during regional delays. How can I protect your travel today?";
        suggestions = ["Track baggage AQ-849204", "Simulate delayed flight", "Help with canceled ticket"];
        break;
      case 'logistics':
        greeting = "Welcome! I am Amadi, your AfCFTA Cargo Consultant. I assist in bidding for flight cargo spaces and optimizing cross-border shipping tariffs under COMESA and ECOWAS guidelines.";
        suggestions = ["AfCFTA trade rules NBO -> LOS", "Check flight hold space", "Calculate flower export rates"];
        break;
      case 'finance':
        greeting = "Greetings! I am Zola, your Travel Finance Advisor. I customize our interest-free 'Save Now, Travel Later' mobile money payment schedules. How can we make travel more affordable?";
        suggestions = ["Explain Save Now plan", "Convert KES to USD rates", "Connect MTN MoMo wallet"];
        break;
      case 'operations':
        greeting = "Salute! I am Faraji, the Operations & Fleet Optimizer. I monitor real-time engine telemetry parameters to predict part wear and oversee eVTOL drone routes in regional hubs.";
        suggestions = ["A350 engine IoT telemetry", "eVTOL cargo routes", "Airport congestion forecast"];
        break;
    }

    setMessages([
      {
        id: `m-init-${agentId}`,
        sender: 'assistant',
        agentRole: agentId,
        text: greeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions
      }
    ]);
    
    onAddAuditLog(`Switched AI Assistant to Agent: ${agentId.toUpperCase()} (${agents.find(a => a.id === agentId)?.name})`, "AI System");
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      agentRole: activeAgent,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].slice(-8), // Send context
          activeAgent
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with agent service.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        agentRole: activeAgent,
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: data.suggestions
      };

      setMessages(prev => [...prev, assistantMsg]);
      onAddAuditLog(`AI Agent response dispatched for query: "${textToSend.substring(0, 30)}..."`, "AI Gateway");
      
      // Refresh profile in case actions (like booking simulation/payment) took place
      if (textToSend.toLowerCase().includes('book') || textToSend.toLowerCase().includes('save')) {
        onRefreshProfile();
      }
    } catch (err: any) {
      console.error(err);
      // Fallback
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          agentRole: activeAgent,
          text: "An unexpected connectivity error occurred. Please check your system configuration or try again shortly.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const activeAgentInfo = agents.find(a => a.id === activeAgent)!;

  return (
    <div id="ai-assistant-container" className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full min-h-[580px]">
      
      {/* Agent Selector Side panel */}
      <div id="agent-selector-column" className="lg:col-span-1 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-4">
        <div>
          <h3 id="ai-agents-title" className="text-sm font-semibold text-slate-800 tracking-wider uppercase mb-3 flex items-center gap-2">
            <Bot className="w-4 h-4 text-slate-500" />
            Super-App AI Agents
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Toggle between specialized sub-agents coordinating flight booking, delays, cross-border cargo bid processing, & fleet operations.
          </p>

          <div id="agents-list" className="space-y-2">
            {agents.map((agent) => {
              const IconComp = agent.icon;
              const isSelected = agent.id === activeAgent;
              return (
                <button
                  id={`agent-btn-${agent.id}`}
                  key={agent.id}
                  onClick={() => handleAgentChange(agent.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all duration-200 flex flex-col gap-1 ${
                    isSelected 
                      ? `${agent.color} border-current shadow-xs font-medium` 
                      : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-md bg-white/60">
                      <IconComp className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold">{agent.name} • {agent.title}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-normal leading-tight leading-3">
                    {agent.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Security & Multi-agent banner */}
        <div id="ai-security-compliance-banner" className="bg-white border border-slate-200 rounded-lg p-3 text-[11px] text-slate-500 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-700 font-medium">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>AI Safety & Multi-Agent</span>
          </div>
          <p>
            Powered by **Gemini 3.5 Flash** models with role-based instruction sets. Fully aligned with African trade logistics and banking directives.
          </p>
        </div>
      </div>

      {/* Primary Chat Box */}
      <div id="chat-box-column" className="lg:col-span-3 border border-slate-200 bg-white rounded-xl shadow-xs flex flex-col h-full overflow-hidden">
        
        {/* Agent Header */}
        <div id="active-agent-header" className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg ${activeAgentInfo.color} flex items-center justify-center`}>
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-900 text-sm">{activeAgentInfo.name}</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-slate-200 text-slate-600 rounded">
                  {activeAgent.toUpperCase()} AGENT
                </span>
              </div>
              <p className="text-xs text-slate-500">{activeAgentInfo.title}</p>
            </div>
          </div>
          
          <div className="text-right hidden sm:block">
            <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5 font-medium inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Model: Gemini 3.5 Flash
            </span>
          </div>
        </div>

        {/* Chat Message Window */}
        <div id="chat-messages-window" className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[420px] min-h-[300px] bg-slate-50/50">
          {messages.map((m) => (
            <div
              id={`chat-msg-${m.id}`}
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`p-1.5 rounded-full h-8 w-8 flex items-center justify-center text-xs shrink-0 ${
                m.sender === 'user' ? 'bg-slate-800 text-white' : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}>
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              </div>

              <div className="space-y-1.5">
                <div className={`rounded-xl px-4 py-3 text-xs leading-relaxed ${
                  m.sender === 'user' 
                    ? 'bg-slate-800 text-white' 
                    : 'bg-white border border-slate-200 text-slate-800 shadow-xs'
                }`}>
                  <p className="whitespace-pre-line prose prose-slate max-w-none">
                    {m.text}
                  </p>
                </div>
                
                {/* Message Meta Info */}
                <div className={`text-[10px] text-slate-400 flex items-center gap-1.5 ${m.sender === 'user' ? 'justify-end' : ''}`}>
                  <span>{m.sender === 'user' ? 'You' : `${activeAgentInfo.name}`}</span>
                  <span>•</span>
                  <span>{m.timestamp}</span>
                </div>

                {/* Agent Suggestions */}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.suggestions.map((s, idx) => (
                      <button
                        id={`suggestion-btn-${idx}`}
                        key={idx}
                        onClick={() => handleSend(s)}
                        className="text-[11px] bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 hover:border-amber-300 rounded-full px-2.5 py-1 transition-colors font-medium text-left"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 max-w-[80%] items-center text-slate-400 text-xs">
              <div className="p-1.5 rounded-full bg-slate-100 animate-spin">
                <Loader2 className="w-4 h-4 text-amber-700" />
              </div>
              <span>{activeAgentInfo.name} is calculating travel routes...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div id="chat-input-bar" className="p-4 border-t border-slate-100 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex gap-2"
          >
            <input
              id="ai-chat-input-field"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${activeAgentInfo.name} a question... (e.g., "${activeAgentInfo.name === 'Nia' ? 'Plan a 5 day trek in Rwanda' : activeAgentInfo.name === 'Zola' ? 'How does Save Now Travel Later protect against inflation?' : 'Check status'}")`}
              className="flex-1 border border-slate-200 hover:border-slate-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-hidden rounded-lg px-4 py-2.5 text-xs transition-colors"
              disabled={loading}
            />
            <button
              id="send-chat-message-btn"
              type="submit"
              disabled={!input.trim() || loading}
              className={`px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg transition-colors flex items-center gap-1.5 font-medium text-xs shadow-xs ${
                (!input.trim() || loading) ? 'opacity-50 cursor-not-allowed bg-slate-400' : ''
              }`}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Send</span>
            </button>
          </form>
          <div className="flex items-center justify-between mt-2.5 text-[10px] text-slate-400">
            <span>Powered by official flight & customs APIs</span>
            <span>MFA Authentication Secured</span>
          </div>
        </div>

      </div>

    </div>
  );
}
