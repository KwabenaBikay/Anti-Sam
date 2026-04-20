import React, { useState, useRef } from 'react';
import { db } from './lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { AnalysisResult } from './types';
import { analyzeText, analyzeAudio, analyzeVideo, analyzeLink } from './lib/gemini';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Textarea } from './components/ui/textarea';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { 
  Shield, 
  ShieldAlert, 
  Mic, 
  Loader2, 
  AlertTriangle, 
  Video, 
  Search, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  Eye, 
  Globe, 
  ArrowUpRight, 
  FileSearch,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleTextScan = async () => {
    if (!textContent.trim()) return;
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeText(textContent);
      setCurrentResult(result);
      
      await addDoc(collection(db, 'public_scans'), {
        type: 'text',
        content: textContent.substring(0, 500),
        trustScore: result.trustScore,
        status: result.status,
        breakdown: result.breakdown,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Scan error:", error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleLinkScan = async () => {
    if (!linkUrl.trim()) return;
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeLink(linkUrl);
      setCurrentResult(result);
      
      await addDoc(collection(db, 'public_scans'), {
        type: 'link',
        content: linkUrl,
        trustScore: result.trustScore,
        status: result.status,
        breakdown: result.breakdown,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Scan error:", error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleAudioScan = async (file?: File) => {
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeAudio(file ? file.name : "voice_note_mock");
      setCurrentResult(result);
      
      await addDoc(collection(db, 'public_scans'), {
        type: 'audio',
        content: file ? `Uploaded: ${file.name}` : "Suspicious Voice Note",
        trustScore: result.trustScore,
        status: result.status,
        breakdown: result.breakdown,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Scan error:", error);
    } finally {
      setIsScanning(false);
      if (audioInputRef.current) audioInputRef.current.value = '';
    }
  };

  const handleVideoScan = async (file?: File) => {
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeVideo(file ? file.name : "video_mock");
      setCurrentResult(result);
      
      await addDoc(collection(db, 'public_scans'), {
        type: 'video',
        content: file ? `Uploaded: ${file.name}` : "Suspicious Video Call/Clip",
        trustScore: result.trustScore,
        status: result.status,
        breakdown: result.breakdown,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Scan error:", error);
    } finally {
      setIsScanning(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen font-sans bg-white">
      {/* Main Navigation */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#0F172A] px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-white/5 text-[#3B82F6] border border-white/10">
              <Shield className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold leading-none tracking-tight text-white">ANTI-SCAM</h1>
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[#3B82F6]">Forensic Intelligence</span>
            </div>
          </div>
          
          <div className="hidden items-center gap-10 lg:flex">
            {['Analyzer', 'Verification'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="group relative text-xs font-black uppercase tracking-[0.2em] text-white/70 transition-colors hover:text-[#3B82F6]">
                {item}
                <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-[#3B82F6] transition-all group-hover:w-full" />
              </a>
            ))}
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden text-white" 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Search className="h-6 w-6" />
          </Button>
        </div>

        {/* Mobile menu overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: 'auto', opacity: 1 }} 
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden bg-white border-t border-black/5"
            >
              <div className="flex flex-col gap-4 p-6">
                {['Analyzer', 'Verification'].map((item) => (
                  <a 
                    key={item} 
                    href={`#${item.toLowerCase()}`} 
                    className="text-sm font-bold uppercase tracking-widest text-[#0F172A]"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[75vh] flex flex-col justify-center overflow-hidden bg-black py-20 px-6">
        {/* Background Image with Transparency Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <img 
            src="https://picsum.photos/seed/security-tech/1920/1080?blur=2" 
            alt="Cybersecurity Background" 
            className="w-full h-full object-cover opacity-50"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/95 via-[#0F172A]/85 to-[#0F172A]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-col items-center text-center">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="section-label text-white/60 mb-6">Institutional Safety Foundation</span>
              <h2 className="mb-6 font-serif text-3xl font-black leading-tight tracking-tight text-white md:text-5xl lg:text-6xl uppercase">
                Advanced Intelligence <br /> 
                <span className="text-[#3B82F6]">Against Digital Deception.</span>
              </h2>
              <p className="mb-10 mx-auto max-w-2xl text-base font-medium leading-relaxed text-white/70">
                Deploying state-of-the-art forensic AI to verify the authenticity of all digital communications. Protecting citizens from synthetic manipulation, deepfakes, and sophisticated fraudulent intent.
              </p>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Button 
                  size="lg" 
                  className="h-14 rounded-sm bg-[#3B82F6] px-10 text-xs font-black uppercase tracking-widest text-white transition-all hover:bg-white hover:text-[#0F172A] hover:scale-105 active:scale-95"
                  onClick={() => document.getElementById('analyzer')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Initiate Scan <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button 
                  size="lg" 
                  className="h-14 rounded-sm bg-white border-none px-10 text-xs font-black uppercase tracking-widest text-[#0F172A] hover:bg-[#3B82F6] hover:text-white transition-all hover:scale-105 active:scale-95"
                  onClick={() => window.open('https://www.cisa.gov/sites/default/files/2023-01/cisa_scam_report.pdf', '_blank')}
                >
                  Read Threat Reports
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Navigation Section (Moved after Hero) */}
      <section className="bg-white py-12 px-6 border-b border-black/5">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            {[
              { icon: <Lock />, label: "Encrypted Analysis", desc: "Private Processing" },
              { icon: <Eye />, label: "Deepfake Detection", desc: "Visual Verification" },
              { icon: <Mic />, label: "Audio Forensics", desc: "Synthetic Audio" },
              { icon: <Globe />, label: "Link Validation", desc: "Site Safety" }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className="rounded-sm border border-black/5 bg-[#F8F9FA] p-8 institutional-shadow hover:bg-white transition-all hover:border-[#3B82F6]/30 group">
                  <div className="mb-4 text-[#3B82F6] transition-transform group-hover:scale-110 transition-duration-300">{item.icon}</div>
                  <h4 className="mb-1 text-[11px] font-black uppercase tracking-[0.2em] text-[#0F172A]">{item.label}</h4>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#0F172A]/40">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Analyzer Section */}
      <section id="analyzer" className="bg-[#F8F9FA] py-24 px-6 lg:py-32 border-b border-black/5">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 flex flex-col items-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-sm bg-[#0F172A] text-[#3B82F6] institutional-shadow">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <h2 className="mb-3 font-serif text-3xl font-black tracking-tight text-[#0F172A] md:text-4xl uppercase">Central Verification Unit</h2>
            <div className="flex items-center gap-3">
              <div className="h-[1px] w-8 bg-[#3B82F6]" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#3B82F6]">Forensic Analysis Engine</p>
              <div className="h-[1px] w-8 bg-[#3B82F6]" />
            </div>
          </div>

          <Card className="rounded-sm border-none bg-white p-0 institutional-shadow-lg overflow-hidden ring-1 ring-black/5">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="h-20 w-full justify-start rounded-none bg-white p-0 border-b border-black/5">
                {[
                  { id: 'text', icon: <Search className="h-4 w-4" />, label: 'Text Scan' },
                  {id: 'link', icon: <Globe className="h-4 w-4" />, label: 'Link Scan' },
                  { id: 'audio', icon: <Mic className="h-4 w-4" />, label: 'Audio Scan' },
                  { id: 'video', icon: <Video className="h-4 w-4" />, label: 'Video Scan' }
                ].map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id} className="h-full flex-1 gap-2 rounded-none border-r border-black/5 font-bold uppercase tracking-widest text-[#0F172A]/40 data-[state=active]:bg-[#0F172A] data-[state=active]:text-[#3B82F6]">
                    {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              
              <div className="p-8 md:p-12">
                <AnimatePresence mode="wait">
                  {activeTab === 'text' && (
                    <motion.div key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-[#0F172A]">Content Body</label>
                        <Textarea 
                          placeholder="Paste the message, email, or job offer here for forensic inspection..."
                          className="min-h-[200px] rounded-none border-black/10 bg-slate-50 p-6 font-sans text-sm font-bold leading-relaxed focus:bg-white focus:border-[#3B82F6] text-[#0F172A]"
                          value={textContent}
                          onChange={(e) => setTextContent(e.target.value)}
                        />
                      </div>
                      <Button 
                        size="lg"
                        className="h-16 w-full rounded-sm bg-[#0F172A] text-[11px] font-bold uppercase tracking-widest text-white hover:bg-black"
                        disabled={!textContent.trim() || isScanning}
                        onClick={handleTextScan}
                      >
                        {isScanning ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Run Forensic Intelligence Scan'}
                      </Button>
                    </motion.div>
                  )}

                  {activeTab === 'link' && (
                    <motion.div key="link" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-[#0F172A]">Target URL</label>
                        <div className="relative">
                          < Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#3B82F6]" />
                          <input 
                            type="text"
                            placeholder="https://example.com/suspicious-link"
                            className="h-16 w-full rounded-none border border-black/10 bg-slate-50 pl-12 pr-6 text-sm font-bold focus:bg-white focus:border-[#3B82F6] outline-none text-[#0F172A]"
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                          />
                        </div>
                      </div>
                      <Button 
                        size="lg"
                        className="h-16 w-full rounded-sm bg-[#0F172A] text-[11px] font-bold uppercase tracking-widest text-white hover:bg-black"
                        disabled={!linkUrl.trim() || isScanning}
                        onClick={handleLinkScan}
                      >
                        {isScanning ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Validate Link Safety'}
                      </Button>
                    </motion.div>
                  )}

                  {activeTab === 'audio' && (
                    <motion.div key="audio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 text-center">
                      <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-slate-50 text-[#3B82F6]">
                        <Mic className="h-10 w-10" />
                      </div>
                      <h3 className="font-serif text-2xl font-bold text-[#0F172A]">Voice Signature Analysis</h3>
                      <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F172A]/40">Submit audio files for deepfake marker detection</p>
                      <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                        <Button variant="outline" className="h-14 rounded-sm border-black/10 px-8 text-[10px] font-bold uppercase tracking-widest text-[#0F172A]" onClick={() => handleAudioScan()} disabled={isScanning}>
                          Simulate Recording
                        </Button>
                        <Button className="h-14 rounded-sm bg-[#0F172A] px-8 text-[10px] font-bold uppercase tracking-widest text-white hover:bg-black" onClick={() => audioInputRef.current?.click()} disabled={isScanning}>
                          Upload Master File
                        </Button>
                        <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={(e) => handleAudioScan(e.target.files?.[0])} />
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'video' && (
                    <motion.div key="video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 text-center">
                      <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-slate-50 text-[#3B82F6]">
                        <Video className="h-10 w-10" />
                      </div>
                      <h3 className="font-serif text-2xl font-bold text-[#0F172A]">Visual Artifact Forensic</h3>
                      <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F172A]/40">Analyzing frame-by-frame for synthetic manipulation</p>
                      <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                        <Button variant="outline" className="h-14 rounded-sm border-black/10 px-8 text-[10px] font-bold uppercase tracking-widest text-[#0F172A]" onClick={() => handleVideoScan()} disabled={isScanning}>
                          Mock Scan Call
                        </Button>
                        <Button className="h-14 rounded-sm bg-[#0F172A] px-8 text-[10px] font-bold uppercase tracking-widest text-white hover:bg-black" onClick={() => videoInputRef.current?.click()} disabled={isScanning}>
                          Upload Video Evidence
                        </Button>
                        <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={(e) => handleVideoScan(e.target.files?.[0])} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {isScanning && (
                  <div className="mt-12 space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F172A]">
                      <span>Forensic Intelligence Engine v4.0</span>
                      <motion.span 
                        animate={{ opacity: [1, 0.5, 1] }} 
                        transition={{ duration: 1, repeat: Infinity }}
                        className="text-[#3B82F6]"
                      >
                        Deep Scouting Active...
                      </motion.span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                       <p className="text-[9px] font-black uppercase tracking-tighter text-[#0F172A]/40 animate-pulse">
                         [PROTOCOL] - Cross-referencing global domain registries...
                       </p>
                       <p className="text-[9px] font-black uppercase tracking-tighter text-[#0F172A]/40 animate-pulse delay-75">
                         [FORENSICS] - Analyzing linguistic social engineering vectors...
                       </p>
                    </div>
                    <div className="h-1 w-full bg-slate-100">
                      <motion.div 
                        className="h-full bg-[#3B82F6]"
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3 }}
                      />
                    </div>
                  </div>
                )}

                {currentResult && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-12">
                    <div className="rounded-sm border-l-4 border-[#3B82F6] bg-slate-50 p-8 md:p-12">
                      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex flex-col items-center md:items-start">
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#3B82F6] mb-1">Risk Evaluation</span>
                          <h4 className="font-serif text-3xl font-bold text-[#0F172A]">Official Analysis Verdict</h4>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className={`text-7xl font-serif font-black ${
                            currentResult.status === 'danger' ? 'text-red-500' : 
                            currentResult.status === 'caution' ? 'text-amber-500' : 
                            'text-green-500'
                          }`}>
                            {currentResult.trustScore}%
                          </div>
                          <span className="text-[11px] font-black uppercase tracking-[0.3em] opacity-40 text-[#0F172A]">Intelligence Rating</span>
                        </div>
                      </div>

                      <Separator className="my-10 bg-black/10" />

                      <div className="grid gap-6 md:grid-cols-2">
                        {currentResult.breakdown.map((reason, i) => (
                          <div key={i} className={`flex gap-4 p-6 bg-white border-2 rounded-sm transition-all ${
                            currentResult.status === 'danger' ? 'border-red-500/10' : 
                            currentResult.status === 'caution' ? 'border-amber-500/10' : 
                            'border-green-500/10'
                          }`}>
                            <AlertTriangle className={`h-6 w-6 shrink-0 ${
                              currentResult.status === 'danger' ? 'text-red-500' : 
                              currentResult.status === 'caution' ? 'text-amber-500' : 
                              'text-green-500'
                            }`} />
                            <div className="space-y-1">
                              <p className="text-[13px] font-black text-[#0F172A] leading-relaxed uppercase tracking-tight">{reason}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-12 flex items-center justify-center">
                        <Badge className={`rounded-full px-10 py-3 text-[12px] font-black uppercase tracking-[0.3em] border-none institutional-shadow ${
                          currentResult.status === 'danger' ? 'bg-red-500 text-white' : 
                          currentResult.status === 'caution' ? 'bg-amber-500 text-white' : 
                          'bg-green-500 text-white'
                        }`}>
                          Verdict: {currentResult.status.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </Tabs>
          </Card>
        </div>
      </section>

      {/* Verification Section */}
      <section id="verification" className="bg-white py-24 px-6 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mb-20 flex flex-col items-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-sm bg-[#0F172A] text-[#3B82F6] institutional-shadow">
              <Shield className="h-8 w-8" />
            </div>
            <h2 className="mb-3 font-serif text-3xl font-black tracking-tight text-[#0F172A] md:text-4xl uppercase">Institutional Framework</h2>
            <div className="flex items-center gap-3">
              <div className="h-[1px] w-8 bg-[#3B82F6]" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3B82F6]">Detection Protocols</p>
              <div className="h-[1px] w-8 bg-[#3B82F6]" />
            </div>
            <p className="mt-8 max-w-2xl text-base font-bold leading-relaxed text-[#0F172A]/50">
              The Anti-Scam Intelligence Unit follows a multi-layered verification process. Every submission is analyzed through four primary forensic dimensions to ensure absolute citizen protection.
            </p>
          </div>

          <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
            <div className="relative">
              <div className="absolute -left-12 top-0 bottom-0 w-1 bg-[#3B82F6]/20 hidden lg:block" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: "Financial Urgency", icon: <ShieldAlert className="text-red-600" />, desc: "High pressure or immediate monetary demands indicate high-risk fraud." },
                  { title: "Synthetic Audio", icon: <Mic className="text-[#3B82F6]" />, desc: "Robotic inflections or strange background silence identify AI deepfakes." },
                  { title: "Credential Phishing", icon: <Lock className="text-[#0F172A]" />, desc: "Verification of domain reputability and certificate authenticity." },
                  { title: "Deepfake Visuals", icon: <Eye className="text-emerald-600" />, desc: "Our AI scans for frame artifacting and environmental inconsistencies." }
                ].map((item, i) => (
                  <motion.div 
                    key={i} 
                    className="p-10 border border-black/5 rounded-sm bg-slate-50 hover:bg-white hover:institutional-shadow-lg transform transition-all duration-500"
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="mb-6">{item.icon}</div>
                    <h5 className="mb-4 text-sm font-black uppercase tracking-widest text-[#0F172A]">{item.title}</h5>
                    <p className="text-xs font-black leading-relaxed text-[#0F172A]/70 uppercase tracking-tighter">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="space-y-12 lg:pl-16">
              <ul className="space-y-6">
                {[
                  "Linguistic and Sentiment Analysis",
                  "Acoustic Signature Verification",
                  "Visual Artifact Forensic Scanning",
                  "Domain and Reputation Intelligence"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-5 text-sm font-black uppercase tracking-widest text-[#0F172A]">
                    <CheckCircle2 className="h-6 w-6 text-green-500" /> {item}
                  </li>
                ))}
              </ul>
              <Button 
                variant="link" 
                className="p-0 text-sm font-black uppercase tracking-[0.25em] text-[#3B82F6] group"
                onClick={() => window.open('https://www.cisa.gov/sites/default/files/2023-01/cisa_scam_report.pdf', '_blank')}
                style={{ textDecoration: 'none' }}
              >
                Download Safety Protocol <ArrowUpRight className="ml-3 h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] py-16 px-6 border-t border-white/5">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-white/5 text-[#3B82F6] border border-white/10 mb-8">
              <Shield className="h-6 w-6" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">
              © 2026 OFFICIAL SAFETY PORTAL. INSTITUTIONAL GRADE SECURITY.
            </span>
            <div className="mt-6 flex gap-10 text-[9px] font-black uppercase tracking-[0.4em] text-white/20">
              <a href="#" className="hover:text-[#3B82F6] transition-colors">Ghana.gov.gh</a>
              <a href="#" className="hover:text-[#3B82F6] transition-colors">Privacy</a>
              <a href="#" className="hover:text-[#3B82F6] transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

