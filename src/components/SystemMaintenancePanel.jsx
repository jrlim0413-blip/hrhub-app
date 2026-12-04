import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Wrench,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  Bell,
  Sliders,
  Layers,
  FileText,
  Users,
  MapPin,
  DollarSign,
  BarChart3,
  BookOpen,
  Calendar,
  Headphones,
  Laptop,
  Wallet,
  Megaphone,
  Lightbulb,
  Trophy,
  BarChart2,
  Video,
  CloudRain,
  Calculator,
  Coins,
  Receipt,
  FileCheck,
  UserCheck,
  ShieldCheck,
  Activity,
  X,
  ArrowUpRight
} from "lucide-react";
import {
  SYSTEM_MODULES_CATALOG,
  getMaintenanceRegistry,
  toggleTabMaintenance,
  fetchMaintenanceFromCloud,
  subscribeToMaintenanceLive
} from "../lib/maintenanceStorage";

const ICON_MAP = {
  Layers,
  AlertOctagon: ShieldAlert,
  FileText,
  FileCheck,
  MapPin,
  UserCheck,
  DollarSign,
  BarChart3,
  Calculator,
  Coins,
  Receipt,
  BookOpen,
  Video,
  CloudRain,
  ShieldCheck,
  Activity,
  Megaphone,
  Users,
  Calendar,
  Headphones,
  Laptop,
  Wallet,
  Lightbulb,
  Trophy,
  BarChart2,
  Wrench
};

