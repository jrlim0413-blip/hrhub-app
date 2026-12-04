import { supabase } from "./supabase.js";

export const MAINTENANCE_STORAGE_KEY = "hrhub_system_maintenance_registry";
export const NOTIFICATIONS_STORAGE_KEY = "hrhub_system_notifications";
export const DISMISSED_RESTORED_NOTICES_KEY = "hrhub_dismissed_restored_notices";
export const SUPABASE_SETTINGS_MAINTENANCE_KEY = "system_maintenance_registry";
export const SUPABASE_SETTINGS_NOTIFICATIONS_KEY = "system_notifications_registry";

export const SYSTEM_MODULES_CATALOG = [
  // Workspace Modules
  {
    id: "sops",
    title: "Task Board & Operational SOPs",
    category: "workspace",
    group: "Home & Operations",
    description: "Operational checklists, task dispatching, and branch standard operating procedures.",
    icon: "Layers"
  },
  {
    id: "incident_reports",
    title: "Personnel Incident Reports & Due Process (IR/NTE)",
    category: "workspace",
    group: "HR Admin & Legal",
    description: "Issuance of Notice to Explain (NTE), station cash shortage reports, and disciplinary hearings.",
    icon: "AlertOctagon"
  },
  {
    id: "memo",
    title: "Official Memo & Announcements Generator",
    category: "workspace",
    group: "HR Admin & Legal",
    description: "Creation, formatting, and issuance of official corporate memos with digital signatures.",
    icon: "FileText"
  },
  {
    id: "doc_studio",
    title: "HR Document Studio & Compliance Certifications",
    category: "workspace",
    group: "HR Admin & Legal",
    description: "Employment certificates, COE with compensation, recommendations, and compliance dossiers.",
    icon: "FileCheck"
  },
  {
    id: "geotagging",
    title: "Operations Geo-Tagging & Terminal Verification",
    category: "workspace",
    group: "Operations & Terminals",
    description: "Real-time field supervisor geotagging, lottery booth validation, and GPS territory mapping.",
    icon: "MapPin"
  },
  {
    id: "supervisors_attendance",
    title: "Supervisors Timekeeping & Attendance",
    category: "workspace",
    group: "Operations & Terminals",
    description: "Daily supervisor shift logs, biometric attendance sync, and operational monitoring.",
    icon: "UserCheck"
  },
  {
    id: "gross",
    title: "Gross Daily Reports & STL Auditing",
    category: "workspace",
    group: "Finance & Auditing",
    description: "Daily sales revenue, cashier gross calculations, teller reconciliations, and payout audits.",
    icon: "DollarSign"
  },
  {
    id: "hr_analytics",
    title: "Executive HR Analytics & Workforce Metrics",
    category: "workspace",
    group: "Analytics & Executive",
    description: "Headcount turnover, demographic breakdowns, active personnel ratios, and executive metrics.",
    icon: "BarChart3"
  },
  {
    id: "payroll_calc",
    title: "13th Month & Statutory Payroll Calculator",
    category: "workspace",
    group: "Finance & Auditing",
    description: "Prorated 13th-month computation, withholding tax, and SSS/PhilHealth/Pag-IBIG tables.",
    icon: "Calculator"
  },
  {
    id: "salary_compensation",
    title: "Salary & Compensation Matrix",
    category: "workspace",
    group: "Finance & Auditing",
    description: "Wage scales, salary tier structuring, position brackets, and compensation guidelines.",
    icon: "Coins"
  },
  {
    id: "petty_cash",
    title: "Petty Cash & Station Vouchers",
    category: "workspace",
    group: "Finance & Auditing",
    description: "Station emergency expense vouchers, petty cash replenishments, and receipt attachments.",
    icon: "Receipt"
  },
  {
    id: "dole_handbook",
    title: "DOLE Legal Guidelines & Labor Code",
    category: "workspace",
    group: "HR Admin & Legal",
    description: "Philippine Labor Code references, DOLE legal precedents, handbook guidelines, and statutory rights.",
    icon: "BookOpen"
  },
  {
    id: "meetings",
    title: "Meetings & Video Conference Hub",
    category: "workspace",
    group: "Collaboration",
    description: "Zoom video rooms, supervisor briefings, and virtual branch meeting scheduling.",
    icon: "Video"
  },
  {
    id: "weather",
    title: "Weather Radar & News Monitoring",
    category: "workspace",
    group: "Operations & Terminals",
    description: "Severe weather alerts, PAGASA typhoons, regional flood advisories, and disaster alerts.",
    icon: "CloudRain"
  },
  {
    id: "permission_matrix",
    title: "Role Permission Matrix (RBAC)",
    category: "workspace",
    group: "Tools & System",
    description: "Enterprise capabilities, module-level access control, and user role overrides.",
    icon: "ShieldCheck"
  },
  {
    id: "api_health",
    title: "System Health & API Configuration",
    category: "workspace",
    group: "Tools & System",
    description: "Live server uptime, endpoint latency, database connectivity, and backend diagnostics.",
    icon: "Activity"
  },

  // Communication Modules
  {
    id: "bulletin",
    title: "Company Bulletin & Official Feed",
    category: "communication",
    group: "Communication Hub",
    description: "Central broadcast channel for corporate announcements, event memos, and executive notices.",
    icon: "Megaphone"
  },
  {
    id: "directory",
    title: "201 Personnel Employee Directory",
    category: "communication",
    group: "Communication Hub",
    description: "All-entity personnel database, 201 dossiers, contact records, and staff profiles.",
    icon: "Users"
  },
  {
    id: "attendance",
    title: "My Attendance & Shift Timecard",
    category: "communication",
    group: "Communication Hub",
    description: "Personal employee clock-in records, shift attendance logs, and timecard reviews.",
    icon: "Calendar"
  },
  {
    id: "hr_helpdesk",
    title: "HR Employee Helpdesk & Inquiries",
    category: "communication",
    group: "Helpdesk & Desks",
    description: "Staff inquiries on certificates, benefits, leave balances, and company policies.",
    icon: "Headphones"
  },
  {
    id: "it_helpdesk",
    title: "IT Support & Terminal Equipment",
    category: "communication",
    group: "Helpdesk & Desks",
    description: "Support tickets for POS terminal repairs, system logins, hardware, and network access.",
    icon: "Laptop"
  },
  {
    id: "finance_desk",
    title: "Finance Desk & Reimbursements",
    category: "communication",
    group: "Helpdesk & Desks",
    description: "Cashier discrepancies, ticket claim verifications, payout questions, and reimbursements.",
    icon: "Wallet"
  },
  {
    id: "knowledge_center",
    title: "Corporate Knowledge & Onboarding",
    category: "communication",
    group: "Company Resources",
    description: "Company FAQs, STL rules, POS operation manuals, and new employee onboarding guides.",
    icon: "BookOpen"
  },
  {
    id: "suggestion_box",
    title: "Anonymous Employee Suggestion Box",
    category: "communication",
    group: "Company Resources",
    description: "Confidential employee feedback, workplace suggestions, and branch improvement proposals.",
    icon: "Lightbulb"
  },
  {
    id: "leaderboards",
    title: "Company Performance Leaderboards",
    category: "communication",
    group: "Engagement & Culture",
    description: "Top-performing outlets, employee of the month rankings, and branch achievement badges.",
    icon: "Trophy"
  },
  {
    id: "polls_surveys",
    title: "Employee Feedback & Pulse Polls",
    category: "communication",
    group: "Engagement & Culture",
    description: "Staff satisfaction surveys, workplace votes, and employee engagement questionnaires.",
    icon: "BarChart2"
  }
];

