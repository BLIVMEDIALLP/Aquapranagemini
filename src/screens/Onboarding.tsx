import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { dbService } from '../lib/dbService';
import { STATES_DISTRICTS } from '../constants';
import { User } from '../types';
import { LogIn } from 'lucide-react';

interface OnboardingProps {
  onProfileCreated: (profile: User) => void;
}

export default function Onboarding({ onProfileCreated }: OnboardingProps) {
  const [step, setStep] = useState<'auth' | 'profile'>('auth');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    state: '',
    district: '',
    language: 'English' as const,
  });

  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const existingProfile = await dbService.getUser(result.user.uid);
      
      if (existingProfile) {
        onProfileCreated(existingProfile as User);
        navigate('/');
      } else {
        setStep('profile');
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const profileData = {
        ...formData,
        role: 'farmer' as const,
        phone: auth.currentUser.phoneNumber || 'Not provided',
      };
      await dbService.createUser(auth.currentUser.uid, profileData);
      const newProfile = await dbService.getUser(auth.currentUser.uid);
      onProfileCreated(newProfile as User);
      navigate('/');
    } catch (error) {
      console.error('Profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'auth') {
    return (
      <div className="min-h-screen bg-white flex flex-col p-6">
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
            <img 
              src="https://ais-dev-fcu72enhn6mcs7zbytwii6-27051894758.asia-east1.run.app/logo.png" 
              alt="AquaPrana" 
              className="w-16 h-16 object-contain brightness-0 invert"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/aqua/200';
              }}
            />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">AquaPassbook</h1>
          <p className="text-slate-500 text-center mb-12">Life force for your ponds</p>
          
          <div className="w-full max-w-sm space-y-4">
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-md active:scale-95 transition-all disabled:opacity-50"
            >
              <LogIn className="w-5 h-5" />
              {loading ? 'Signing in...' : 'Sign in with Google'}
            </button>
            <p className="text-xs text-slate-400 text-center px-8">
              By continuing you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-blue-600 p-8 pt-12 text-white">
        <h2 className="text-2xl font-bold mb-1">Complete Profile</h2>
        <p className="text-blue-100 text-sm opacity-80">Tell us a bit about your farm</p>
      </div>

      <form onSubmit={handleProfileSubmit} className="flex-1 p-6 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="e.g. Ravi Kumar"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">State</label>
              <select
                required
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value, district: '' })}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
              >
                <option value="">Select State</option>
                {Object.keys(STATES_DISTRICTS).map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">District</label>
              <select
                required
                disabled={!formData.state}
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none appearance-none disabled:opacity-50"
              >
                <option value="">Select District</option>
                {formData.state && STATES_DISTRICTS[formData.state].map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Preferred Language</label>
            <div className="grid grid-cols-3 gap-2">
              {['Telugu', 'Hindi', 'English'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setFormData({ ...formData, language: lang as any })}
                  className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                    formData.language === lang 
                      ? 'bg-blue-600 border-blue-600 text-white' 
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-50 mt-auto"
        >
          {loading ? 'Saving...' : 'Get Started'}
        </button>
      </form>
    </div>
  );
}
