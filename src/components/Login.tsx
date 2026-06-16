import { useState, useEffect } from 'react';
import { Mail, Lock, User, Phone, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (token: string, userData: any) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('Pregnancy Wellness');
  const [credentials, setCredentials] = useState('Yoga & Fitness Instructor');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle URL token auto-login if redirecting from main site
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    const urlEmail = params.get('email');
    
    if (urlToken && urlEmail) {
      setIsLoading(true);
      // Fetch user profile or simulate getting data from backend
      // In this setup, we can store it directly or verify
      localStorage.setItem('userToken', urlToken);
      
      const apiBase = (window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')
        ? 'http://localhost:8080'
        : 'https://womb-care-backend-76858014616.europe-west1.run.app') + '/api'; // fallback to production backend url

      fetch(`${apiBase}/doctors/profile`, {
        headers: {
          'Authorization': `Bearer ${urlToken}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          localStorage.setItem('userData', JSON.stringify(data.doctor));
          onLoginSuccess(urlToken, data.doctor);
        } else {
          // Fallback user data
          const mockUser = { name: 'Dr. Priya Sharma', email: urlEmail, id: 'temp-id', role: 'teacher' };
          localStorage.setItem('userData', JSON.stringify(mockUser));
          onLoginSuccess(urlToken, mockUser);
        }
      })
      .catch(() => {
        const mockUser = { name: 'Dr. Priya Sharma', email: urlEmail, id: 'temp-id', role: 'teacher' };
        localStorage.setItem('userData', JSON.stringify(mockUser));
        onLoginSuccess(urlToken, mockUser);
      })
      .finally(() => {
        setIsLoading(false);
      });
    }
  }, [onLoginSuccess]);

  const getApiBase = () => {
    return (window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')
      ? 'http://localhost:8080'
      : 'https://womb-care-backend-76858014616.europe-west1.run.app') + '/api'; // fallback
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`${getApiBase()}/doctors/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Invalid email or password');
        return;
      }

      if (data.role !== 'teacher' && data.role !== 'admin' && data.role !== 'doctor') {
        setError('Access Denied. Only registered teachers and staff can access this portal.');
        return;
      }

      localStorage.setItem('userToken', data.token);
      localStorage.setItem('userData', JSON.stringify(data.doctor));
      onLoginSuccess(data.token, data.doctor);
    } catch (err) {
      setError('Failed to connect to WombCare services. Make sure the backend is running.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`${getApiBase()}/doctors/signup-teacher`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          phone,
          specialization,
          credentials
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Signup failed. Please try again.');
        return;
      }

      setSuccessMsg('Account registered successfully! You can now sign in.');
      setIsLoginTab(true);
      // clear fields
      setName('');
      setPassword('');
      setPhone('');
    } catch (err) {
      setError('Connection failed. Please check your network or if backend is running.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#faf7fd]">
      {/* Left panel - Decorative info panel */}
      <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden wombcare-gradient text-white flex-col justify-between p-12 shadow-2xl">
        {/* Subtle background graphics */}
        <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-purple-500/30 blur-3xl"></div>
        
        <div className="relative z-10 flex items-center gap-3">
          <img src="/logo.png" alt="WombCare" className="h-10 object-contain" />
          <span className="font-bold tracking-wider text-xl font-heading">Academy</span>
        </div>

        <div className="relative z-10 my-auto space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm text-pink-200">
            <Sparkles className="w-4 h-4" /> Live Interactive Classes
          </div>
          <h2 className="text-4xl font-extrabold font-heading leading-tight">
            Empower Women's Health & Wellness Journeys
          </h2>
          <p className="text-white/80 leading-relaxed text-lg">
            Host secure prenatal training, hormone balancing workouts, PCOS management seminars, and nutrition workshops directly through our embedded high-fidelity classroom platform.
          </p>
        </div>

        <div className="relative z-10 text-xs text-white/50 border-t border-white/10 pt-6">
          © {new Date().getFullYear()} WombCare Inc. All rights reserved. Professional Wellness Classroom.
        </div>
      </div>

      {/* Right panel - Auth Forms */}
      <div className="col-span-12 lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12 md:p-16">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-purple-100/50">
          <div className="flex justify-center mb-6">
            <div className="inline-flex p-1 bg-purple-50 rounded-2xl border border-purple-100">
              <button
                onClick={() => { setIsLoginTab(true); setError(''); }}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  isLoginTab
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setIsLoginTab(false); setError(''); }}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  !isLoginTab
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Register as Teacher
              </button>
            </div>
          </div>

          <div className="text-center mb-8">
            <img src="/logo.png" alt="WombCare" className="h-12 mx-auto mb-4 object-contain" />
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
              {isLoginTab ? 'Teacher Portal' : 'Apply to Instruct'}
            </h1>
            <p className="text-slate-400 mt-1 text-sm">
              {isLoginTab ? 'Access your classes & Jitsi configurations' : 'Join as a wellness instructor'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 text-rose-600 rounded-2xl text-xs font-medium border border-rose-100/50 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-600 rounded-2xl text-xs font-medium border border-emerald-100/50 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              {successMsg}
            </div>
          )}

          {isLoginTab ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="instructor@wombcare.in"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl wombcare-gradient text-white font-bold text-sm tracking-wide shadow-lg shadow-pink-500/20 hover:opacity-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 group mt-6"
              >
                {isLoading ? 'Verifying Credentials...' : 'Access Dashboard'}
                {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </form>
          ) : (
            /* REGISTER AS TEACHER FORM */
            <form onSubmit={handleSignup} className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. Priya Sharma"
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@wombcare.in"
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Specialization</label>
                <input
                  type="text"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Hormonal Health, Yoga, Nutrition"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Credentials / Qualifications</label>
                <input
                  type="text"
                  required
                  value={credentials}
                  onChange={(e) => setCredentials(e.target.value)}
                  placeholder="e.g. M.Sc. Yoga Therapy, Certified Nutritionist"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white text-sm transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl wombcare-gradient text-white font-bold text-sm tracking-wide shadow-lg shadow-pink-500/20 hover:opacity-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
              >
                {isLoading ? 'Registering Teacher...' : 'Create Teacher Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
