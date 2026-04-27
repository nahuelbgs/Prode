import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import MatchList from './components/MatchList';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import LoginScreen from './components/LoginScreen';
import { getMatches, getPredictions, savePrediction } from './services/matchService';
import { getCurrentUser, logout, onAuthStateChange } from './services/authService';
import { calculateTotalPoints } from './utils/scoring';
import './index.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [matches, setMatches] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [activeTab, setActiveTab] = useState('matches');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    // Guaranteed initial load: getCurrentUser uses getSession() (localStorage, no network lock)
    // so it never conflicts with Supabase's internal Web Lock.
    async function init() {
      try {
        const [user, m] = await Promise.all([getCurrentUser(), getMatches()]);
        if (cancelled) return;
        setMatches(m);
        setCurrentUser(user);
        if (user) {
          const p = await getPredictions(user.id);
          if (!cancelled) setPredictions(p);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();

    // Handles post-mount auth events: SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED.
    // INITIAL_SESSION is skipped in onAuthStateChange to avoid double-loading.
    const unsubscribe = onAuthStateChange(async (user) => {
      if (cancelled) return;
      setCurrentUser(user);
      if (user) {
        const p = await getPredictions(user.id);
        if (!cancelled) setPredictions(p);
      } else {
        setPredictions({});
        setActiveTab('matches');
      }
      if (window.location.hash.includes('access_token')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const handleLogin = useCallback(async (user) => {
    setCurrentUser(user);
    const p = await getPredictions(user.id);
    setPredictions(p);
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    // onAuthStateChange will clear currentUser/predictions/activeTab
  }, []);

  const handleSave = useCallback(async (matchId, goalsA, goalsB) => {
    if (!currentUser) return;
    const saved = await savePrediction(currentUser.id, matchId, goalsA, goalsB);
    setPredictions((prev) => ({ ...prev, [matchId]: saved }));
  }, [currentUser]);

  const { total: totalPoints } = calculateTotalPoints(predictions, matches);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Cargando...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Header
        totalPoints={totalPoints}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <main className="main-content">
        {activeTab === 'matches' && (
          <MatchList matches={matches} predictions={predictions} onSave={handleSave} />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard matches={matches} predictions={predictions} />
        )}
        {activeTab === 'leaderboard' && (
          <Leaderboard currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}
