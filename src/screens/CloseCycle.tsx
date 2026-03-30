import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, AlertCircle, FileText, Download, Share2 } from 'lucide-react';
import { dbService } from '../lib/dbService';
import { CropCycle, PondLog } from '../types';
import { cn } from '../lib/utils';

export default function CloseCycle() {
  const { pondId } = useParams<{ pondId: string }>();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState<CropCycle | null>(null);
  const [logs, setLogs] = useState<PondLog[]>([]);
  const [step, setStep] = useState<'form' | 'generating' | 'report'>('form');
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    outcome: 'Successful' as 'Successful' | 'Failed',
    harvest_weight_kg: '',
    actual_harvest_date: new Date().toISOString().split('T')[0],
    failure_reason: '',
  });

  useEffect(() => {
    if (!pondId) return;
    const unsub = dbService.subscribeToActiveCycle(pondId, (c) => {
      setCycle(c);
      if (c) {
        const unsubLogs = dbService.subscribeToLogs(c.id, setLogs);
        return () => unsubLogs();
      }
    });
    return () => unsub();
  }, [pondId]);

  const handleClose = async () => {
    if (!cycle) return;
    setLoading(true);
    setStep('generating');
    
    // Simulate generation time for UX
    setTimeout(async () => {
      try {
        await dbService.closeCycle(cycle.id, {
          outcome: formData.outcome,
          harvest_weight_kg: parseFloat(formData.harvest_weight_kg),
          actual_harvest_date: formData.actual_harvest_date,
          failure_reason: formData.failure_reason,
        });
        setStep('report');
      } catch (error) {
        console.error('Close cycle error:', error);
        setStep('form');
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  if (!cycle) return null;

  if (step === 'generating') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-xl font-black text-slate-900 mb-2">Generating Cycle Report...</h2>
        <p className="text-slate-500 text-sm max-w-xs">We're compiling your water quality data and production outcomes into a PDF.</p>
      </div>
    );
  }

  if (step === 'report') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="bg-white border-b border-slate-200 p-4 pt-12 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <button onClick={() => navigate('/')} className="text-blue-600 flex items-center gap-1 font-bold text-sm">
            <ChevronLeft className="w-5 h-5" />
            Home
          </button>
          <h1 className="text-base font-black text-slate-900">Cycle Report</h1>
          <button className="text-blue-600">
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto pb-24">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 leading-none">AquaPrana</p>
                  <p className="text-xs font-black">Cycle Report</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] opacity-70">Pond 1 — East</p>
                <p className="text-[10px] opacity-70">28 Mar 2026</p>
              </div>
            </div>

            <div className="p-4 space-y-6">
              <section>
                <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">1. Cycle Summary</h4>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <div className="text-slate-400">Species: <span className="text-slate-900 font-bold">{cycle.species}</span></div>
                  <div className="text-slate-400">Duration: <span className="text-slate-900 font-bold">90 days</span></div>
                  <div className="text-slate-400">Outcome: <span className="text-green-600 font-bold">{formData.outcome}</span></div>
                </div>
              </section>

              <section>
                <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">2. Production Outcomes</h4>
                <div className="grid grid-cols-3 gap-2">
                  <ReportStat label="Harvest" value={`${formData.harvest_weight_kg}kg`} />
                  <ReportStat label="FCR" value="1.32" sub="Target ≤1.4" />
                  <ReportStat label="Survival" value="87%" />
                </div>
              </section>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <p className="text-[8px] text-slate-400 leading-relaxed">
                  Auto-generated from farmer-logged data in AquaPrana. Logs are locked after 24h and cannot be altered after cycle close.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0 flex gap-3">
          <button className="flex-[2] bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">
            <Download className="w-5 h-5" />
            Download PDF
          </button>
          <button className="flex-1 bg-blue-50 text-blue-600 py-4 rounded-xl font-bold border border-blue-100 flex items-center justify-center gap-2">
            <Share2 className="w-5 h-5" />
            Share
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-white border-b border-slate-200 p-4 pt-12 flex items-center sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="text-blue-600 mr-4">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-base font-black text-slate-900">Close Cycle</h1>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto pb-24">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm border-l-4 border-l-green-500">
          <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">Cycle Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <StatItem label="Species" value={cycle.species} />
            <StatItem label="Duration" value="90 days" />
            <StatItem label="Final FCR" value="1.32" color="text-green-600" />
            <StatItem label="Survival" value="87%" color="text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4">Harvest Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Outcome</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFormData({ ...formData, outcome: 'Successful' })}
                  className={cn(
                    "py-3 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2",
                    formData.outcome === 'Successful' ? "bg-green-50 border-green-500 text-green-600" : "bg-white border-slate-200 text-slate-400"
                  )}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Successful
                </button>
                <button
                  onClick={() => setFormData({ ...formData, outcome: 'Failed' })}
                  className={cn(
                    "py-3 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2",
                    formData.outcome === 'Failed' ? "bg-red-50 border-red-500 text-red-600" : "bg-white border-slate-200 text-slate-400"
                  )}
                >
                  <AlertCircle className="w-4 h-4" />
                  Failed
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Harvest Weight (kg)</label>
                <input
                  type="number"
                  value={formData.harvest_weight_kg}
                  onChange={(e) => setFormData({ ...formData, harvest_weight_kg: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="1,240"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Harvest Date</label>
                <input
                  type="date"
                  value={formData.actual_harvest_date}
                  onChange={(e) => setFormData({ ...formData, actual_harvest_date: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            {formData.outcome === 'Failed' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Failure Reason</label>
                <textarea
                  value={formData.failure_reason}
                  onChange={(e) => setFormData({ ...formData, failure_reason: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
                  placeholder="Describe what happened..."
                />
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100 border-dashed">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-blue-600">Cycle Report ready on close</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            PDF with full cycle data · share via WhatsApp, email, Files
          </p>
        </div>
      </div>

      <div className="p-4 bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0 space-y-3">
        <button
          onClick={handleClose}
          disabled={loading || !formData.harvest_weight_kg}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg active:scale-95 transition-all disabled:opacity-50"
        >
          Close Cycle & Download Report
        </button>
        <button
          onClick={() => navigate(-1)}
          className="w-full border border-blue-600 text-blue-600 py-3 rounded-xl font-bold active:scale-95 transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function ReportStat({ label, value, sub }: { label: string, value: string, sub?: string }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-center">
      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xs font-black text-slate-900">{value}</p>
      {sub && <p className="text-[6px] text-slate-400 mt-0.5">{sub}</p>}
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
