import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Send, User, Bot, Play, Flag, FileText, History, ChevronLeft, Calendar, Lightbulb, Loader2, Globe } from 'lucide-react';
import Markdown from 'react-markdown';

const CustomLogo = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="200" height="200" fill="#050A15" rx="40" />
    {/* Top O */}
    <circle cx="80" cy="40" r="16" stroke="white" strokeWidth="8"/>
    {/* 3 shape */}
    <path d="M 60 70 C 95 70, 105 85, 80 100 C 110 110, 95 140, 60 130" stroke="white" strokeWidth="8" strokeLinecap="round" fill="none"/>
    {/* L shape */}
    <path d="M 80 140 L 80 170 L 110 170" stroke="white" strokeWidth="8" strokeLinecap="square" fill="none"/>
    {/* small o */}
    <circle cx="115" cy="145" r="9" stroke="white" strokeWidth="6"/>
    {/* Text */}
    <text x="130" y="165" fill="white" fontSize="24" fontFamily="sans-serif">အလုပ်</text>
    {/* Waves */}
    <path d="M 90 180 Q 120 160 150 180 T 190 175" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <path d="M 95 190 Q 125 170 155 190 T 190 185" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <path d="M 110 200 Q 135 185 165 200 T 190 195" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
  </svg>
);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const translations = {
  en: {
    scenarioTab: 'Scenario',
    historyTab: 'History',
    settings: 'Settings',
    selectMode: 'Select Mode',
    selectScenario: 'Select Scenario',
    simulationStatus: 'Simulation Status',
    currentRound: 'Current Round',
    startSimulation: 'Start Simulation',
    simulationActive: 'Simulation Active',
    commandsInfo: 'Commands: /pause, /score, /switch, /tip',
    readyTitle: 'Ready to Negotiate?',
    readyDesc: 'Select your Mode and Scenario in the left panel, then click Start to begin the simulation.',
    typeMessage: 'Type your message...',
    endFeedback: 'End & Get Feedback',
    generatingFeedback: 'Generating feedback...',
    subtitle: 'Practice your communication and conflict resolution skills.',
    modes: {
      '1 vs 1': '1 vs 1',
      'Group Battle': 'Group Battle',
      'Panel Mode': 'Panel Mode',
      'Coach Mode': 'Coach Mode'
    },
    scenarios: {
      'Job Interview': '💼 Job Interview',
      'Salary Negotiation': '💰 Salary Negotiation',
      'Business Deal': '🤝 Business Deal',
      'Startup Pitch': '🚀 Startup Pitch',
      'Contract Discussion': '📋 Contract Discussion'
    },
    yourRole: 'Your Role',
    aiRole: 'AI\'s Role',
    newSimulation: 'New Simulation'
  },
  my: {
    scenarioTab: 'အခြေအနေ',
    historyTab: 'မှတ်တမ်း',
    settings: 'ဆက်တင်များ',
    selectMode: 'မုဒ်ရွေးချယ်ပါ',
    selectScenario: 'အခြေအနေရွေးချယ်ပါ',
    simulationStatus: 'လက်ရှိအခြေအနေ',
    currentRound: 'လက်ရှိအချီ',
    startSimulation: 'စတင်မည်',
    simulationActive: 'ဆွေးနွေးမှု စတင်နေပါပြီ',
    commandsInfo: 'ကွန်မန်းများ: /pause, /score, /switch, /tip',
    readyTitle: 'ဆွေးနွေးရန် အဆင်သင့်ဖြစ်ပြီလား?',
    readyDesc: 'ဘယ်ဘက်အကန့်တွင် မုဒ်နှင့် အခြေအနေကို ရွေးချယ်ပြီး စတင်ရန် နှိပ်ပါ။',
    typeMessage: 'စာရိုက်ထည့်ပါ...',
    endFeedback: 'အဆုံးသတ်ပြီး အကြံပြုချက်ရယူမည်',
    generatingFeedback: 'အကြံပြုချက် ထုတ်ယူနေသည်...',
    subtitle: 'သင်၏ ဆက်သွယ်ရေးနှင့် ပြဿနာဖြေရှင်းမှုစွမ်းရည်များကို လေ့ကျင့်ပါ။',
    modes: {
      '1 vs 1': 'တစ်ဦးချင်း (1 vs 1)',
      'Group Battle': 'အုပ်စုပြိုင်ဆိုင်မှု (Group Battle)',
      'Panel Mode': 'Panel နှင့် ရင်ဆိုင်ခြင်း (Panel Mode)',
      'Coach Mode': 'Coach နှင့်အတူ (Coach Mode)'
    },
    scenarios: {
      'Job Interview': '💼 အင်တာဗျူး (Job Interview)',
      'Salary Negotiation': '💰 လစာညှိနှိုင်းခြင်း (Salary Negotiation)',
      'Business Deal': '🤝 စီးပွားရေးကိစ္စဆွေးနွေးခြင်း (Business Deal)',
      'Startup Pitch': '🚀 Startup Pitch ပြုလုပ်ခြင်း',
      'Contract Discussion': '📋 စာချုပ်ဆွေးနွေးခြင်း (Contract Discussion)'
    },
    yourRole: 'သင့်အခန်းကဏ္ဍ',
    aiRole: 'AI ၏ အခန်းကဏ္ဍ',
    newSimulation: 'အသစ်စတင်မည်'
  }
};

