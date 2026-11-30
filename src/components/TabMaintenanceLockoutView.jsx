import React from "react";
import { Wrench, AlertTriangle, ShieldAlert, ArrowLeft, RefreshCw, CheckCircle2, Sliders } from "lucide-react";
import { toggleTabMaintenance } from "../lib/maintenanceStorage";

export default function TabMaintenanceLockoutView({
  tabId,
  moduleTitle,
  maintenanceInfo,
  onNavigateHome,
  onNavigateComm,
  isHRMD = false,
  onOpenController
}) {
  const formattedStarted = maintenanceInfo?.startedAt
    ? new Date(maintenanceInfo.startedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "Recently";

  const handleEndMaintenance = () => {
    toggleTabMaintenance(tabId, false, {
      reason: "Maintenance finalized and tested by HR Administrator.",
      toggledBy: "HR Administrator"
    });
  };

  return (
    <div className="min-h-[520px] w-full flex flex-col items-center justify-center p-6 bg-slate-50/60 rounded-3xl border border-slate-200/80 my-4 text-center">
      {/* Administrator Override Warning Bar */}
      {isHRMD && (
        <div className="w-full max-w-2xl mb-8 p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900">
                Administrator Maintenance Mode Active
              </p>
              <p className="text-[11px] text-amber-700 leading-tight">
                Standard users are locked out from this tab. You have administrative override.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleEndMaintenance}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 size={13} />
              <span>End Maintenance & Restore</span>
            </button>
            {onOpenController && (
              <button
                type="button"
                onClick={onOpenController}
                className="p-1.5 rounded-xl border border-amber-300 bg-white text-amber-800 hover:bg-amber-50 transition cursor-pointer"
                title="Open Maintenance Controller"
              >
                <Sliders size={14} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Lockout Graphic */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-3xl bg-amber-100/90 border border-amber-200/80 flex items-center justify-center text-amber-600 shadow-sm mx-auto">
          <Wrench size={38} className="animate-pulse" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-slate-900 text-amber-400 border-2 border-white flex items-center justify-center shadow-xs">
          <ShieldAlert size={14} />
        </div>
      </div>

      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wider mb-2">
        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
        <span>Module Temporarily Under Maintenance</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight max-w-md">
        {moduleTitle || "This Module"} is Currently Offline
      </h2>

      <p className="text-xs sm:text-sm text-slate-500 max-w-lg mt-2 leading-relaxed">
        The HR Administrator is currently performing scheduled system enhancements and maintenance on this section. Access is paused for the meantime to prevent data inconsistency.
      </p>

      {/* Maintenance Details Box */}
      <div className="mt-6 w-full max-w-md bg-white border border-slate-200 rounded-2xl p-4 text-left shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Maintenance Started:</span>
          <span className="font-mono text-slate-700 font-semibold">{formattedStarted}</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Authorized By:</span>
          <span className="text-slate-800 font-bold">{maintenanceInfo?.toggledBy || "HR Administrator"}</span>
        </div>

        {maintenanceInfo?.reason && (
          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-0.5">
              Reason / Administrator Notice:
            </span>
            <p className="text-xs text-slate-700 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              &quot;{maintenanceInfo.reason}&quot;
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onNavigateHome && (
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Return to Workspace Home</span>
          </button>
        )}

        {onNavigateComm && (
          <button
            type="button"
            onClick={onNavigateComm}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer"
          >
            <span>Go to Company Bulletin</span>
          </button>
        )}
      </div>

      <p className="text-[11px] text-slate-400 mt-6 flex items-center gap-1.5">
        <RefreshCw size={12} className="animate-spin text-slate-300" />
        <span>You will receive an in-app notification once maintenance is complete.</span>
      </p>
    </div>
  );
}
