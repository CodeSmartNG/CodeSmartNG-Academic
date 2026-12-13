import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // ── SAS: Active Track State ────────────────────────────────
  // Start with whatever was saved in localStorage, or null
  const [activeTrack, setActiveTrack] = useState(
    localStorage.getItem("csn_active_track") || null
  );
  
  // ── We store the school object so we can validate tracks ──
  const [school, setSchool] = useState(null);

  // ── Fetch user + school on mount ───────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("csn_token");
    const cachedUser = localStorage.getItem("csn_user");

    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch {
        localStorage.removeItem("csn_user");
      }
    }

    if (!token) {
      setLoading(false);
      return;
    }

    Promise.all([
      api.get("/auth/me"),
      api.get("/schools/mine").catch(() => ({ data: { data: { school: null } } })),
    ])
      .then(([meRes, schoolRes]) => {
        const fetchedUser = meRes.data.data.user;
        const fetchedSchool = schoolRes.data?.data?.school || null;
        
        setUser(fetchedUser);
        setSchool(fetchedSchool);
        localStorage.setItem("csn_user", JSON.stringify(fetchedUser));

        // ── Validate & correct activeTrack ──────────────────
        if (fetchedSchool?.tracks?.length) {
          const savedTrack = localStorage.getItem("csn_active_track");
          const validTracks = fetchedSchool.tracks;
          
          // If saved track is valid → keep it
          // If not saved or invalid → use first available track
          const correctTrack = validTracks.includes(savedTrack)
            ? savedTrack
            : validTracks[0];
          
          setActiveTrack(correctTrack);
          localStorage.setItem("csn_active_track", correctTrack);
        }
      })
      .catch(() => {
        localStorage.removeItem("csn_token");
        localStorage.removeItem("csn_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // ── Update active track (validates against school tracks) ──
  const changeTrack = (track) => {
    // If school data is available, validate the track exists
    if (school?.tracks && !school.tracks.includes(track)) {
      console.warn(`Invalid track "${track}" — school only has:`, school.tracks);
      return;
    }
    setActiveTrack(track);
    localStorage.setItem("csn_active_track", track);
  };

  const login = async (email, password, schoolSlug) => {
    try {
      const response = await api.post("/auth/login", { email, password, schoolSlug });
      
      const backendData = response.data.data; 

      if (!backendData || !backendData.token) {
        throw new Error("Token missing from backend response");
      }

      localStorage.setItem("csn_token", backendData.token);
      localStorage.setItem("csn_user", JSON.stringify(backendData.user));
      setUser(backendData.user);
      
      // ── After login, immediately fetch school tracks ───────
      try {
        const schoolRes = await api.get("/schools/mine");
        const fetchedSchool = schoolRes.data?.data?.school;
        setSchool(fetchedSchool);
        
        // Determine correct default track
        if (fetchedSchool?.tracks?.length) {
          const savedTrack = localStorage.getItem("csn_active_track");
          const validTracks = fetchedSchool.tracks;
          const correctTrack = validTracks.includes(savedTrack)
            ? savedTrack
            : validTracks[0];
          
          setActiveTrack(correctTrack);
          localStorage.setItem("csn_active_track", correctTrack);
        }
      } catch (err) {
        console.warn("Could not fetch school tracks after login:", err);
      }
      
      return backendData.user;
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("csn_token");
    localStorage.removeItem("csn_user");
    localStorage.removeItem("csn_active_track");
    setUser(null);
    setSchool(null);
    setActiveTrack(null);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        setUser, 
        school,        // 👈 Export school so components can use it
        login, 
        logout, 
        loading,
        activeTrack,
        changeTrack
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
