import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Save, Droplets, Info } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { auth } from '../lib/firebase';
import { WATER_QUALITY_RANGES } from '../constants';
import { cn } from '../lib/utils';

export default function LogEntry() {
  const { pondId } = useParams<{ pondId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [cycleId, setCycleId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    do_mgl: '',
    ph: '',
    ammonia_mgl: '',
    temp_c: '',
    calcium_mgl: '',
    magnesium_mgl: '',
    feed_qty_kg: '',
    abw_g: '',
    mortality_count: '',
    treatment: '',
  });

  useEffect(() => {
    if (!pondId) return;
    const unsub = dbService.subscribeToActiveCycle(pondId, (c) => {
      if (c) setCycleId(c.id);
    });
    return () => unsub();
  }, [pondId]);

  const handleSave = async () => {
    if (!cycleId || !pondId) return;
    setLoading(true);
    try {
      const data: any = {
        cycle_id: cycleId,
        pond_id: pondId,
        observed_at: new Date().toISOString(),
        param_source: 'manual',
      };

      // Only add non-empty fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '') {
          data[key] = key === 'treatment' ? value : parseFloat(value as string);
        }
      });

      await dbService.createLog(data);
      navigate(`/pond/${pondId}`);
    } catch (error) {
      console.error('Log error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-4 pt-12 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="text-blue-600 flex items-center gap-1 font-bold text-sm">
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        <h1 className="text-base font-black text-slate-900">Daily Log</h1>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="text-blue-600 font-black text-sm disabled:opacity-50"
        >
          {loading ? '...' : 'Save'}
        </button>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto pb-24">
        {/* Water Quality Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center">
              <Droplets className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Water Quality</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <InputField 
              label="DO (mg/L)" 
              value={formData.do_mgl} 
              onChange={(v) => setFormData({ ...formData, do_mgl: v })} 
              range={WATER_QUALITY_RANGES.do}
            />
            <InputField 
              label="pH" 
              value={formData.ph} 
              onChange={(v) => setFormData({ ...formData, ph: v })} 
              range={WATER_QUALITY_RANGES.ph}
            />
            <InputField 
              label="Ammonia" 
              value={formData.ammonia_mgl} 
              onChange={(v) => setFormData({ ...formData, ammonia_mgl: v })} 
              range={WATER_QUALITY_RANGES.ammonia}
            />
            <InputField 
              label="Temp (°C)" 
              value={formData.temp_c} 
              onChange={(v) => setFormData({ ...formData, temp_c: v })} 
              range={WATER_QUALITY_RANGES.temp}
            />
            <InputField 
              label="Calcium" 
              value={formData.calcium_mgl} 
              onChange={(v) => setFormData({ ...formData, calcium_mgl: v })} 
              range={WATER_QUALITY_RANGES.calcium}
            />
            <InputField 
              label="Magnesium" 
              value={formData.magnesium_mgl} 
              onChange={(v) => setFormData({ ...formData, magnesium_mgl: v })} 
              range={WATER_QUALITY_RANGES.magnesium}
            />
          </div>

          <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-400 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>IoT device not connected. Manual entry active.</span>
          </div>
        </div>

        {/* Farm Management Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center">
              <Info className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Farm Management</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <InputField 
              label="Feed qty (kg)" 
              value={formData.feed_qty_kg} 
              onChange={(v) => setFormData({ ...formData, feed_qty_kg: v })} 
            />
            <InputField 
              label="ABW sample (g)" 
              value={formData.abw_g} 
              onChange={(v) => setFormData({ ...formData, abw_g: v })} 
            />
            <InputField 
              label="Mortality" 
              value={formData.mortality_count} 
              onChange={(v) => setFormData({ ...formData, mortality_count: v })} 
            />
            <div className="col-span-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Treatment Applied</label>
              <input
                type="text"
                value={formData.treatment}
                onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="e.g. Vitazyme 2L"
              />
            </div>
          </div>
        </div>

        {/* Biomass Preview */}
        <div className="bg-blue-600 rounded-2xl p-4 shadow-lg text-white flex justify-between items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Biomass (auto)</p>
            <p className="text-xl font-black">1,240 kg</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Running FCR</p>
            <p className="text-xl font-black">1.32</p>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="p-4 bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0">
        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Log Entry'}
        </button>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, range }: { label: string, value: string, onChange: (v: string) => void, range?: any }) {
  let statusColor = "border-slate-100";
  let statusIcon = "";

  if (value !== '' && range) {
    const v = parseFloat(value);
    const isCritical = (range.criticalMin && v < range.criticalMin) || (range.criticalMax && v > range.criticalMax);
    const isWarning = v < range.min || v > range.max;

    if (isCritical) {
      statusColor = "border-red-500 bg-red-50 text-red-600";
      statusIcon = "!";
    } else if (isWarning) {
      statusColor = "border-amber-500 bg-amber-50 text-amber-600";
      statusIcon = "⚠";
    }
  }

  return (
    <div>
      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{label}</label>
      <div className="relative">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all",
            statusColor
          )}
          placeholder="0.0"
        />
        {statusIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-xs">
            {statusIcon}
          </span>
        )}
      </div>
    </div>
  );
}