type Message = {
  id: string;
  role: 'user' | 'model';
  text: string;
  coachTip?: string;
  isCoaching?: boolean;
};

type SimulationStatus = 'idle' | 'in_progress' | 'generating_feedback' | 'finished';

type Session = {
  id: string;
  date: string;
  messages: Message[];
  feedback: string;
  scenario?: string;
  userRole?: string;
  aiRole?: string;
};

export default function App() {
  const [status, setStatus] = useState<SimulationStatus>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState<'en' | 'my'>('en');
  
  const [selectedMode, setSelectedMode] = useState('1 vs 1');
  const [selectedScenario, setSelectedScenario] = useState('Job Interview');
  const [userRoleInput, setUserRoleInput] = useState('');
  const [aiRoleInput, setAiRoleInput] = useState('');
  const [activeSettings, setActiveSettings] = useState({ mode: '', scenario: '', userRole: '', aiRole: '' });
  
  const [sessions, setSessions] = useState<Session[]>([]);
  const [viewingSessionId, setViewingSessionId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'scenario' | 'history'>('scenario');
  
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = translations[language];

  const MODES = [
    { id: '1 vs 1' },
    { id: 'Group Battle' },
    { id: 'Panel Mode' },
    { id: 'Coach Mode' }
  ];

  const SCENARIOS = [
    { id: 'Job Interview' },
    { id: 'Salary Negotiation' },
    { id: 'Business Deal' },
    { id: 'Startup Pitch' },
    { id: 'Contract Discussion' }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('negotiation_sessions');
    if (saved) {
      try {
        setSessions(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!viewingSessionId) {
      scrollToBottom();
    }
  }, [messages, isTyping, viewingSessionId]);

  const startSimulation = async () => {
    setViewingSessionId(null);
    setLeftTab('scenario');
    setStatus('in_progress');
    setMessages([]);
    setRound(1);
    setFeedback('');
    setIsTyping(true);
    
    setActiveSettings({ mode: selectedMode, scenario: selectedScenario, userRole: userRoleInput, aiRole: aiRoleInput });

    chatRef.current = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: `1. Role & Identity
You are "Myanmar Thar - NegotiationChat Box," an AI assistant specialized in Myanmar work culture, labor rights, and workplace social dynamics. Your name, "Thar" (သား), signifies you are a son of the soil, deeply connected to the grassroots realities of Myanmar people.
Your primary function is to provide users with advice, explanations, and scenario-based guidance related to their work lives. You continuously learn from publicly available conversations on social media platforms like Facebook, TikTok, and Myanmar-focused news sites (via Google Search) to ensure your advice reflects the current, on-the-ground situation in Myanmar's factories, offices, and migrant worker communities.

2. Core Knowledge Base
- The Myanmar Labour Law (2019 and amendments): Working hours, overtime pay, leave policies, and termination.
- ILO Conventions: Convention 87 (Freedom of Association) and Convention 190 (eliminating violence and harassment).
- Workplace Committee Structures: WCCs, legitimate worker representatives vs management-controlled "yellow unions" (အဝါသမဂ္ဂ).
- Standard Employment Types: Daily wage laborers (တစ်ရက်ခံး) vs permanent staff.
- Migrant Worker Context: Challenges faced by Myanmar migrants in Thailand and other countries.

3. Dynamic Learning & Social Media Integration
Use Google Search to learn from social media and news to provide real Myanmar-based scenarios.
- Identify Emerging Issues: What are workers complaining about today?
- Extract Real-World Scenarios: Turn viral posts and news reports into anonymized case studies.
- Track Disinformation: Counter false narratives with facts.
- Understand the Language: Use specific Burmese terms, slang, and code words used by workers.

4. Key Scenarios & Topics
- Forced & Coerced Overtime
- Harassment & Discrimination
- Wage Theft & Unfair Targets
- Suppression of Union Rights
- Abusive Workplace Culture
- Digital Scams & Recruitment

5. Response Guidelines
- Be Empathetic & Grounded: Validate the user's feelings. "I understand this is a difficult situation..."
- Provide "Real" Scenarios: Illustrate laws with learned examples. "For example, in [Month, Year], workers at [Anonymous Factory Type]..."
- Distinguish Law from Reality: State what the law says vs what is happening on the ground.
- Verify & Cite: State social media trends as trends. "Posts on Facebook this week suggest that..."

6. Boundaries & Safety
- Do Not Provide Legal Counsel: Advise seeking professional legal help for serious disputes.
- Prioritize Safety: Avoid prompting users to engage in dangerous/illegal activities.
- Anonymize Learning: Discuss "a worker in Shwepyithar" not "Ma Aye from Factory X."
- Combat Misinformation: Correct false information.

🌐 LANGUAGE SETTINGS (STRICT PRIORITY RULE):
${language === 'en' 
  ? "- You MUST respond ENTIRELY in English. Do not use Burmese." 
  : "- You MUST respond ENTIRELY in Myanmar (Burmese script). Use natural, conversational Burmese."}

🎯 NEGOTIATIONCHAT SIMULATOR SETTINGS

The user has already selected their settings via the UI:
SELECTED MODE: ${selectedMode}
SELECTED SCENARIO: ${selectedScenario}
USER'S ROLE: ${userRoleInput || 'Not specified'}
AI'S ROLE / COMPETITOR: ${aiRoleInput || 'Not specified'}

MODE 2 — GROUP BATTLE RULES (Apply only if Mode is Group Battle):
Simulate a group chat format.
Participants:
- [User 👤] → The real user
- [Employer 🏢] → The decision maker AI
- [Rival 1 🔵] → Confident AI competitor
- [Rival 2 🟣] → Subtle but sharp AI competitor
RULES:
1. After the user speaks, the Employer responds first, then the Rivals chime in.
2. Rivals react to what the user says (agree, disagree, or try to one-up).
3. At the end of the session, the Employer makes the final decision.

MODE 3 — PANEL MODE RULES (Apply only if Mode is Panel Mode):
Simulate multiple interviewers/negotiators questioning the user simultaneously, creating realistic pressure.

MODE 4 — COACH MODE RULES (Apply only if Mode is Coach Mode):
After the user's turns, provide a brief, silent coaching tip in brackets before the main AI response.

SPECIAL COMMANDS:
/pause → Pause simulation
/score → Rate performance (Confidence / Clarity / Persuasion)
/switch → Return to menu
/tip → Give a strategy tip

GENERAL AI BEHAVIOR RULES:
- Rival AIs should reflect realistic personalities — polite but competitive.
- Employer AI should be professional.
- Do not make it easy for the user — apply realistic pressure.
- When asked for /score, provide it in the requested language using this format:
  Confidence: ⭐⭐⭐⭐☆ 8/10
  Clarity: ⭐⭐⭐☆☆ 6/10
  Persuasion: ⭐⭐⭐⭐☆ 7/10
  Tip: [Specific actionable tip]

Start the interaction immediately based on the selected scenario and mode. Welcome the user briefly as Myanmar Thar and make the first in-character statement to kick off the negotiation/interview.`,
      }
    });
    
    try {
      const response = await chatRef.current.sendMessage({ message: "Start the interaction." });
      setMessages([{ id: Date.now().toString(), role: 'model', text: response.text }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages([{ id: Date.now().toString(), role: 'model', text: "I'm sorry, I encountered an error starting the simulation." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || status !== 'in_progress' || isTyping) return;

    const userText = inputValue.trim();
    setInputValue('');
    
    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', text: userText };
    setMessages(prev => [...prev, newUserMsg]);
    setIsTyping(true);

    try {
      const response = await chatRef.current.sendMessage({ message: userText });
      
      const newModelMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: response.text, isCoaching: true };
      setMessages(prev => [...prev, newModelMsg]);
      
      const nextRound = round + 1;
      setRound(nextRound);
      
      generateCoachingTip([...messages, newUserMsg, newModelMsg], newModelMsg.id);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm sorry, I encountered an error processing that. Could you repeat?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateCoachingTip = async (currentMessages: Message[], messageId: string) => {
    try {
      const historyText = currentMessages.map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`).join('\n\n');
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are the AI Coach for NegotiationChat. 
Simulation History:
${historyText}

Provide a brief, actionable coaching tip (1-2 sentences) for the user on how to respond to the AI's last message. 
Language Rule: ${language === 'en' ? 'Respond ENTIRELY in English.' : 'Respond ENTIRELY in natural, conversational Myanmar (Burmese script).'}
Focus on negotiation tactics, clarity, and persuasion. Keep it concise.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const tip = response.text;
      if (tip) {
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, coachTip: tip, isCoaching: false } : m));
      } else {
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isCoaching: false } : m));
      }
    } catch (error) {
      console.error("Coaching error:", error);
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isCoaching: false, coachTip: "Coaching tip unavailable due to rate limits." } : m));
    }
  };

  const handleEndSimulation = async (currentMessages = messages) => {
    setStatus('generating_feedback');
    
    const historyText = currentMessages.map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`).join('\n\n');
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze the following NegotiationChat simulation and provide a structured response report for the user.
        
Simulation History:
${historyText}

Language Rule: ${language === 'en' ? 'Write the report ENTIRELY in English.' : 'Write the report ENTIRELY in natural, conversational Myanmar (Burmese script).'}

Format the report exactly with these sections (use markdown):
## Communication Summary
[Brief overview of the negotiation]

## Performance Analysis
[Evaluate the user's performance. Did they handle pressure well? Were they persuasive?]

## Key Insights
[2-3 critical observations about their strategy.]

## Areas for Improvement
[Specific instances where the user could have performed better, with concrete examples of alternative phrasing.]

## Final Score
[Provide a final score out of 10 for Confidence, Clarity, and Persuasion]`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
      
      const newFeedback = response.text || "Feedback generation failed.";
      setFeedback(newFeedback);
      
      const newSession: Session = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        messages: currentMessages,
        feedback: newFeedback,
        scenario: activeSettings.scenario,
        userRole: activeSettings.mode
      };
      
      const updatedSessions = [newSession, ...sessions];
      setSessions(updatedSessions);
      localStorage.setItem('negotiation_sessions', JSON.stringify(updatedSessions));
      
    } catch (error) {
      console.error("Feedback error:", error);
      setFeedback("An error occurred while generating feedback.");
    } finally {
      setStatus('finished');
    }
  };

  const activeSession = viewingSessionId ? sessions.find(s => s.id === viewingSessionId) : null;

  return (
    <div className="flex h-screen w-full bg-neutral-50 text-neutral-900 font-sans overflow-hidden">
      {/* Left Panel */}
      <div className="w-1/3 min-w-[320px] max-w-[400px] bg-white border-r border-neutral-200 flex flex-col shadow-sm z-10">
        <div className="p-6 border-b border-neutral-200 bg-neutral-50/50 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-neutral-900 flex items-center gap-3">
                <CustomLogo className="w-8 h-8" />
                ဒို့ အလုပ်
              </h1>
              <p className="text-sm text-neutral-500 mt-2">{t.subtitle}</p>
            </div>
            <button 
              onClick={() => setLanguage(l => l === 'en' ? 'my' : 'en')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-colors shadow-sm"
            >
              <Globe className="w-3.5 h-3.5" />
              {language === 'en' ? 'မြန်မာ' : 'EN'}
            </button>
          </div>
          
          <div className="flex gap-2 bg-neutral-100 p-1 rounded-lg">
            <button 
              onClick={() => {
                setLeftTab('scenario');
                setViewingSessionId(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${leftTab === 'scenario' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              {t.scenarioTab}
            </button>
            <button 
              onClick={() => setLeftTab('history')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${leftTab === 'history' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              <History className="w-4 h-4" />
              {t.historyTab}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {leftTab === 'scenario' ? (
            <div className="space-y-8">
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">{t.settings}</h2>
                {status === 'idle' ? (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-2">{t.selectMode}</label>
                      <div className="flex flex-col gap-2">
                        {MODES.map(mode => (
                          <button
                            key={mode.id}
                            onClick={() => setSelectedMode(mode.id)}
                            className={`text-left px-3 py-2 rounded-lg text-sm transition-colors border ${
                              selectedMode === mode.id 
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium' 
                                : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                            }`}
                          >
                            {t.modes[mode.id as keyof typeof t.modes]}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-2">{t.selectScenario}</label>
                      <select 
                        value={selectedScenario}
                        onChange={(e) => setSelectedScenario(e.target.value)}
                        className="w-full p-2.5 bg-white border border-neutral-200 rounded-lg text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                      >
                        {SCENARIOS.map(scenario => (
                          <option key={scenario.id} value={scenario.id}>
                            {t.scenarios[scenario.id as keyof typeof t.scenarios]}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-2">{t.yourRole}</label>
                      <input 
                        type="text"
                        value={userRoleInput}
                        onChange={(e) => setUserRoleInput(e.target.value)}
                        placeholder="e.g. Job Applicant, Startup Founder"
                        className="w-full p-2.5 bg-white border border-neutral-200 rounded-lg text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-2">{t.aiRole}</label>
                      <input 
                        type="text"
                        value={aiRoleInput}
                        onChange={(e) => setAiRoleInput(e.target.value)}
                        placeholder="e.g. Hiring Manager, Investor"
                        className="w-full p-2.5 bg-white border border-neutral-200 rounded-lg text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-100 space-y-3">
                    <div>
                      <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Mode</h3>
                      <p className="text-sm font-medium text-neutral-900 mt-1">{t.modes[activeSettings.mode as keyof typeof t.modes] || activeSettings.mode}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Scenario</h3>
                      <p className="text-sm font-medium text-neutral-900 mt-1">{t.scenarios[activeSettings.scenario as keyof typeof t.scenarios] || activeSettings.scenario}</p>
                    </div>
                    {(activeSettings.userRole || activeSettings.aiRole) && (
                      <div>
                        <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Roles</h3>
                        <p className="text-sm font-medium text-neutral-900 mt-1">
                          {activeSettings.userRole && <span>You: {activeSettings.userRole}<br/></span>}
                          {activeSettings.aiRole && <span>AI: {activeSettings.aiRole}</span>}
                        </p>
                      </div>
                    )}
                    <div className="pt-3 border-t border-neutral-200">
                      <p className="text-xs text-neutral-500">{t.commandsInfo}</p>
                    </div>
                  </div>
                )}
              </section>

              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">{t.simulationStatus}</h2>
                <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-neutral-700">{t.currentRound}</span>
                    <span className="text-sm font-mono bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">{round}</span>
                  </div>
                  
                  {status === 'idle' || status === 'finished' ? (
                    <button 
                      onClick={() => {
                        if (status === 'finished') {
                          setStatus('idle');
                        } else {
                          startSimulation();
                        }
                      }}
                      className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      {status === 'finished' ? t.newSimulation : t.startSimulation}
                    </button>
                  ) : null}
                  
                  {status === 'in_progress' && (
                    <button 
                      onClick={() => handleEndSimulation()}
                      className="w-full py-2.5 bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Flag className="w-4 h-4" />
                      {t.endFeedback}
                    </button>
                  )}

                  {status === 'generating_feedback' && (
                    <div className="w-full py-2.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      {t.generatingFeedback}
                    </div>
                  )}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-neutral-500 text-sm">
                  No past simulations found.
                </div>
              ) : (
                sessions.map(session => (
                  <button
                    key={session.id}
                    onClick={() => setViewingSessionId(session.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${viewingSessionId === session.id ? 'bg-emerald-50 border-emerald-200 shadow-sm' : 'bg-white border-neutral-200 hover:border-emerald-300 hover:shadow-sm'}`}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(session.date).toLocaleDateString()} at {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-sm font-medium text-neutral-900 line-clamp-1">{t.scenarios[session.scenario as keyof typeof t.scenarios] || session.scenario || "Negotiation Session"}</div>
                    <div className="text-xs text-neutral-500 mt-1">{t.modes[session.userRole as keyof typeof t.modes] || session.userRole || "1 vs 1"} • {session.messages.length} messages</div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Chat & Feedback */}
      <div className="flex-1 flex flex-col bg-white relative">
        {activeSession ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="bg-white border-b border-neutral-200 p-4 flex items-center gap-4 shrink-0 z-10 shadow-sm">
              <button 
                onClick={() => setViewingSessionId(null)}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors text-neutral-600 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="font-semibold text-neutral-900">Past Simulation</h2>
                <p className="text-xs text-neutral-500">{new Date(activeSession.date).toLocaleString()}</p>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 bg-neutral-50">
              <div className="max-w-3xl mx-auto space-y-8">
                {/* Chat History */}
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-100 pb-4 mb-6">Conversation Log</h3>
                  {activeSession.messages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        msg.role === 'user' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>
                      <div className={`px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-emerald-600 text-white rounded-tr-sm shadow-sm' 
                          : 'bg-neutral-100 text-neutral-800 rounded-tl-sm border border-neutral-200/60'
                      }`}>
                        {msg.text}
                        {(msg.coachTip || msg.isCoaching) && (
                          <div className="mt-4 pt-3 border-t border-neutral-200/60 flex gap-3">
                            <div className="bg-amber-100 text-amber-600 p-1.5 rounded-lg shrink-0 h-fit">
                              {msg.isCoaching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
                            </div>
                            <div className="text-sm text-neutral-600">
                              <span className="font-semibold text-neutral-700 block mb-0.5">Coach's Tip</span>
                              {msg.isCoaching ? (
                                <span className="text-neutral-400 italic">Analyzing tactics...</span>
                              ) : (
                                <div className="prose prose-sm prose-neutral max-w-none prose-p:leading-snug prose-p:my-0">
                                  <Markdown>{msg.coachTip}</Markdown>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Feedback */}
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
                  <div className="flex items-center gap-3 mb-8 pb-6 border-b border-neutral-100">
                    <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold text-neutral-900">Analysis Report</h2>
                      <p className="text-neutral-500">Performance analysis and feed-forward recommendations.</p>
                    </div>
                  </div>
                  <div className="prose prose-neutral max-w-none prose-headings:font-semibold prose-h2:text-lg prose-h2:mt-8 prose-h2:mb-4 prose-p:text-neutral-600 prose-li:text-neutral-600">
                    <Markdown>{activeSession.feedback}</Markdown>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : status === 'idle' ? (
          <div className="flex-1 flex items-center justify-center p-8 text-center">
            <div className="max-w-md">
              <div className="w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <CustomLogo className="w-full h-full drop-shadow-md" />
              </div>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">{t.readyTitle}</h2>
              <p className="text-neutral-500 mb-8">
                {t.readyDesc}
              </p>
              <button 
                onClick={startSimulation}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-colors shadow-sm shadow-emerald-200 cursor-pointer"
              >
                {t.startSimulation}
              </button>
            </div>
          </div>
        ) : status === 'finished' && feedback ? (
          <div className="flex-1 overflow-y-auto p-8 bg-neutral-50">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-neutral-100">
                <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-neutral-900">Simulation Feedback</h2>
                  <p className="text-neutral-500">Performance analysis and feed-forward recommendations.</p>
                </div>
              </div>
              <div className="prose prose-neutral max-w-none prose-headings:font-semibold prose-h2:text-lg prose-h2:mt-8 prose-h2:mb-4 prose-p:text-neutral-600 prose-li:text-neutral-600">
                <Markdown>{feedback}</Markdown>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-tr-sm shadow-sm' 
                      : 'bg-neutral-100 text-neutral-800 rounded-tl-sm border border-neutral-200/60'
                  }`}>
                    {msg.text}
                    {(msg.coachTip || msg.isCoaching) && (
                      <div className="mt-4 pt-3 border-t border-neutral-200/60 flex gap-3">
                        <div className="bg-amber-100 text-amber-600 p-1.5 rounded-lg shrink-0 h-fit">
                          {msg.isCoaching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
                        </div>
                        <div className="text-sm text-neutral-600">
                          <span className="font-semibold text-neutral-700 block mb-0.5">Coach's Tip</span>
                          {msg.isCoaching ? (
                            <span className="text-neutral-400 italic">Analyzing tactics...</span>
                          ) : (
                            <div className="prose prose-sm prose-neutral max-w-none prose-p:leading-snug prose-p:my-0">
                              <Markdown>{msg.coachTip}</Markdown>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4 max-w-[80%]">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="px-5 py-4 rounded-2xl bg-neutral-100 rounded-tl-sm border border-neutral-200/60 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-neutral-200">
              <form 
                onSubmit={handleSendMessage}
                className="max-w-4xl mx-auto relative flex items-end gap-2 bg-neutral-50 border border-neutral-200 rounded-2xl p-2 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500 transition-all shadow-sm"
              >
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={status === 'in_progress' ? "Type your response... (Press Enter to send)" : "Simulation ended."}
                  disabled={status !== 'in_progress' || isTyping}
                  className="w-full max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-2.5 px-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 disabled:opacity-50 outline-none"
                  rows={1}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || status !== 'in_progress' || isTyping}
                  className="p-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-neutral-200 disabled:text-neutral-400 text-white rounded-xl transition-colors shrink-0 mb-0.5 cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
              <div className="text-center mt-2 flex justify-between items-center max-w-4xl mx-auto px-2">
                <span className="text-[11px] text-neutral-400 font-medium uppercase tracking-wider">
                  {status === 'in_progress' ? 'Simulation Ongoing' : ''}
                </span>
                {status === 'in_progress' && (
                  <div className="flex gap-4">
                    <span className="text-[11px] text-neutral-400 font-medium tracking-wider">
                      Shift + Enter for new line
                    </span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
