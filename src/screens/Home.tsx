import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Clock, Droplets, User as UserIcon } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { User, Pond } from '../types';
import { cn } from '../lib/utils';

interface HomeProps {
  profile: User;
}

export default function Home({ profile }: HomeProps) {
  const [ponds, setPonds] = useState<Pond[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = dbService.subscribeToPonds(profile.id, (data) => {
      setPonds(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [profile.id]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
      {/* Header */}
      <div className="bg-blue-600 p-6 pt-12 text-white flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1 opacity-80">
            <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center">
              <Droplets className="w-3 h-3 text-white" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">AquaPrana</span>
          </div>
          <p className="text-xs opacity-70">Good morning, {profile.name.split(' ')[0]}</p>
          <h1 className="text-2xl font-bold">My Ponds</h1>
        </div>
        <button 
          onClick={() => navigate('/pond-setup')}
          className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span className="text-xs font-bold">Add Pond</span>
        </button>
      </div>

      {/* Pond List */}
      <div className="flex-1 p-4 space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
            <p className="text-sm">Loading ponds...</p>
          </div>
        ) : ponds.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center px-8">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Droplets className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-slate-900 font-bold mb-1">No ponds yet</h3>
            <p className="text-slate-500 text-sm mb-6">Start by adding your first pond to track your crop cycle.</p>
            <button 
              onClick={() => navigate('/pond-setup')}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-md active:scale-95 transition-all"
            >
              Add First Pond
            </button>
          </div>
        ) : (
          ponds.map((pond: any) => (
            <PondCard key={pond.id} pond={pond} />
          ))
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 pb-6">
        <button className="flex flex-col items-center gap-1 text-blue-600">
          <div className="w-12 h-1 bg-blue-600 rounded-full mb-1" />
          <Droplets className="w-6 h-6" />
          <span className="text-[10px] font-bold">Ponds</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <div className="w-12 h-1 bg-transparent rounded-full mb-1" />
          <Plus className="w-6 h-6" />
          <span className="text-[10px] font-bold">AquaGPT</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <div className="w-12 h-1 bg-transparent rounded-full mb-1" />
          <UserIcon className="w-6 h-6" />
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </div>
    </div>
  );
}

function PondCard({ pond }: any) {
  const navigate = useNavigate();
  const [activeCycle, setActiveCycle] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToActiveCycle(pond.id, setActiveCycle);
    return () => unsubscribe();
  }, [pond.id]);

  return (
    <div 
      onClick={() => navigate(`/pond/${pond.id}`)}
      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm active:scale-[0.98] transition-all cursor-pointer border-l-4 border-l-green-500"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-900">{pond.name}</h3>
          {activeCycle && (
            <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {activeCycle.species}
            </span>
          )}
        </div>
        <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
      </div>

      <div className="flex justify-between items-center mb-3">
        <div className="text-[10px] text-slate-500 font-medium">
          {activeCycle ? (
            <>Day {Math.floor((Date.now() - new Date(activeCycle.stocking_date).getTime()) / (1000 * 60 * 60 * 24)) + 1} · Ready in 43 days</>
          ) : (
            'No active cycle'
          )}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-slate-400">
          <Clock className="w-3 h-3" />
          <span>2h ago</span>
        </div>
      </div>

      <div className="h-px bg-slate-100 mb-3" />

      <div className="flex justify-between items-center">
        <div className="font-bold text-slate-900 text-sm">
          {activeCycle?.biomass_kg ? `${activeCycle.biomass_kg.toLocaleString()} kg` : '— kg'}
        </div>
        <div className="text-green-600 text-xs font-bold">
          {activeCycle?.survival_rate ? `${activeCycle.survival_rate}% survival` : '—% survival'}
        </div>
      </div>
    </div>
  );
}
