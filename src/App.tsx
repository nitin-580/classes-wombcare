import { useState, useEffect } from "react";
import Login from "./components/Login";
import Teacher from "./pages/Teacher";

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage on load
    const savedToken = localStorage.getItem("userToken");
    const savedUser = localStorage.getItem("userData");
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUserData(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = (newToken: string, newUserData: any) => {
    setToken(newToken);
    setUserData(newUserData);
    
    // Clear URL parameters if any so refresh doesn't trigger state resetting
    if (window.history.pushState) {
      const newurl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.pushState({path:newurl}, '', newurl);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    setToken(null);
    setUserData(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf7fd]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-slate-500">Checking credentials...</p>
        </div>
      </div>
    );
  }

  if (!token || !userData) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return <Teacher userData={userData} onLogout={handleLogout} />;
}

export default App;