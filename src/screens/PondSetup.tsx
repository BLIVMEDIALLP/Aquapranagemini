import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Droplets } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { auth } from '../lib/firebase';
import { SPECIES_LIST } from '../constants';

export default function PondSetup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [pondData, setPondData] = useState({
    name: '',
    area_acres: '',
    depth_ft: '',
  });
  const [cycleData, setCycleData] = useState({
    species: 'Vannamei',
    stocking_density: '',
    stocking_date: new Date().toISOString().split('T')[0],
  });

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const pondId = await dbService.createPond({
        user_id: auth.currentUser.uid,
        name: pondData.name,
        area_acres: parseFloat(pondData.area_acres),
        depth_ft: parseFloat(pondData.depth_ft),
      });

      if (pondId) {
        const speciesInfo = SPECIES_LIST.find(s => s.name === cycleData.species);
        const stockingDate = new Date(cycleData.stocking_date);
        
        const harvest_window_start = new Date(stockingDate);
        harvest_window_start.setDate(harvest_window_start.getDate() + (speciesInfo?.minDays || 90));
        
        const harvest_window_end = new Date(stockingDate);
        harvest_window_end.setDate(harvest_window_end.getDate() + (speciesInfo?.maxDays || 120));

        await dbService.createCycle({
          pond_id: pondId,
          species: cycleData.species,
          stocking_density: parseFloat(cycleData.stocking_density),
          stocking_date: cycleData.stocking_date,
          harvest_window_start: harvest_window_start.toISOString().split('T')[0],
          harvest_window_end: harvest_window_end.toISOString().split('T')[0],
        });

        navigate(`/pond/${pondId}`);
      }
    } catch (error) {
      console.error('Setup error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 p-6 pt-12 text-white">
        <button onClick={() => navigate(-1)} className="mb-4 opacity-80">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2 mb-1 opacity-80">
          <Droplets className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-wider">AquaPrana</span>
        </div>
        <h1 className="text-2xl font-bold">Set up your first pond</h1>
        <p className="text-xs text-blue-100 opacity-70">Pond details and first crop cycle</p>
      </div>

      {/* Form */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-4">Pond Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Pond Name</label>
              <input
                type="text"
                value={pondData.name}
                onChange={(e) => setPondData({ ...pondData, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="e.g. Pond 1 — East"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Area (acres)</label>
                <input
                  type="number"
                  value={pondData.area_acres}
                  onChange={(e) => setPondData({ ...pondData, area_acres: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="2.5"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Depth (ft)</label>
                <input
                  type="number"
                  value={pondData.depth_ft}
                  onChange={(e) => setPondData({ ...pondData, depth_ft: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="4.0"
                />
              </div>
            </div>
            <button className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-xs font-bold active:scale-95 transition-all">
              <MapPin className="w-4 h-4" />
              Capture GPS
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-4">Crop Cycle</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Species</label>
              <select
                value={cycleData.species}
                onChange={(e) => setCycleData({ ...cycleData, species: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
              >
                {SPECIES_LIST.map(s => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Stocking Density</label>
                <input
                  type="number"
                  value={cycleData.stocking_density}
                  onChange={(e) => setCycleData({ ...cycleData, stocking_density: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="60"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Stocking Date</label>
                <input
                  type="date"
                  value={cycleData.stocking_date}
                  onChange={(e) => setCycleData({ ...cycleData, stocking_date: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="bg-green-50 rounded-xl p-3 border border-green-100">
              <p className="text-[10px] text-slate-500 font-medium mb-1 uppercase tracking-wider">Harvest Window (auto)</p>
              <p className="text-green-600 font-bold text-sm">26 Jun – 26 Jul 2026</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="p-4 bg-white border-t border-slate-200">
        <button
          onClick={handleSave}
          disabled={loading || !pondData.name}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Pond & Start Cycle →'}
        </button>
      </div>
    </div>
  );
}