export function getModuleMeta(tabId) {
  if (!tabId) return null;
  return SYSTEM_MODULES_CATALOG.find((m) => m.id === tabId) || {
    id: tabId,
    title: tabId.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    category: "workspace",
    group: "System Modules",
    description: "HRHub System Module",
    icon: "Layers"
  };
}

let inMemoryRegistry = null;
let inMemoryNotifications = null;

const normalizeRegistry = (registry) => {
  const normalized = registry && typeof registry === "object" ? { ...registry } : {};
  if (!normalized.maintenance || typeof normalized.maintenance !== "object") normalized.maintenance = {};
  if (!normalized.recentlyRestored || typeof normalized.recentlyRestored !== "object") normalized.recentlyRestored = {};
  return normalized;
};

const getRegistryTimestampMs = (reg) => {
  if (!reg?.syncUpdatedAt) return 0;
  const ms = new Date(reg.syncUpdatedAt).getTime();
  return Number.isFinite(ms) ? ms : 0;
};

let broadcastChannelInstance = null;
function getMaintenanceBroadcastChannel() {
  if (broadcastChannelInstance) return broadcastChannelInstance;
  try {
    broadcastChannelInstance = supabase.channel("hrhub-maintenance-broadcast", {
      config: { broadcast: { self: false } }
    });
    broadcastChannelInstance.subscribe();
  } catch (err) {
    console.debug("Maintenance broadcast channel init error:", err);
  }
  return broadcastChannelInstance;
}