export default function SystemMaintenancePanel({
  onClose,
  currentUser = null,
  onNavigateToTab = null
}) {
  const [registry, setRegistry] = useState(() => getMaintenanceRegistry());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [pendingToggleModule, setPendingToggleModule] = useState(null);
  const [maintenanceReason, setMaintenanceReason] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    fetchMaintenanceFromCloud().then((cloudReg) => {
      if (cloudReg) setRegistry(cloudReg);
    });

    const handleMaintenanceUpdate = (e) => {
      if (e.detail) setRegistry(e.detail);
    };

    const unsubscribeMaintenanceLive = subscribeToMaintenanceLive((nextRegistry) => {
      setRegistry(nextRegistry);
    });

    window.addEventListener("hrhub_maintenance_changed", handleMaintenanceUpdate);
    return () => {
      unsubscribeMaintenanceLive();
      window.removeEventListener("hrhub_maintenance_changed", handleMaintenanceUpdate);
    };
  }, []);

  const stats = useMemo(() => {
    const total = SYSTEM_MODULES_CATALOG.length;
    const maintenanceCount = Object.values(registry.maintenance || {}).filter((m) => m?.isUnderMaintenance).length;
    const restoredCount = Object.keys(registry.recentlyRestored || {}).length;
    const operationalCount = total - maintenanceCount;

    return { total, maintenanceCount, operationalCount, restoredCount };
  }, [registry]);

  const filteredModules = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return SYSTEM_MODULES_CATALOG.filter((mod) => {
      const isMaint = Boolean(registry.maintenance && registry.maintenance[mod.id]?.isUnderMaintenance);

      if (selectedFilter === "workspace" && mod.category !== "workspace") return false;
      if (selectedFilter === "communication" && mod.category !== "communication") return false;
      if (selectedFilter === "maintenance" && !isMaint) return false;
      if (selectedFilter === "operational" && isMaint) return false;

      if (!query) return true;
      return (
        mod.title.toLowerCase().includes(query) ||
        mod.id.toLowerCase().includes(query) ||
        mod.description.toLowerCase().includes(query) ||
        mod.group.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, selectedFilter, registry]);

  const handleInitiateToggle = (mod) => {
    const isCurrentlyMaint = Boolean(registry.maintenance && registry.maintenance[mod.id]?.isUnderMaintenance);

    if (isCurrentlyMaint) {
      // Direct untoggle to restore module
      const author = currentUser?.name || currentUser?.email || "HR Administrator";
      const updated = toggleTabMaintenance(mod.id, false, {
        reason: "Scheduled maintenance completed and verified.",
        toggledBy: author
      });
      setRegistry(updated);
      setNotice({
        type: "success",
        message: `Maintenance concluded for "${mod.title}". System notification dispatched to communication feed!`
      });
      setTimeout(() => setNotice(null), 4000);
    } else {
      // Opening maintenance mode prompt
      setPendingToggleModule(mod);
      setMaintenanceReason("Scheduled system enhancements and maintenance in progress.");
    }
  };

  const handleConfirmActivateMaintenance = () => {
    if (!pendingToggleModule) return;
    const author = currentUser?.name || currentUser?.email || "HR Administrator";
    const updated = toggleTabMaintenance(pendingToggleModule.id, true, {
      reason: maintenanceReason,
      toggledBy: author
    });
    setRegistry(updated);
    setNotice({
      type: "warning",
      message: `"${pendingToggleModule.title}" is now UNDER MAINTENANCE. Regular users are temporarily locked out.`
    });
    setPendingToggleModule(null);
    setMaintenanceReason("");
    setTimeout(() => setNotice(null), 4000);
  };

  const handleEndAllMaintenance = () => {
    const maintKeys = Object.keys(registry.maintenance || {});
    if (maintKeys.length === 0) return;

    if (!window.confirm(`Are you sure you want to end maintenance for all ${maintKeys.length} active module(s)? This will notify all users.`)) {
      return;
    }

    const author = currentUser?.name || currentUser?.email || "HR Administrator";
    maintKeys.forEach((tabId) => {
      toggleTabMaintenance(tabId, false, {
        reason: "All system maintenance completed.",
        toggledBy: author
      });
    });

    setRegistry(getMaintenanceRegistry());
    setNotice({
      type: "success",
      message: "All modules have been restored to operational status!"
    });
    setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-slate-700/60">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Wrench size={13} className="text-amber-400" />
              <span>Tools Category &bull; System Outage &amp; Lockout Control</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <span>System &amp; Tab Maintenance Controller</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Temporarily pause and restore individual tabs across HRHub during maintenance, database updates, or template revisions. Untoggling sends an automatic completion broadcast to all users.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {stats.maintenanceCount > 0 && (
              <button
                type="button"
                onClick={handleEndAllMaintenance}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 size={14} />
                <span>End All ({stats.maintenanceCount}) Maintenance</span>
              </button>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
                title="Close Panel"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Stats Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-700/60 relative z-10">
          <div className="bg-slate-800/50 backdrop-blur-xs border border-slate-700/60 rounded-2xl p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Modules</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-black text-white font-mono">{stats.total}</span>
              <span className="text-[10px] text-slate-400">cataloged</span>
            </div>
          </div>

          <div className="bg-amber-950/30 backdrop-blur-xs border border-amber-500/30 rounded-2xl p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              Under Maintenance
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-black text-amber-400 font-mono">{stats.maintenanceCount}</span>
              <span className="text-[10px] text-amber-300/80">locked for users</span>
            </div>
          </div>

          <div className="bg-emerald-950/30 backdrop-blur-xs border border-emerald-500/30 rounded-2xl p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Fully Operational</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-black text-emerald-400 font-mono">{stats.operationalCount}</span>
              <span className="text-[10px] text-emerald-300/80">active online</span>
            </div>
          </div>

          <div className="bg-teal-950/30 backdrop-blur-xs border border-teal-500/30 rounded-2xl p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 block flex items-center gap-1">
              <Bell size={11} className="text-teal-400" />
              Recently Restored
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-black text-teal-300 font-mono">{stats.restoredCount}</span>
              <span className="text-[10px] text-teal-300/80">notified &lt;48h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 animate-in fade-in duration-200 ${
            notice.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-amber-50 text-amber-900 border-amber-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
            )}
            <span>{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search module by title, ID, or description..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none]">
            {[
              { id: "all", label: "All Modules" },
              { id: "maintenance", label: `Under Maintenance (${stats.maintenanceCount})` },
              { id: "operational", label: "Operational" },
              { id: "workspace", label: "Workspace Tools" },
              { id: "communication", label: "Communication Hub" }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  selectedFilter === f.id
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modules Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredModules.map((mod) => {
          const isUnderMaint = Boolean(registry.maintenance && registry.maintenance[mod.id]?.isUnderMaintenance);
          const maintInfo = isUnderMaint ? registry.maintenance[mod.id] : null;
          const restoredInfo = registry.recentlyRestored ? registry.recentlyRestored[mod.id] : null;
          const IconComponent = ICON_MAP[mod.icon] || Layers;

          return (
            <div
              key={mod.id}
              className={`bg-white rounded-2xl border p-4.5 transition-all shadow-2xs space-y-3.5 relative overflow-hidden ${
                isUnderMaint
                  ? "border-amber-300 ring-2 ring-amber-500/10 bg-amber-50/20"
                  : "border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
              }`}
            >
              {isUnderMaint && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none"></div>
              )}

              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-2xs ${
                      isUnderMaint
                        ? "bg-amber-100 text-amber-700 border-amber-300"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    <IconComponent size={19} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {mod.group}
                      </span>
                      <span className="text-slate-300">&bull;</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        ID: {mod.id}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 tracking-tight mt-0.5 truncate" title={mod.title}>
                      {mod.title}
                    </h3>
                  </div>
                </div>

                {/* Status Toggle Switch */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleInitiateToggle(mod)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isUnderMaint ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    title={isUnderMaint ? "Click to End Maintenance & Restore Access" : "Click to Put Under Maintenance"}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isUnderMaint ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                  <span
                    className={`text-[9px] font-extrabold uppercase tracking-wider ${
                      isUnderMaint ? "text-amber-700" : "text-emerald-700"
                    }`}
                  >
                    {isUnderMaint ? "Under Maint" : "Operational"}
                  </span>
                </div>
              </div>

              {/* Module Description */}
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                {mod.description}
              </p>

              {/* Maintenance / Restored Status Banner */}
              {isUnderMaint && maintInfo && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="flex items-center gap-1">
                      <AlertTriangle size={12} className="text-amber-600" />
                      <span>Lockout Active</span>
                    </span>
                    <span className="text-amber-700 font-normal">
                      Since {new Date(maintInfo.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  {maintInfo.reason && (
                    <p className="text-[11px] text-amber-800 italic">
                      &quot;{maintInfo.reason}&quot;
                    </p>
                  )}
                </div>
              )}

              {!isUnderMaint && restoredInfo && (
                <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl px-2.5 py-1.5 flex items-center justify-between text-[11px] text-teal-800">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 size={12} className="text-teal-600" />
                    <span className="font-semibold">Recently Restored &amp; Notified</span>
                  </span>
                  <span className="text-[10px] text-teal-600 font-mono">
                    {new Date(restoredInfo.restoredAt).toLocaleDateString()}
                  </span>
                </div>
              )}

              {/* Action Buttons Footer */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-slate-400 capitalize">
                  Type: {mod.category === "workspace" ? "Workspace Tab" : "Communication Desk"}
                </span>

                <div className="flex items-center gap-1.5">
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTab(mod.id, mod.category)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      title="Open or Preview Tab"
                    >
                      <span>Preview Tab</span>
                      <ArrowUpRight size={12} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleInitiateToggle(mod)}
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition cursor-pointer shadow-2xs ${
                      isUnderMaint
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                        : "bg-amber-600 hover:bg-amber-500 text-white"
                    }`}
                  >
                    {isUnderMaint ? (
                      <>
                        <CheckCircle2 size={12} />
                        <span>Restore Now</span>
                      </>
                    ) : (
                      <>
                        <Wrench size={12} />
                        <span>Set Under Maint</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredModules.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400 space-y-2">
          <Search size={28} className="mx-auto text-slate-300" />
          <p className="text-sm font-bold text-slate-700">No matching system modules found</p>
          <p className="text-xs text-slate-400">Try adjusting your search query or filter category.</p>
        </div>
      )}

      {/* Activate Maintenance Prompt Modal */}
      {pendingToggleModule && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-start justify-center pt-10 sm:pt-16 p-4 bg-slate-950/65 overflow-y-auto"
          onClick={() => setPendingToggleModule(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden space-y-4 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200">
                  <Wrench size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Activate Maintenance Mode
                  </h3>
                  <p className="text-xs text-slate-500">
                    Target: <strong className="text-slate-800">{pendingToggleModule.title}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPendingToggleModule(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Standard users and subsidiary accounts will be blocked with an informative lockout screen while this module is under maintenance. Administrators retain preview access.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Reason / Public Maintenance Notice (Optional)
              </label>
              <textarea
                value={maintenanceReason}
                onChange={(e) => setMaintenanceReason(e.target.value)}
                placeholder="e.g. Updating template layouts and database schema. Will be available shortly."
                rows={3}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingToggleModule(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmActivateMaintenance}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <AlertTriangle size={13} />
                <span>Lock &amp; Start Maintenance</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
