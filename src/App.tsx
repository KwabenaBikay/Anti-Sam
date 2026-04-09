import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { auth, signInWithGoogle, logout, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, addDoc } from 'firebase/firestore';
import { Scan, AnalysisResult } from './types';
import { analyzeText, analyzeAudio, analyzeVideo, analyzeLink } from './lib/gemini';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Textarea } from './components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from './components/ui/alert';
import { Badge } from './components/ui/badge';
import { ScrollArea } from './components/ui/scroll-area';
import { Separator } from './components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './components/ui/dropdown-menu';
import { Shield, ShieldAlert, ShieldCheck, History, LogOut, Search, Mic, FileAudio, Loader2, AlertTriangle, ChevronRight, Video, VideoOff, Link as LinkIcon, Globe, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [scans, setScans] = useState<Scan[]>([]);
  const [activeTab, setActiveTab] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [view, setView] = useState<'dashboard' | 'history'>('dashboard');

  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setScans([]);
      return;
    }

    const q = query(
      collection(db, 'scans'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const scanData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Scan));
      setScans(scanData);
    }, (error) => {
      console.error("Firestore error:", error);
    });

    return unsubscribe;
  }, [user]);

  const handleTextScan = async () => {
    if (!textContent.trim() || !user) return;
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeText(textContent);
      setCurrentResult(result);
      
      await addDoc(collection(db, 'scans'), {
        userId: user.uid,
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
    if (!linkUrl.trim() || !user) return;
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeLink(linkUrl);
      setCurrentResult(result);
      
      await addDoc(collection(db, 'scans'), {
        userId: user.uid,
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
    if (!user) return;
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeAudio(file ? file.name : "voice_note_mock");
      setCurrentResult(result);
      
      await addDoc(collection(db, 'scans'), {
        userId: user.uid,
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
    if (!user) return;
    setIsScanning(true);
    setCurrentResult(null);

    try {
      const result = await analyzeVideo(file ? file.name : "video_mock");
      setCurrentResult(result);
      
      await addDoc(collection(db, 'scans'), {
        userId: user.uid,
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

  const onAudioFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleAudioScan(file);
  };

  const onVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleVideoScan(file);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
          <Loader2 className="h-12 w-12 text-blue-600" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md text-center bg-white p-10 rounded-3xl shadow-xl border border-slate-100">
          <div className="mb-8 flex justify-center">
            <div className="rounded-2xl bg-blue-600 p-4 shadow-lg shadow-blue-200">
              <Shield className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="mb-2 text-4xl font-bold tracking-tight text-slate-900">Anti-Scam</h1>
          <p className="mb-8 text-lg text-slate-600">Advanced AI protection for the digital age. Secure your communications instantly.</p>
          <Button onClick={signInWithGoogle} size="lg" className="w-full bg-slate-900 text-white hover:bg-slate-800 transition-all duration-300 shadow-md">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/layout/google.svg" alt="Google" className="mr-2 h-5 w-5" />
            Sign in with Google
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-900 pb-20 font-sans">
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('dashboard')}>
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold tracking-tight text-slate-900">Anti-Scam</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className={`text-slate-600 hover:text-blue-600 ${view === 'history' ? 'bg-blue-50 text-blue-600' : ''}`} onClick={() => setView('history')}>
              <History className="mr-2 h-4 w-4" />
              History
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar className="h-8 w-8 cursor-pointer border border-slate-200">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback className="bg-blue-600 text-white">{user.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white border-slate-200 text-slate-900">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100" />
                <DropdownMenuItem onClick={logout} className="text-red-600 focus:bg-red-50 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-3xl px-4 pt-8">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div key="dashboard" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Security Command Center</h2>
                <p className="text-slate-600">Deploy AI analysis across any digital medium.</p>
              </div>

              <Card className="bg-white border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden rounded-2xl">
                <CardHeader className="pb-2">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1 rounded-lg">
                      <TabsTrigger value="text" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"><Search className="h-4 w-4" />Text</TabsTrigger>
                      <TabsTrigger value="link" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"><LinkIcon className="h-4 w-4" />Link</TabsTrigger>
                      <TabsTrigger value="audio" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"><Mic className="h-4 w-4" />Audio</TabsTrigger>
                      <TabsTrigger value="video" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"><Video className="h-4 w-4" />Video</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardHeader>
                <CardContent className="pt-4">
                  <AnimatePresence mode="wait">
                    {activeTab === 'text' ? (
                      <motion.div key="text-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                        <Textarea
                          placeholder="Paste the suspicious message, job listing, or email here..."
                          className="min-h-[200px] resize-none border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:ring-blue-500 focus:border-blue-500"
                          value={textContent}
                          onChange={(e) => setTextContent(e.target.value)}
                        />
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-200" size="lg" disabled={!textContent.trim() || isScanning} onClick={handleTextScan}>
                          {isScanning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing Intelligence...</> : 'Analyze Content'}
                        </Button>
                      </motion.div>
                    ) : activeTab === 'link' ? (
                      <motion.div key="link-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                        <div className="relative">
                          <Globe className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                          <input
                            type="url"
                            placeholder="https://example.com/suspicious-link"
                            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                          />
                        </div>
                        <p className="text-xs text-slate-500 text-center">Paste URLs from websites, social media, or messages to verify their safety.</p>
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-200" size="lg" disabled={!linkUrl.trim() || isScanning} onClick={handleLinkScan}>
                          {isScanning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying URL...</> : 'Scan Link'}
                        </Button>
                      </motion.div>
                    ) : activeTab === 'audio' ? (
                      <motion.div key="audio-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 py-8 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                          <div className="relative">
                            <motion.div animate={isScanning ? { scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] } : {}} transition={{ duration: 2, repeat: Infinity }} className="absolute -inset-4 rounded-full bg-blue-100" />
                            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl shadow-blue-200"><Mic className="h-10 w-10" /></div>
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">Acoustic Forensics</h3>
                            <p className="text-sm text-slate-500">Analyze voice notes for synthetic manipulation</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <Button variant="outline" className="gap-2 border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => handleAudioScan()} disabled={isScanning}><Mic className="h-4 w-4 text-blue-600" />Record Mock</Button>
                          <Button variant="outline" className="gap-2 border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => audioInputRef.current?.click()} disabled={isScanning}><FileAudio className="h-4 w-4 text-blue-600" />Upload File</Button>
                          <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={onAudioFileChange} />
                        </div>
                        {isScanning && (
                          <div className="space-y-2">
                            <div className="flex justify-center gap-1">
                              {[...Array(8)].map((_, i) => (
                                <motion.div key={i} animate={{ height: [10, 30, 10] }} transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }} className="w-1 rounded-full bg-blue-500" />
                              ))}
                            </div>
                            <p className="text-xs font-medium text-blue-600 uppercase tracking-widest">Analyzing Waveform</p>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div key="video-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 py-8 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                          <div className="relative">
                            <motion.div animate={isScanning ? { scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] } : {}} transition={{ duration: 2, repeat: Infinity }} className="absolute -inset-4 rounded-full bg-red-100" />
                            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-white shadow-xl shadow-red-200"><Video className="h-10 w-10" /></div>
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">Visual Deepfake Detection</h3>
                            <p className="text-sm text-slate-500">Scan video streams for AI-generated artifacts</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <Button variant="outline" className="gap-2 border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => handleVideoScan()} disabled={isScanning}><Video className="h-4 w-4 text-red-600" />Scan Call</Button>
                          <Button variant="outline" className="gap-2 border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => videoInputRef.current?.click()} disabled={isScanning}><FileAudio className="h-4 w-4 text-red-600" />Upload Clip</Button>
                          <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={onVideoFileChange} />
                        </div>
                        {isScanning && (
                          <div className="space-y-2">
                            <div className="relative mx-auto h-24 w-40 overflow-hidden rounded-lg bg-slate-900 border border-slate-800">
                              <motion.div animate={{ y: [0, 96, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute top-0 left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] z-10" />
                              <div className="flex h-full items-center justify-center">
                                <Search className="h-8 w-8 text-slate-700 animate-pulse" />
                              </div>
                            </div>
                            <p className="text-xs font-medium text-red-600 uppercase tracking-widest">Scanning Facial Markers</p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>

              <AnimatePresence>
                {currentResult && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <Card className={`bg-white border-l-4 shadow-xl ${currentResult.status === 'danger' ? 'border-l-red-500' : currentResult.status === 'caution' ? 'border-l-yellow-500' : 'border-l-green-500'}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-xl text-slate-900">Threat Intelligence Report</CardTitle>
                          <Badge variant={currentResult.status === 'danger' ? 'destructive' : currentResult.status === 'caution' ? 'outline' : 'default'} className={currentResult.status === 'caution' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : ''}>
                            {currentResult.status.toUpperCase()}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="flex items-center gap-6">
                          <div className="relative flex h-24 w-24 items-center justify-center">
                            <svg className="h-full w-full" viewBox="0 0 36 36">
                              <path className="stroke-slate-100" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                              <motion.path initial={{ strokeDasharray: "0, 100" }} animate={{ strokeDasharray: `${currentResult.trustScore}, 100` }} transition={{ duration: 1.5, ease: "easeOut" }} className={currentResult.status === 'danger' ? 'stroke-red-500' : currentResult.status === 'caution' ? 'stroke-yellow-500' : 'stroke-green-500'} strokeWidth="3" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            </svg>
                            <div className="absolute flex flex-col items-center">
                              <span className="text-2xl font-bold text-slate-900">{currentResult.trustScore}%</span>
                              <span className="text-[10px] uppercase text-slate-500">Trust</span>
                            </div>
                          </div>
                          <div className="flex-1 space-y-1">
                            <h4 className="font-semibold text-slate-900">{currentResult.status === 'danger' ? 'Critical Threat Detected' : currentResult.status === 'caution' ? 'Suspicious Indicators' : 'Verified Secure'}</h4>
                            <p className="text-sm text-slate-600">AI analysis of the {activeTab} indicates a {currentResult.trustScore}% trust rating.</p>
                          </div>
                        </div>
                        <Separator className="bg-slate-100" />
                        <div className="space-y-3">
                          <h5 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Risk Indicators</h5>
                          <ul className="grid gap-2">
                            {currentResult.breakdown.map((reason, i) => (
                              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 border border-slate-100">
                                <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${currentResult.status === 'danger' ? 'text-red-500' : 'text-yellow-500'}`} />
                                {reason}
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Intelligence Archive</h2>
                  <p className="text-slate-600">Review historical security scans.</p>
                </div>
                <Button variant="outline" className="border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => setView('dashboard')}>New Scan</Button>
              </div>
              <ScrollArea className="h-[calc(100vh-250px)] rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                {scans.length === 0 ? (
                  <div className="flex h-40 flex-col items-center justify-center text-slate-400">
                    <History className="mb-2 h-12 w-12 opacity-20" />
                    <p>No records found.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {scans.map((scan) => (
                      <Card key={scan.id} className="bg-white border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-300 group">
                        <div className="flex items-center p-4">
                          <div className={`mr-4 flex h-12 w-12 items-center justify-center rounded-full ${scan.status === 'danger' ? 'bg-red-50 text-red-600' : scan.status === 'caution' ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600'}`}>
                            {scan.status === 'danger' ? <ShieldAlert className="h-6 w-6" /> : scan.status === 'caution' ? <AlertTriangle className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-slate-900 truncate pr-2">
                                {scan.type === 'text' ? 'Text Analysis' : scan.type === 'audio' ? 'Audio Analysis' : scan.type === 'video' ? 'Video Analysis' : 'Link Verification'}
                              </h4>
                              <span className="text-[10px] text-slate-400 font-mono">{new Date(scan.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-slate-500 truncate italic">"{scan.content}"</p>
                          </div>
                          <div className="ml-4 flex flex-col items-end">
                            <span className="text-lg font-bold text-slate-900">{scan.trustScore}%</span>
                            <Badge variant="outline" className="text-[8px] h-4 px-1 border-slate-100 text-slate-400">TRUST</Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/80 backdrop-blur-xl px-6 py-3 md:hidden">
        <div className="flex items-center justify-around">
          <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1 transition-colors ${view === 'dashboard' ? 'text-blue-600' : 'text-slate-400'}`}>
            <Search className="h-6 w-6" /><span className="text-[10px] font-medium">Scan</span>
          </button>
          <button onClick={() => setView('history')} className={`flex flex-col items-center gap-1 transition-colors ${view === 'history' ? 'text-blue-600' : 'text-slate-400'}`}>
            <History className="h-6 w-6" /><span className="text-[10px] font-medium">History</span>
          </button>
        </div>
      </div>
    </div>
  );
}