export function getMaintenanceRegistry() {
  if (inMemoryRegistry) return inMemoryRegistry;
  try {
    const raw = localStorage.getItem(MAINTENANCE_STORAGE_KEY);
    if (raw) {
      inMemoryRegistry = normalizeRegistry(JSON.parse(raw));
      return inMemoryRegistry;
    }
  } catch (err) {
    console.debug("Maintenance registry read error:", err);
  }

  inMemoryRegistry = normalizeRegistry({
    maintenance: {},
    recentlyRestored: {}
  });
  return inMemoryRegistry;
}

export function saveMaintenanceRegistry(registry) {
  const nowIso = new Date().toISOString();
  inMemoryRegistry = normalizeRegistry({
    ...registry,
    maintenance: { ...(registry?.maintenance || {}) },
    recentlyRestored: { ...(registry?.recentlyRestored || {}) },
    syncUpdatedAt: nowIso
  });
  try {
    localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(inMemoryRegistry));
  } catch (e) {
    console.debug("LocalStorage error:", e);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("hrhub_maintenance_changed", { detail: inMemoryRegistry }));
  }

  // Broadcast immediately to all active clients in real-time
  try {
    const ch = getMaintenanceBroadcastChannel();
    if (ch) {
      ch.send({
        type: "broadcast",
        event: "maintenance_update",
        payload: inMemoryRegistry
      });
    }
  } catch (err) {
    console.debug("Maintenance broadcast send error:", err);
  }

  // Cloud sync to Supabase user_settings
  (async () => {
    try {
      const { error } = await supabase
        .from("user_settings")
        .upsert({
          user_id: SUPABASE_SETTINGS_MAINTENANCE_KEY,
          settings_json: inMemoryRegistry,
          updated_at: nowIso
        }, { onConflict: "user_id" });
      if (error) {
        console.warn("Supabase maintenance upsert warning:", error.message);
      }
    } catch (err) {
      console.debug("Supabase maintenance sync error:", err);
    }
  })();
}

export function subscribeToMaintenanceLive(onChange) {
  if (typeof onChange !== "function") return () => {};
  let realtimeChannel = null;
  let broadcastListenerChannel = null;

  const applyIncomingRegistry = (nextRegistry) => {
    if (!nextRegistry) return;
    const incomingMs = getRegistryTimestampMs(nextRegistry);
    const localMs = getRegistryTimestampMs(inMemoryRegistry);
    if (localMs > 0 && incomingMs > 0 && incomingMs < localMs) {
      return;
    }
    inMemoryRegistry = nextRegistry;
    try {
      localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(nextRegistry));
    } catch {}
    onChange(nextRegistry);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("hrhub_maintenance_changed", { detail: nextRegistry }));
    }
  };

  const handleStorage = (event) => {
    if (event.key !== MAINTENANCE_STORAGE_KEY || !event.newValue) return;
    try {
      const nextRegistry = normalizeRegistry(JSON.parse(event.newValue));
      applyIncomingRegistry(nextRegistry);
    } catch (err) {
      console.debug("Maintenance storage event error:", err);
    }
  };

  window.addEventListener("storage", handleStorage);

  const refresh = () => {
    fetchMaintenanceFromCloud().then((nextRegistry) => {
      if (nextRegistry) onChange(nextRegistry);
    });
  };

  const handleVisibility = () => {
    if (document.visibilityState === "visible") refresh();
  };

  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", handleVisibility);
  const pollingInterval = window.setInterval(refresh, 5000);

  try {
    realtimeChannel = supabase
      .channel("hrhub-maintenance-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_settings" },
        (payload) => {
          if (payload?.new?.user_id !== SUPABASE_SETTINGS_MAINTENANCE_KEY) return;
          const nextRegistry = normalizeRegistry({
            ...(payload.new.settings_json || {}),
            syncUpdatedAt: payload.new.settings_json?.syncUpdatedAt || payload.new.updated_at || new Date().toISOString()
          });
          applyIncomingRegistry(nextRegistry);
        }
      )
      .subscribe();
  } catch (err) {
    console.debug("Maintenance realtime subscription unavailable:", err);
  }

  try {
    broadcastListenerChannel = supabase
      .channel("hrhub-maintenance-broadcast-rx")
      .on("broadcast", { event: "maintenance_update" }, ({ payload }) => {
        if (!payload) return;
        const nextRegistry = normalizeRegistry(payload);
        applyIncomingRegistry(nextRegistry);
      })
      .subscribe();

    // Also attach listener to shared broadcast channel
    const sharedCh = getMaintenanceBroadcastChannel();
    if (sharedCh) {
      sharedCh.on("broadcast", { event: "maintenance_update" }, ({ payload }) => {
        if (!payload) return;
        const nextRegistry = normalizeRegistry(payload);
        applyIncomingRegistry(nextRegistry);
      });
    }
  } catch (err) {
    console.debug("Maintenance broadcast listener unavailable:", err);
  }

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", handleVisibility);
    window.clearInterval(pollingInterval);
    if (realtimeChannel) supabase.removeChannel(realtimeChannel);
    if (broadcastListenerChannel) supabase.removeChannel(broadcastListenerChannel);
  };
}

