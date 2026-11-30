import React, { useState } from "react";
import { CheckCircle2, Sparkles, X, ShieldCheck, ArrowRight, Clock, Info } from "lucide-react";
import { dismissRestoredNotice } from "../lib/maintenanceStorage";

export default function MaintenanceCompletedModal({
  isOpen,
  onClose,
  tabId,
  moduleTitle,
  restoredInfo
}) {
  const [dontShowAgain, setDontShowAgain] = useState(true);

  if (!isOpen) return null;

  const handleDismiss = () => {
    if (dontShowAgain && tabId && restoredInfo?.restoredAt) {
      dismissRestoredNotice(tabId, restoredInfo.restoredAt);
    }
    onClose();
  };

  const formattedDate = restoredInfo?.restoredAt
    ? new Date(restoredInfo.restoredAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "Just now";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
        {/* Top Decorative Header */}
        <div className="relative bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-6 text-white text-center overflow-hidden">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-28 h-28 rounded-full bg-white/10 blur-xl"></div>
          <div className="absolute bottom-0 left-0 -ml-6 -mb-6 w-24 h-24 rounded-full bg-emerald-400/20 blur-lg"></div>

          <button
            type="button"
            onClick={handleDismiss}
            className="absolute top-4 right-4 text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>

          <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 border border-white/20 shadow-lg mb-3">
            <CheckCircle2 size={32} className="text-emerald-300" />
            <Sparkles size={16} className="absolute -top-1 -right-1 text-amber-300 animate-pulse" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-[11px] font-bold tracking-wider uppercase text-emerald-200 mb-1">
            <ShieldCheck size={13} />
            <span>Maintenance Concluded</span>
          </div>

          <h3 className="text-lg font-black tracking-tight text-white">
            System Maintenance Completed
          </h3>
          <p className="text-xs text-emerald-100/90 mt-1 max-w-xs mx-auto">
            {moduleTitle || "This module"} is now fully restored and ready for use.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Info size={14} className="text-teal-600" />
                <span>Restored Module:</span>
              </span>
              <span className="text-slate-900 font-semibold">{moduleTitle}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Clock size={14} className="text-slate-400" />
                <span>Restored At:</span>
              </span>
              <span className="font-mono text-[11px] text-slate-700">{formattedDate}</span>
            </div>

            {restoredInfo?.reason && (
              <div className="pt-2 border-t border-slate-200/60 text-xs text-slate-600 space-y-0.5">
                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">Maintenance Notes:</span>
                <p className="italic text-slate-700 leading-relaxed font-sans">{restoredInfo.reason}</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 px-1">
            <input
              type="checkbox"
              id="dontShowAgainCheck"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
            />
            <label htmlFor="dontShowAgainCheck" className="text-xs text-slate-600 cursor-pointer select-none">
              Don&apos;t show this update notice again for this module
            </label>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Acknowledge & Proceed</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
