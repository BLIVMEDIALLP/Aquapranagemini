import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Plus, Clock, FileText, TrendingUp, History, Settings } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { auth } from '../lib/firebase';
import { Pond, CropCycle, PondLog } from '../types';
import { WATER_QUALITY_RANGES } from '../constants';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { pondId } = useParams<{ pondId: string }>();
  const navigate = useNavigate();
  const [pond, setPond] = useState<Pond | null>(null);
  const [cycle, setCycle] = useState<CropCycle | null>(null);
  const [logs, setLogs] = useState<PondLog[]>([]);
  const [activeTab, setActiveTab] = useState<'logs' | 'trends' | 'cycles'>('logs');

  useEffect(() => {
    if (!pondId) return;
    
    const fetchPond = async () => {
      const p = await dbService.getPond(pondId);
      setPond(p as Pond);
    };
    fetchPond();

    const unsubCycle = dbService.subscribeToActiveCycle(pondId, (c) => {
      setCycle(c);
      if (c) {
        const unsubLogs = dbService.subscribeToLogs(c.id, setLogs);
        return () => unsubLogs();
      }
    });

    return () => unsubCycle();
  }, [pondId]);

  if (!pond || !cycle) return null;

  const lastLog = logs[0];
  const dayCount = Math.floor((Date.now() - new Date(cycle.stocking_date).getTime()) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 p-6 pt-12 text-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button onClick={() => navigate('/')} className="opacity-80">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold">{pond.name}</h1>
              <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                {cycle.species}
              </span>
            </div>
            <p className="text-xs text-blue-100 opacity-70">Day {dayCount} · Ready in 43–73 days</p>
          </div>
          <span className="bg-green-400 text-green-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Active
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Water Quality Tiles */}
        <section>
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Water Quality</h3>
          <div className="grid grid-cols-4 gap-2">
            <WQTile label="DO" value={lastLog?.do_mgl} unit="mg/L" range={WATER_QUALITY_RANGES.do} />
            <WQTile label="pH" value={lastLog?.ph} unit="" range={WATER_QUALITY_RANGES.ph} />
            <WQTile label="NH₃" value={lastLog?.ammonia_mgl} unit="mg/L" range={WATER_QUALITY_RANGES.ammonia} />
            <WQTile label="Temp" value={lastLog?.temp_c} unit="°C" range={WATER_QUALITY_RANGES.temp} />
            <WQTile label="Sal" value={lastLog?.salinity_ppt} unit="ppt" range={WATER_QUALITY_RANGES.salinity} />
            <WQTile label="Ca" value={lastLog?.calcium_mgl} unit="mg/L" range={WATER_QUALITY_RANGES.calcium} />
            <WQTile label="Mg" value={lastLog?.magnesium_mgl} unit="mg/L" range={WATER_QUALITY_RANGES.magnesium} />
            <WQTile label="K" value={lastLog?.potassium_mgl} unit="mg/L" range={WATER_QUALITY_RANGES.potassium} />
          </div>
        </section>

        {/* Biomass Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="grid grid-cols-3 gap-4">
            <StatItem label="ABW" value={lastLog?.abw_g ? `${lastLog.abw_g}g` : '—'} />
            <StatItem label="Biomass" value={lastLog?.biomass_kg ? `${lastLog.biomass_kg}kg` : '—'} />
            <StatItem label="Survival" value={cycle.survival_rate ? `${cycle.survival_rate}%` : '87%'} color="text-green-600" />
            <StatItem label="FCR" value={cycle.fcr ? cycle.fcr.toString() : '1.32'} color="text-green-600" />
            <StatItem label="Feed (kg)" value="1,638" />
            <StatItem label="Mortality" value="3,200" />
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex gap-3">
          <button 
            onClick={() => navigate(`/pond/${pondId}/log`)}
            className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Log Today
          </button>
          <div className="flex-1 bg-blue-50 text-blue-600 py-4 rounded-2xl font-bold flex flex-col items-center justify-center border border-blue-100">
            <span className="text-[10px] uppercase tracking-wider opacity-70">Last Log</span>
            <span className="text-sm">2h ago</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="flex border-b border-slate-100">
            <TabButton active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} label="Logs" icon={<FileText className="w-4 h-4" />} />
            <TabButton active={activeTab === 'trends'} onClick={() => navigate(`/pond/${pondId}/trends`)} label="Trends" icon={<TrendingUp className="w-4 h-4" />} />
            <TabButton active={activeTab === 'cycles'} onClick={() => navigate(`/pond/${pondId}/close`)} label="Close Cycle" icon={<Settings className="w-4 h-4" />} />
          </div>
          <div className="p-4 min-h-[200px]">
            {activeTab === 'logs' && (
              <div className="space-y-4">
                {logs.map((log) => (
                  <div key={log.id} className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {new Date(log.observed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(log.observed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {log.do_mgl && <div className="w-2 h-2 rounded-full bg-green-500" />}
                      {log.ph && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                      {log.feed_qty_kg && <div className="w-2 h-2 rounded-full bg-amber-500" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'trends' && (
              <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                <TrendingUp className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-xs">Tap "Trends" in header for full charts</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function WQTile({ label, value, unit, range }: { label: string, value?: number, unit: string, range: any }) {
  let colorClass = "bg-slate-100 text-slate-400";
  let dotClass = "bg-slate-300";

  if (value !== undefined) {
    const isCritical = (range.criticalMin && value < range.criticalMin) || (range.criticalMax && value > range.criticalMax);
    const isWarning = value < range.min || value > range.max;

    if (isCritical) {
      colorClass = "bg-red-50 text-red-600";
      dotClass = "bg-red-500";
    } else if (isWarning) {
      colorClass = "bg-blue-50 text-blue-600";
      dotClass = "bg-blue-500";
    } else {
      colorClass = "bg-green-50 text-green-600";
      dotClass = "bg-green-500";
    }
  }

  return (
    <div className={cn("rounded-xl p-2 flex flex-col justify-between aspect-square transition-colors", colorClass)}>
      <div className="flex justify-between items-start">
        <span className="text-[8px] font-bold uppercase tracking-wider opacity-70">{label}</span>
        <div className={cn("w-1.5 h-1.5 rounded-full", dotClass)} />
      </div>
      <div>
        <div className="text-sm font-black leading-none">{value ?? '—'}</div>
        <div className="text-[7px] font-bold opacity-60">{unit}</div>
      </div>
    </div>
  );
}

function StatItem({ label, value, color = "text-slate-900" }: { label: string, value: string, color?: string }) {
  return (
    <div>
      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">{label}</p>
      <p className={cn("text-xs font-black", color)}>{value}</p>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 py-3 flex flex-col items-center gap-1 transition-all border-b-2",
        active ? "text-blue-600 border-blue-600 bg-blue-50/30" : "text-slate-400 border-transparent"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );
}
