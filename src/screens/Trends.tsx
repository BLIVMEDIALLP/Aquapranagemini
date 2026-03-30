import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Download, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';
import { dbService } from '../lib/dbService';
import { PondLog } from '../types';
import { WATER_QUALITY_RANGES } from '../constants';
import { cn } from '../lib/utils';

export default function Trends() {
  const { pondId } = useParams<{ pondId: string }>();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<PondLog[]>([]);
  const [timeRange, setTimeRange] = useState<7 | 14 | 30>(7);
  const [cycleId, setCycleId] = useState<string | null>(null);

  useEffect(() => {
    if (!pondId) return;
    const unsub = dbService.subscribeToActiveCycle(pondId, (c) => {
      if (c) {
        setCycleId(c.id);
        const unsubLogs = dbService.subscribeToLogs(c.id, (data) => {
          // Recharts expects chronological order
          setLogs([...data].reverse());
        });
        return () => unsubLogs();
      }
    });
    return () => unsub();
  }, [pondId]);

  const chartData = logs.map(log => ({
    date: new Date(log.observed_at).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    do: log.do_mgl,
    ph: log.ph,
    ammonia: log.ammonia_mgl,
    temp: log.temp_c,
  }));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-4 pt-12 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="text-blue-600 flex items-center gap-1 font-bold text-sm">
          <ChevronLeft className="w-5 h-5" />
          Pond 1
        </button>
        <h1 className="text-base font-black text-slate-900">Trends</h1>
        <button className="text-blue-600 opacity-50">
          <Download className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto">
        {/* Time Range Toggle */}
        <div className="flex bg-blue-50 rounded-xl p-1 border border-blue-100">
          {[7, 14, 30].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range as any)}
              className={cn(
                "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                timeRange === range ? "bg-blue-600 text-white shadow-sm" : "text-slate-500"
              )}
            >
              {range}D
            </button>
          ))}
        </div>

        {/* Charts */}
        <TrendChart 
          title="DO (mg/L)" 
          data={chartData} 
          dataKey="do" 
          color="#27ae60" 
          range={WATER_QUALITY_RANGES.do} 
        />
        <TrendChart 
          title="Ammonia (mg/L)" 
          data={chartData} 
          dataKey="ammonia" 
          color="#e74c3c" 
          range={WATER_QUALITY_RANGES.ammonia} 
        />
        <TrendChart 
          title="pH" 
          data={chartData} 
          dataKey="ph" 
          color="#1E7AB8" 
          range={WATER_QUALITY_RANGES.ph} 
        />
      </div>
    </div>
  );
}

function TrendChart({ title, data, dataKey, color, range }: { title: string, data: any[], dataKey: string, color: string, range: any }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs font-black text-slate-900">{title}</h3>
        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
          Safe: {range.min}–{range.max}
        </span>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="date" 
              fontSize={8} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: '#94a3b8', fontWeight: 600 }}
            />
            <YAxis 
              fontSize={8} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: '#94a3b8', fontWeight: 600 }}
              domain={[range.criticalMin || 0, range.criticalMax || 'auto']}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '10px' }}
            />
            <ReferenceArea 
              y1={range.min} 
              y2={range.max} 
              fill={color} 
              fillOpacity={0.05} 
              {...({} as any)}
            />
            <Line 
              type="monotone" 
              dataKey={dataKey} 
              stroke={color} 
              strokeWidth={3} 
              dot={{ r: 4, fill: color, strokeWidth: 0 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