export async function fetchMaintenanceFromCloud() {
  try {
    const { data, error } = await supabase
      .from("user_settings")
      .select("settings_json, updated_at")
      .eq("user_id", SUPABASE_SETTINGS_MAINTENANCE_KEY)
      .maybeSingle();

    if (!error && data?.settings_json) {
      const cloudRegistry = normalizeRegistry({
        ...data.settings_json,
        syncUpdatedAt: data.settings_json.syncUpdatedAt || data.updated_at || null
      });
      const localCurrent = getMaintenanceRegistry();
      const cloudMs = getRegistryTimestampMs(cloudRegistry);
      const localMs = getRegistryTimestampMs(localCurrent);
      if (localMs > 0 && cloudMs > 0 && cloudMs < localMs) {
        return localCurrent;
      }
      const resolvedRegistry = cloudRegistry;
      inMemoryRegistry = resolvedRegistry;
      try {
        localStorage.setItem(MAINTENANCE_STORAGE_KEY, JSON.stringify(resolvedRegistry));
      } catch {}
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("hrhub_maintenance_changed", { detail: resolvedRegistry }));
      }
      return resolvedRegistry;
    }
  } catch (err) {
    console.debug("Cloud fetch maintenance error:", err);
  }
  return getMaintenanceRegistry();
}

export function isTabUnderMaintenance(tabId) {
  if (!tabId) return false;
  const reg = getMaintenanceRegistry();
  return Boolean(reg.maintenance && reg.maintenance[tabId]?.isUnderMaintenance);
}

export function getTabMaintenanceInfo(tabId) {
  if (!tabId) return null;
  const reg = getMaintenanceRegistry();
  return reg.maintenance ? reg.maintenance[tabId] || null : null;
}

export function isTabRecentlyRestored(tabId) {
  if (!tabId) return false;
  const reg = getMaintenanceRegistry();
  const info = reg.recentlyRestored ? reg.recentlyRestored[tabId] : null;
  if (!info || !info.restoredAt) return false;

  // Check if within 48 hours
  const restoredTime = new Date(info.restoredAt).getTime();
  const now = Date.now();
  const isWithin48h = now - restoredTime < 48 * 60 * 60 * 1000;
  return isWithin48h;
}

export function getTabRestoredInfo(tabId) {
  if (!tabId) return null;
  const reg = getMaintenanceRegistry();
  return reg.recentlyRestored ? reg.recentlyRestored[tabId] || null : null;
}

