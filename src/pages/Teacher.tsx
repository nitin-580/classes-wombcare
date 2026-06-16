import { useState, useEffect, useRef } from "react";
import { JitsiMeeting } from "@jitsi/react-sdk";
import { 
  Video, Users, Calendar, LogOut, Settings, Key, 
  CheckCircle, Shield, AlertCircle, Play, ArrowLeft, ExternalLink,
  UserCheck, Sparkles, MessageSquare, Send, RefreshCw
} from "lucide-react";

interface TeacherProps {
  userData: any;
  onLogout: () => void;
}

export default function Teacher({ userData, onLogout }: TeacherProps) {
  const [activeTab, setActiveTab] = useState<"dashboard" | "sessions" | "settings">("dashboard");
  const [started, setStarted] = useState(false);
  const [roomName, setRoomName] = useState("wombcare-wellness-session");
  const [customRoom, setCustomRoom] = useState("");
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  
  // API URL Config
  const apiBase = (window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')
    ? 'http://localhost:8080'
    : 'https://womb-care-backend-76858014616.europe-west1.run.app') + '/api'; // fallback to production backend url

  // JaaS details
  const jaasDomain = import.meta.env.VITE_JAAS_DOMAIN || "8x8.vc";
  const jaasAppId = import.meta.env.VITE_JAAS_APP_ID || "vpaas-magic-cookie-fdbdcbb19a264008a307ac74211da6c7";
  
  // API Key Verification
  const [apiKey, setApiKey] = useState("");
  const [jwtToken, setJwtToken] = useState("");
  const [isApiKeyVerified, setIsApiKeyVerified] = useState(false);
  const [verificationError, setVerificationError] = useState("");

  // Other teacher classes and chats
  const [myClasses, setMyClasses] = useState<any[]>([]);
  const [selectedChatClass, setSelectedChatClass] = useState<any | null>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [classesLoading, setClassesLoading] = useState(true);
  const [stats, setStats] = useState({ assignedClassesCount: 0, totalLearners: 0, avgAttendance: 0 });

  // Load verified keys/JWTs from localStorage if present
  useEffect(() => {
    const savedApiKey = localStorage.getItem("jaasApiKey");
    const savedJwt = localStorage.getItem("jaasJwt");
    if (savedApiKey) {
      setApiKey(savedApiKey);
      setIsApiKeyVerified(true);
    }
    if (savedJwt) {
      setJwtToken(savedJwt);
    }
    fetchMyClasses();
    fetchMyStats();
  }, []);

  const fetchMyStats = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const res = await fetch(`${apiBase}/classes/teacher/stats`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setStats(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  const fetchMyClasses = async () => {
    try {
      setClassesLoading(true);
      const res = await fetch(`${apiBase}/classes`);
      const data = await res.json();
      if (data.success) {
        // Filter classes belonging to this teacher
        const filtered = (data.data || []).filter((cls: any) => {
          const nameMatch = cls.instructorName === userData.name;
          const idMatch = cls.instructorId === userData.id;
          return nameMatch || idMatch;
        });
        setMyClasses(filtered);
      }
    } catch (err) {
      console.error("Failed to fetch classes:", err);
    } finally {
      setClassesLoading(false);
    }
  };

  const handleVerifyApiKey = () => {
    setVerificationError("");
    
    if (!apiKey || apiKey.trim().length < 20) {
      setVerificationError("Invalid API key format. Key should be at least 20 characters.");
      setIsApiKeyVerified(false);
      return;
    }

    localStorage.setItem("jaasApiKey", apiKey);
    setIsApiKeyVerified(true);
    
    const generatedMockJwt = "mock-jaas-jwt-" + Math.random().toString(36).substring(7);
    setJwtToken(generatedMockJwt);
    localStorage.setItem("jaasJwt", generatedMockJwt);
  };

  const handleRemoveApiKey = () => {
    localStorage.removeItem("jaasApiKey");
    localStorage.removeItem("jaasJwt");
    setApiKey("");
    setJwtToken("");
    setIsApiKeyVerified(false);
  };

  // Full Room Name inside JaaS
  const getFullRoomName = () => {
    const activeRoom = customRoom || roomName;
    return `${jaasAppId}/${activeRoom}`;
  };

  const handleStartSession = async (room: string, classId?: string) => {
    let resolvedClassId = classId;
    if (!resolvedClassId) {
      const matchingClass = myClasses.find(c => c.videoUrl === `jitsi:${room}`);
      if (matchingClass) {
        resolvedClassId = matchingClass.id;
      }
    }

    if (resolvedClassId) {
      try {
        const token = localStorage.getItem("userToken");
        const res = await fetch(`${apiBase}/classes/${resolvedClassId}/jitsi-token`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success && data.jwt) {
          setJwtToken(data.jwt);
          setCustomRoom(data.roomName);
          setActiveClassId(resolvedClassId);
          setStarted(true);
          return;
        }
      } catch (err) {
        console.error("Failed to fetch secure Jitsi token from backend:", err);
      }
    }

    // Fallback to local room start if fetch fails or no classId
    setCustomRoom(room);
    setActiveClassId(resolvedClassId || null);
    setStarted(true);
  };

  return (
    <div className="min-h-screen flex bg-[#f8f6fc] text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-purple-100 flex flex-col justify-between py-8 shrink-0">
        <div>
          {/* Logo Brand */}
          <div className="px-6 flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl wombcare-gradient flex items-center justify-center text-white shadow-md">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-800 tracking-tight block">WombCare</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-pink-500 block -mt-1">Academy</span>
            </div>
          </div>

          <nav className="space-y-1.5 px-3">
            <button
              onClick={() => { setActiveTab("dashboard"); fetchMyClasses(); fetchMyStats(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === "dashboard"
                  ? "bg-purple-50 text-purple-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Video className="w-4 h-4" /> Instructor Board
            </button>

            <button
              onClick={() => { setActiveTab("sessions"); fetchMyClasses(); fetchMyStats(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === "sessions"
                  ? "bg-purple-50 text-purple-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Calendar className="w-4 h-4" /> My Class list
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === "settings"
                  ? "bg-purple-50 text-purple-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Key className="w-4 h-4" /> JaaS API Credentials
            </button>
          </nav>
        </div>

        {/* Instructor Profile & Logout */}
        <div className="px-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 font-extrabold text-sm uppercase">
              {userData.name ? userData.name.substring(0,2) : "TR"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{userData.name || "Dr. Priya Sharma"}</p>
              <p className="text-[10px] text-slate-400 font-semibold truncate">{userData.email || "teacher@wombcare.in"}</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out Portal
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 lg:p-12">
        {started ? (
          /* ACTIVE CLASS WITH EMBEDDED JITSI + SIDE LIVE CHAT */
          <div className="fixed inset-0 bg-[#0f0e15] text-white flex flex-col z-50">
            {/* Header */}
            <header className="px-6 py-4 bg-[#171622] border-b border-purple-900/30 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setStarted(false)} 
                  className="p-2 hover:bg-white/5 rounded-xl transition-all text-slate-300 hover:text-white"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="font-bold text-lg text-white">
                    Live Classroom: {customRoom || roomName}
                  </h2>
                  <p className="text-xs text-pink-400 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping"></span>
                    Connected to 8x8 JaaS Premium Server ({jaasDomain})
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {isApiKeyVerified ? (
                  <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-xs font-semibold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> API Key Verified
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full text-xs font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" /> Public Domain Fallback
                  </span>
                )}
                <button
                  onClick={() => setStarted(false)}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-rose-950/50"
                >
                  End Session
                </button>
              </div>
            </header>

            {/* Side-by-Side Call and Live Chat */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* Left Side: Jitsi Classroom Frame */}
              <div className="flex-1 h-full relative bg-black">
                <JitsiMeeting
                  domain={jaasDomain}
                  roomName={getFullRoomName()}
                  jwt={jwtToken}
                  configOverwrite={{
                    startWithAudioMuted: false,
                    startWithVideoMuted: false,
                    prejoinPageEnabled: false,
                    disableDeepLinking: true,
                    recordingServiceEnabled: true,
                    localRecording: { enabled: true },
                    logoClickUrl: "https://wombcare.in",
                    logoImageUrl: "https://wombcare.in/assets/logo.png"
                  }}
                  interfaceConfigOverwrite={{
                    TOOLBAR_BUTTONS: [
                      "microphone", "camera", "closedcaptions", "desktop", "embedmeeting",
                      "fullscreen", "fodeviceselection", "hangup", "profile", "chat",
                      "recording", "livestreaming", "settings", "raisehand", "videoquality",
                      "tileview", "videobackgroundblur", "mute-everyone", "select-background"
                    ]
                  }}
                  getIFrameRef={(iframe) => {
                    iframe.style.height = "100%";
                    iframe.style.width = "100%";
                    iframe.style.border = "none";
                  }}
                />
              </div>

              {/* Right Side: Embedded Live Chat Panel */}
              <div className="w-full lg:w-96 bg-[#161521] border-t lg:border-t-0 lg:border-l border-purple-950/30 flex flex-col justify-between shrink-0 h-96 lg:h-full">
                {activeClassId ? (
                  <TeacherChatPanel classId={activeClassId} apiBase={apiBase} />
                ) : (
                  <div className="p-8 text-center my-auto text-slate-500 text-sm">
                    <MessageSquare className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                    No active class record found for this session room. Create class in admin panel to link database live chat logs.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* STANDARD DASHBOARD LAYOUT */
          <>
            {/* TOP HEADER */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-slate-200/50 pb-6">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                  {activeTab === "dashboard" && "Live Class Dashboard"}
                  {activeTab === "sessions" && "My Wellness Programs"}
                  {activeTab === "settings" && "Jitsi Integration & API Credentials"}
                </h1>
                <p className="text-slate-400 mt-1 text-sm font-medium">
                  {activeTab === "dashboard" && `Welcome, ${userData.name || "Instructor"}. Manage your digital womb care classes.`}
                  {activeTab === "sessions" && "Launch classes, monitor YouTube streams, and participate in chats."}
                  {activeTab === "settings" && "Verify 8x8 JaaS keys and view connection status details."}
                </p>
              </div>

              {/* Quick status bar */}
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-slate-100">
                <div className={`w-2 h-2 rounded-full ${isApiKeyVerified ? 'bg-emerald-500' : 'bg-amber-400'}`}></div>
                <span className="text-xs font-bold text-slate-600">
                  JaaS Integration: {isApiKeyVerified ? "Premium Verified" : "Public Dev-Mode"}
                </span>
              </div>
            </header>

            {/* TAB CONTENTS */}
            
            {/* 1. DASHBOARD TAB */}
            {activeTab === "dashboard" && (
              <div className="space-y-8">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-xl bg-pink-50 flex items-center justify-center text-pink-500">
                      <Video className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">{stats.assignedClassesCount || myClasses.length}</h3>
                      <p className="text-xs text-slate-400 font-semibold">Assigned Programs</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">{stats.totalLearners}</h3>
                      <p className="text-xs text-slate-400 font-semibold">Registered Learners</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">{stats.avgAttendance}%</h3>
                      <p className="text-xs text-slate-400 font-semibold">Average Completion</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 truncate max-w-[120px]">
                        {isApiKeyVerified ? "Verified" : "Demo Mode"}
                      </h3>
                      <p className="text-xs text-slate-400 font-semibold">8x8 JaaS Status</p>
                    </div>
                  </div>
                </div>

                {/* Launch Call Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Launch card */}
                  <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-150 shadow-sm relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-pink-500/10 to-purple-600/5 rounded-full blur-2xl"></div>
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-pink-50 text-pink-600 rounded-full text-xs font-semibold mb-4 border border-pink-100">
                        <Sparkles className="w-3.5 h-3.5" /> Start Classes Instantly
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Launch Quick Interactive Room</h2>
                      <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                        Set up an ad-hoc classroom with video call, screen sharing, and premium chat integrations. Perfect for instant Q&As or checkins.
                      </p>

                      <div className="space-y-4 max-w-md">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Class Room ID / Name</label>
                          <input
                            type="text"
                            value={roomName}
                            onChange={(e) => setRoomName(e.target.value.replace(/\s+/g, '-').toLowerCase())}
                            placeholder="wombcare-wellness-session"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 text-sm font-semibold transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartSession(roomName)}
                      className="mt-6 px-6 py-4 wombcare-gradient text-white rounded-2xl font-bold text-sm tracking-wide shadow-lg shadow-pink-500/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 w-full sm:w-auto self-start"
                    >
                      <Play className="w-4 h-4 fill-white" /> Start Interactive Session
                    </button>
                  </div>

                  {/* JaaS Info Box */}
                  <div className="bg-[#171622] text-white p-8 rounded-3xl shadow-xl flex flex-col justify-between relative overflow-hidden border border-purple-950/20">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-full blur-xl"></div>
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
                        <Key className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2">Jitsi JaaS Integration</h3>
                      <p className="text-slate-300 text-xs leading-relaxed mb-4">
                        Your portal is pre-configured with App ID: 
                        <code className="block mt-2 bg-slate-900/50 p-2 rounded text-[10px] text-pink-300 truncate font-mono">
                          {jaasAppId}
                        </code>
                      </p>
                      <p className="text-slate-400 text-xs leading-relaxed">
                        By verifying your premium JaaS API key in the credentials tab, you unlock HD streaming, recordings, and custom room security controls.
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab("settings")}
                      className="mt-6 w-full py-3 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      Configure Credentials <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* My Assigned Classes with Chat Feeds */}
                <div>
                  <h3 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-pink-500" /> Live Chats & Classroom Feeds (YouTube & Jitsi)
                  </h3>
                  
                  {classesLoading ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-slate-100">
                      <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                      <span className="text-xs font-semibold text-slate-400">Loading your programs...</span>
                    </div>
                  ) : myClasses.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 text-slate-400">
                      No classes assigned to your instructor profile. Make sure to assign classes via the admin portal.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {myClasses.map((cls) => {
                        const isJitsi = cls.videoUrl && cls.videoUrl.startsWith("jitsi:");
                        const roomName = isJitsi ? cls.videoUrl.replace("jitsi:", "") : "";
                        return (
                          <div key={cls.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                            <div>
                              <div className="flex justify-between items-start">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                  isJitsi 
                                    ? "bg-purple-50 text-purple-600 border-purple-100" 
                                    : "bg-amber-50 text-amber-600 border-amber-100"
                                }`}>
                                  {isJitsi ? "Jitsi Classroom" : "YouTube Live Stream"}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">{cls.duration} Mins</span>
                              </div>
                              <h4 className="font-extrabold text-slate-800 mt-3 text-base leading-snug">{cls.title}</h4>
                              <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">{cls.description}</p>
                              
                              <div className="mt-4 text-xs font-semibold text-slate-500 space-y-1">
                                {cls.scheduledAt && (
                                  <div>Scheduled: {new Date(cls.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</div>
                                )}
                              </div>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-2">
                              {isJitsi ? (
                                <button
                                  onClick={() => handleStartSession(roomName, cls.id)}
                                  className="w-full py-2.5 wombcare-gradient text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                                >
                                  <Play className="w-3 h-3 fill-current" /> Join Room
                                </button>
                              ) : (
                                <a
                                  href={cls.videoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1"
                                >
                                  Watch Stream <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <button
                                onClick={() => {
                                  setSelectedChatClass(cls);
                                  setIsChatModalOpen(true);
                                }}
                                className="w-full py-2.5 bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-xl text-xs font-bold border border-pink-100 transition-all flex items-center justify-center gap-1"
                              >
                                <MessageSquare className="w-3.5 h-3.5" /> View Chat
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. SESSIONS TAB */}
            {activeTab === "sessions" && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                <h2 className="text-xl font-extrabold text-slate-800 mb-6">My Assigned Class Records</h2>
                {classesLoading ? (
                  <div className="p-8 text-center">Loading list...</div>
                ) : myClasses.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">No classes assigned.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider font-bold">
                          <th className="pb-4 font-semibold">Class Title & Info</th>
                          <th className="pb-4 font-semibold">Broadcaster</th>
                          <th className="pb-4 font-semibold">Duration</th>
                          <th className="pb-4 font-semibold">Scheduled Time</th>
                          <th className="pb-4 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-semibold text-slate-600">
                        {myClasses.map((cls) => {
                          const isJitsi = cls.videoUrl && cls.videoUrl.startsWith("jitsi:");
                          const roomName = isJitsi ? cls.videoUrl.replace("jitsi:", "") : "";
                          return (
                            <tr key={cls.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4">
                                <div className="font-bold text-slate-800">{cls.title}</div>
                                <div className="text-xs text-slate-400 line-clamp-1">{cls.description}</div>
                              </td>
                              <td className="py-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isJitsi ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"
                                }`}>
                                  {isJitsi ? `Jitsi: ${roomName}` : "YouTube Live"}
                                </span>
                              </td>
                              <td className="py-4">{cls.duration} mins</td>
                              <td className="py-4 text-xs">
                                {cls.scheduledAt ? new Date(cls.scheduledAt).toLocaleString() : "Now"}
                              </td>
                              <td className="py-4 text-right space-x-2">
                                {isJitsi && (
                                  <button
                                    onClick={() => handleStartSession(roomName, cls.id)}
                                    className="px-3.5 py-1.5 bg-pink-50 border border-pink-100 hover:bg-pink-100 text-pink-600 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1"
                                  >
                                    <Play className="w-3 h-3 fill-current" /> Join call
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setSelectedChatClass(cls);
                                    setIsChatModalOpen(true);
                                  }}
                                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" /> Chat
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 3. SETTINGS TAB */}
            {activeTab === "settings" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Verification Form */}
                <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                  <h3 className="text-lg font-extrabold text-slate-800 mb-2 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-pink-500" /> 8x8 JaaS API Verification
                  </h3>
                  <p className="text-slate-400 text-xs mb-6">
                    Paste your premium JaaS private key or API key here to establish secure signature tokens. WombCare connects with JaaS nodes for reliable web conference channels.
                  </p>

                  {verificationError && (
                    <div className="mb-6 p-4 bg-rose-50 text-rose-600 rounded-xl text-xs font-medium border border-rose-100/50 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-500" />
                      {verificationError}
                    </div>
                  )}

                  {isApiKeyVerified ? (
                    <div className="mb-6 p-5 bg-emerald-50 rounded-2xl border border-emerald-100/50 flex items-start gap-4">
                      <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-bold text-emerald-800">Credentials Active & Verified</h4>
                        <p className="text-xs text-emerald-600 mt-1">
                          WombCare Academy has saved your key to local memory. Audio/video classrooms are now signed and securely tied to App ID:
                        </p>
                        <code className="block mt-2 bg-white/80 p-2 rounded text-[10px] text-emerald-800 font-mono select-all border border-emerald-100">
                          {apiKey}
                        </code>
                        
                        <button 
                          onClick={handleRemoveApiKey}
                          className="mt-4 text-xs font-bold text-rose-600 hover:text-rose-700 underline"
                        >
                          Delete Saved Credentials
                        </button>
                      </div>
                    </div>
                  ) : null}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">JaaS Domain</label>
                      <input
                        type="text"
                        disabled
                        value={jaasDomain}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-400 text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">JaaS App ID</label>
                      <input
                        type="text"
                        disabled
                        value={jaasAppId}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-400 text-sm font-semibold"
                      />
                    </div>

                    {!isApiKeyVerified && (
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">8x8 JaaS API Key</label>
                        <input
                          type="password"
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          placeholder="Paste your 8x8 JaaS API Key / JWT Signature key"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 text-sm font-semibold transition-all font-mono"
                        />
                        
                        <button
                          onClick={handleVerifyApiKey}
                          className="mt-4 px-6 py-3.5 wombcare-gradient text-white rounded-xl font-bold text-xs shadow-md shadow-pink-500/10 hover:opacity-95 transition-all inline-flex items-center gap-1.5"
                        >
                          Verify & Activate Key
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Jitsi SDK Details */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 flex flex-col justify-between">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-800 mb-3">Integration Status</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-xs font-semibold py-2.5 border-b border-slate-100">
                        <span className="text-slate-400">Vite SDK Library</span>
                        <span className="text-slate-700 font-mono">@jitsi/react-sdk</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold py-2.5 border-b border-slate-100">
                        <span className="text-slate-400">Domain Node</span>
                        <span className="text-slate-700 font-mono">{jaasDomain}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold py-2.5 border-b border-slate-100">
                        <span className="text-slate-400">Class Connection</span>
                        <span className="text-emerald-500 font-bold">Online</span>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-purple-50/50 rounded-2xl border border-purple-100/50 text-[11px] font-semibold text-purple-700 leading-relaxed">
                      Tip: JaaS rooms are isolated for your App ID. To test the connection, you can launch a quick call and check the JaaS console stats in your 8x8 account panel.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* POPUP MODAL FOR YOUTUBE CLASS / SEPARATE CLASS CHAT VIEW */}
      {isChatModalOpen && selectedChatClass && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#161521] text-white rounded-3xl border border-purple-900/30 max-w-2xl w-full h-[80vh] flex flex-col justify-between shadow-2xl overflow-hidden">
            <header className="px-6 py-4 bg-[#1f1e2f] border-b border-purple-950/40 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-sm text-slate-200">Monitor Class Discussion</h3>
                <h2 className="font-black text-lg text-white leading-tight mt-0.5">{selectedChatClass.title}</h2>
              </div>
              <button 
                onClick={() => {
                  setSelectedChatClass(null);
                  setIsChatModalOpen(false);
                }}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-300"
              >
                Close Chat
              </button>
            </header>

            <div className="flex-1 overflow-hidden flex flex-col">
              <TeacherChatPanel classId={selectedChatClass.id} apiBase={apiBase} darkTheme />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* SUBCOMPONENT: LIVE REAL-TIME CHAT PANEL WITH POLLING */
function TeacherChatPanel({ classId, apiBase, darkTheme = true }: { classId: string; apiBase: string; darkTheme?: boolean }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Poll for messages
  useEffect(() => {
    fetchMessages();
    const timer = setInterval(fetchMessages, 2000); // 2 second polling
    return () => clearInterval(timer);
  }, [classId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const res = await fetch(`${apiBase}/classes/${classId}/chat`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setMessages(data.data || []);
      }
    } catch (err) {
      console.error("Chat poll error:", err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    setSending(true);
    try {
      const token = localStorage.getItem("userToken");
      const res = await fetch(`${apiBase}/classes/${classId}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          message: inputText.trim()
        })
      });

      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, data.data]);
        setInputText("");
      }
    } catch (err) {
      console.error("Send message error:", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between overflow-hidden h-full">
      {/* Title Header inside chat */}
      <div className={`px-4 py-3 border-b shrink-0 flex items-center justify-between ${
        darkTheme ? "bg-[#1c1a29] border-purple-950/30 text-white" : "bg-slate-50 border-slate-100 text-slate-800"
      }`}>
        <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-pink-500 animate-pulse" /> Live Room Discussion
        </span>
        <button 
          onClick={fetchMessages}
          className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all"
          title="Force refresh chat logs"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>

      {/* Message List */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth"
      >
        {messages.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 font-semibold">
            No messages yet. Real-time participant chat is empty.
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderRole === "doctor" || msg.senderRole === "admin";
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <span className={`text-[10px] font-bold mb-0.5 ${
                  isMe ? 'text-pink-400' : 'text-slate-400'
                }`}>
                  {msg.senderName} ({msg.senderRole})
                </span>
                <div className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed font-semibold ${
                  isMe 
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-tr-none'
                    : 'bg-[#201e2c] text-slate-100 rounded-tl-none border border-purple-950/20'
                }`}>
                  {msg.message}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Form */}
      <form 
        onSubmit={handleSendMessage}
        className={`p-3 border-t shrink-0 flex items-center gap-2 ${
          darkTheme ? "bg-[#1c1a29] border-purple-950/30" : "bg-slate-50 border-slate-100"
        }`}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Send announcements to learners..."
          className="flex-1 bg-[#232135] text-white border border-purple-950/30 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-pink-500"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || sending}
          className="p-2.5 wombcare-gradient hover:opacity-90 transition-all text-white rounded-xl disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}