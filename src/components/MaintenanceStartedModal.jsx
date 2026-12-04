import React from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, ArrowRight, Clock, ShieldAlert, Wrench, X } from "lucide-react";

export default function MaintenanceStartedModal({
  isOpen,
  onClose,
  onNavigateHome,
  moduleTitle,
  maintenanceInfo
}) {
  if (!isOpen || typeof document === "undefined") return null;

  const formattedStarted = maintenanceInfo?.startedAt
    ? new Date(maintenanceInfo.startedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "Just now";

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-10 sm:pt-16 p-4 bg-slate-950/65 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-started-title"
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-300/50 bg-white shadow-2xl"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-amber-600 to-slate-900 px-6 py-5 text-center text-white">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10 blur-xl" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-1 text-white/75 transition hover:bg-white/10 hover:text-white"
            title="Close maintenance notice"
          >
            <X size={18} />
          </button>

          <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg">
            <Wrench size={30} className="animate-pulse" />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/40 bg-slate-950/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-100">
            <ShieldAlert size={13} />
            <span>Maintenance Active</span>
          </div>

          <h3 id="maintenance-started-title" className="mt-2 text-lg font-black tracking-tight">
            {moduleTitle || "This module"} is temporarily unavailable
          </h3>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-center text-xs leading-relaxed text-slate-600">
            The HR Administrator has temporarily paused this module to prevent data inconsistency while updates are being applied.
          </p>

          <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Clock size={14} />
                Started
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-700">{formattedStarted}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-500">
                <ShieldAlert size={14} />
                Authorized by
              </span>
              <span className="font-bold text-slate-800">{maintenanceInfo?.toggledBy || "HR Administrator"}</span>
            </div>
            {maintenanceInfo?.reason && (
              <div className="border-t border-slate-200 pt-3">
                <span className="mb-1 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-700">
                  <AlertTriangle size={12} />
                  Maintenance reason
                </span>
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs italic leading-relaxed text-slate-700">
                  {maintenanceInfo.reason}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigateHome?.();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-md transition hover:bg-slate-800"
          >
            <span>Return to Workspace Home</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