export function toggleTabMaintenance(tabId, isUnderMaintenance, { reason = "", toggledBy = "HR Administrator" } = {}) {
  if (!tabId) return;
  const current = getMaintenanceRegistry();
  const reg = {
    ...current,
    maintenance: { ...(current.maintenance || {}) },
    recentlyRestored: { ...(current.recentlyRestored || {}) }
  };

  const modMeta = getModuleMeta(tabId);
  const title = modMeta ? modMeta.title : tabId;

  if (isUnderMaintenance) {
    reg.maintenance[tabId] = {
      isUnderMaintenance: true,
      reason: reason.trim() || "Scheduled system enhancements and maintenance in progress.",
      startedAt: new Date().toISOString(),
      toggledBy: toggledBy || "HR Administrator"
    };
    // If it was previously marked as restored, remove from recentlyRestored
    delete reg.recentlyRestored[tabId];
  } else {
    // Turning maintenance OFF -> Maintenance completed!
    const previous = reg.maintenance[tabId];
    delete reg.maintenance[tabId];

    const completedAt = new Date().toISOString();
    reg.recentlyRestored[tabId] = {
      restoredAt: completedAt,
      reason: reason.trim() || previous?.reason || "Maintenance completed successfully.",
      restoredBy: toggledBy || "HR Administrator"
    };

    // Push system notification for notification icon on communication page
    addSystemNotification({
      type: "maintenance_completed",
      title: `Maintenance Completed: ${title}`,
      message: `The system maintenance for ${title} has completed successfully. All services and data under this module are now fully restored and ready for use.`,
      tabId: tabId,
      timestamp: completedAt
    });
  }

  saveMaintenanceRegistry(reg);
  return reg;
}

// -----------------------------------------------------------------------
// Notifications Management
// -----------------------------------------------------------------------

export function getSystemNotifications() {
  if (inMemoryNotifications) return inMemoryNotifications;
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (raw) {
      inMemoryNotifications = JSON.parse(raw);
      if (Array.isArray(inMemoryNotifications)) return inMemoryNotifications;
    }
  } catch (e) {
    console.debug("Notifications read error:", e);
  }

  inMemoryNotifications = [
    {
      id: "notif-default-1",
      type: "system_notice",
      title: "HRHub System Operational",
      message: "Welcome to HRHub Enterprise Portal. All central modules and communication desks are active.",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: true
    }
  ];
  return inMemoryNotifications;
}

export function saveSystemNotifications(notifs) {
  inMemoryNotifications = notifs;
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifs));
  } catch (e) {
    console.debug("Notifications save error:", e);
  }

  (async () => {
    try {
      await supabase
        .from("user_settings")
        .upsert({
          user_id: SUPABASE_SETTINGS_NOTIFICATIONS_KEY,
          settings_json: { notifications: notifs },
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });
    } catch (err) {
      console.debug("Supabase notifications sync error:", err);
    }
  })();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("hrhub_notifications_changed", { detail: notifs }));
  }
}

export function addSystemNotification({ type = "maintenance_completed", title, message, tabId = null, timestamp = null }) {
  const current = getSystemNotifications();
  const newNotif = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    title,
    message,
    tabId,
    timestamp: timestamp || new Date().toISOString(),
    read: false
  };

  const updated = [newNotif, ...current.filter((n) => n.id !== newNotif.id)].slice(0, 30);
  saveSystemNotifications(updated);
  return newNotif;
}

export function markNotificationsAsRead() {
  const current = getSystemNotifications();
  const updated = current.map((n) => ({ ...n, read: true }));
  saveSystemNotifications(updated);
  return updated;
}

export function getUnreadNotificationCount() {
  const current = getSystemNotifications();
  return current.filter((n) => !n.read).length;
}

// -----------------------------------------------------------------------
// Dismissed Restored Notices (Per User / Per Tab)
// -----------------------------------------------------------------------

export function isRestoredNoticeDismissed(tabId, restoredTimestamp) {
  try {
    const raw = localStorage.getItem(DISMISSED_RESTORED_NOTICES_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw);
    return map[tabId] === restoredTimestamp;
  } catch {
    return false;
  }
}

export function dismissRestoredNotice(tabId, restoredTimestamp) {
  try {
    const raw = localStorage.getItem(DISMISSED_RESTORED_NOTICES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[tabId] = restoredTimestamp || "dismissed";
    localStorage.setItem(DISMISSED_RESTORED_NOTICES_KEY, JSON.stringify(map));
  } catch {}
}
