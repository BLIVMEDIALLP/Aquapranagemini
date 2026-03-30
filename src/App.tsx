import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { dbService } from './lib/dbService';
import { User } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';

// Screens (to be implemented)
import Onboarding from './screens/Onboarding';
import Home from './screens/Home';
import PondSetup from './screens/PondSetup';
import Dashboard from './screens/Dashboard';
import LogEntry from './screens/LogEntry';
import Trends from './screens/Trends';
import CloseCycle from './screens/CloseCycle';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userProfile = await dbService.getUser(firebaseUser.uid);
        setProfile(userProfile as User);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-600">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white font-semibold">AquaPassbook</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route 
            path="/onboarding" 
            element={user && profile ? <Navigate to="/" /> : <Onboarding onProfileCreated={setProfile} />} 
          />
          <Route 
            path="/" 
            element={!user || !profile ? <Navigate to="/onboarding" /> : <Home profile={profile} />} 
          />
          <Route 
            path="/pond-setup" 
            element={!user || !profile ? <Navigate to="/onboarding" /> : <PondSetup />} 
          />
          <Route 
            path="/pond/:pondId" 
            element={!user || !profile ? <Navigate to="/onboarding" /> : <Dashboard />} 
          />
          <Route 
            path="/pond/:pondId/log" 
            element={!user || !profile ? <Navigate to="/onboarding" /> : <LogEntry />} 
          />
          <Route 
            path="/pond/:pondId/trends" 
            element={!user || !profile ? <Navigate to="/onboarding" /> : <Trends />} 
          />
          <Route 
            path="/pond/:pondId/close" 
            element={!user || !profile ? <Navigate to="/onboarding" /> : <CloseCycle />} 
          />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

