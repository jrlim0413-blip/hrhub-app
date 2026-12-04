import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Bell, MessageSquare, Search, Users, ShieldCheck,
  ThumbsUp, MessageCircle, Share2, Send,
  Megaphone, Award, Calendar, LogOut,
  BriefcaseBusiness, FileText, Sparkles, BarChart3,
  Database, RefreshCw, CheckCircle2, AlertCircle, Clock,
  Bot, Layers, Home, X, CheckCheck, Menu, UserCheck, ShieldAlert,
  Lock, Wrench, MapPin, CloudSun, Scale, TrendingUp, Flame, Video,
  Calculator, Receipt, Banknote,
  AlertTriangle,
  Headphones, Laptop, Wallet, BookOpen, Lightbulb, Trophy, BarChart2
} from "lucide-react";
import { supabase } from "../lib/supabase";
import ProfileModal from "../components/ProfileModal";
import WorkspaceSwitcher from "../components/WorkspaceSwitcher";
import AgentsPanel from "../components/AgentsPanel";
import GrossReportPanel from "../components/GrossReportPanel";
import MultiAreaBettingRatioView from "../components/MultiAreaBettingRatioView";
import EmployeeDirectoryPanel from "../components/EmployeeDirectoryPanel";
import ShiftAttendanceOverviewPanel from "../components/ShiftAttendanceOverviewPanel";
import CompanyBulletinFeed from "../components/CompanyBulletinFeed";
import QuickInfoCard from "../components/QuickInfoCard";
import PoliciesHandbooksPanel from "../components/PoliciesHandbooksPanel";
import WeatherWidget from "../components/WeatherWidget";
import MemoGeneratorPanel from "../components/MemoGeneratorPanel";
import DocumentStudioPanel from "../components/DocumentStudioPanel";
import IncidentReportPanel from "../components/IncidentReportPanel";
import DoleLegalGuidelinesPanel from "../components/DoleLegalGuidelinesPanel";
import OperationsGeoTaggingPanel from "../components/OperationsGeoTaggingPanel";
import SupervisorsAttendancePanel from "../components/SupervisorsAttendancePanel";
import HrAnalyticsPanel from "../components/HrAnalyticsPanel";
import ThirteenthMonthPayrollPanel from "../components/ThirteenthMonthPayrollPanel";
import BranchExpensesVouchersPanel from "../components/BranchExpensesVouchersPanel";
import SalaryCompensationPanel from "../components/SalaryCompensationPanel";
import RolePermissionMatrixPanel from "../components/RolePermissionMatrixPanel";
import ApiHealthConfigurationPanel from "../components/ApiHealthConfigurationPanel";
import SystemMaintenancePanel from "../components/SystemMaintenancePanel";
import TabMaintenanceLockoutView from "../components/TabMaintenanceLockoutView";
import MaintenanceCompletedModal from "../components/MaintenanceCompletedModal";
import MaintenanceStartedModal from "../components/MaintenanceStartedModal";
import {
  getMaintenanceRegistry,
  isTabUnderMaintenance,
  getTabMaintenanceInfo,
  isTabRecentlyRestored,
  getTabRestoredInfo,
  isRestoredNoticeDismissed,
  getSystemNotifications,
  markNotificationsAsRead,
  fetchMaintenanceFromCloud,
  subscribeToMaintenanceLive,
  toggleTabMaintenance,
  getModuleMeta
} from "../lib/maintenanceStorage";
import AiAssistantDrawer from "../components/AiAssistantDrawer";
import AiAgentAvatar from "../components/AiAgentAvatar";
import AiAssistantGirlWidget from "../components/AiAssistantGirlWidget";
import MondayStyleSidebar from "../components/MondayStyleSidebar";
import HomeWorkspaceView from "../components/HomeWorkspaceView";
import TeamChatMessengerModal from "../components/TeamChatMessengerModal";
import TaskBoardPanel from "../components/TaskBoardPanel";
import CommunicationHubPanels from "../components/CommunicationHubPanels";
import {
  fetchAllTasks,
  subscribeToTaskBoardLive,
  getVisibleTasksForUser,
  getEffectiveTaskStatusForUser
} from "../lib/taskBoardStorage";
import { isHeadOfficeHrAdminUser, HRHUB_MODULE_CATALOG } from "../lib/aiAssistantService";
import {
  isUserTabAllowed,
  isUserFeatureAllowed,
  getRbacMatrixData,
  loadRbacMatrixFromCloud,
  saveRbacMatrixData,
  IN_TAB_FEATURES_CONFIG
} from "../lib/rbacStorage";
import { mergeProfilesWithStored, deleteStoredEmployee, fetchEmployeesFromDatabase } from "../lib/employeeStorage";
import {
  getChatThreadKey,
  getStoredChatMap,
  saveStoredChatMap,
  fetchConversationMessages,
  fetchAllUserThreads,
  sendChatMessage,
  reactChatMessage,
  deleteChatMessage,
  getStoredReadReceipts,
  markThreadAsRead,
  formatMessengerTime
} from "../lib/chatService";
import { autoLogHRAction, logSystemActivity, updateUserPresenceStatus, isHRMDUser, getTodayDateStr, sendUserHeartbeat, closeActiveModuleSession } from "../lib/hrWorkLogsStorage";
import { isHeadOffice, isGlobalAccessUser, getUserAssignedStlEntity } from "../lib/companyEntities";

function formatTimeAgo(dateString) {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function getCategoryBadgeColor(category) {
  switch (category?.toLowerCase()) {
    case "official memo":
      return "bg-emerald-500/10 text-emerald-700 border-emerald-300";
    case "happy events":
    case "event":
      return "bg-amber-500/10 text-amber-700 border-amber-300";
    case "recognition":
    case "award":
      return "bg-purple-500/10 text-purple-700 border-purple-300";
    case "policy":
    case "compliance":
      return "bg-blue-500/10 text-blue-700 border-blue-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

function formatShortCompany(companyName) {
  if (!companyName) return "Simpal Group";
  const c = companyName.toLowerCase();
  if (c.includes("mc power") || c.includes("mcpower") || c.includes("mcpg")) return "MC Power Gas";
  if (c.includes("simcon") || c.includes("construction")) return "SIMCON";
  if (c.includes("lucky") || c.includes("betplay") || c.includes("lbc")) return "Lucky Betplay";
  if (c.includes("5a") || c.includes("royal")) return "5A Royal Gaming";
  if (c.includes("imperial")) return "Imperial Gaming";
  if (c.includes("glowing") || c.includes("fortune")) return "Glowing Fortune";
  if (c.includes("simpal")) return "Simpal Group";
  return companyName;
}

function getProfileDisplayName(prof) {
  if (!prof) return "Team Member";
  if (prof.name && prof.name.trim()) return prof.name.trim();
  if (prof.email) {
    return prof.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  }
  return "Team Member";
}

function getProfileInitials(prof) {
  const name = getProfileDisplayName(prof);
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const INITIAL_POSTS = [
  {
    id: "sample-1",
    author: "HR Admin",
    company: "Simpal Group of Companies",
    time: "2 hours ago",
    badge: "Official Memo",
    badgeColor: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
    title: "Updated Health & Safety Policy Guidelines for Q3",
    content: "Please be advised that the updated site safety handbook for SIMCON operations is now live. All field managers are requested to review and cascade the updates to their respective teams before the end of the week.",
    likes: 12,
    comments: 4,
    pinned: true,
    isSample: true
  },
  {
    id: "sample-2",
    author: "System Bot",
    company: "HRHub Automated System",
    time: "5 hours ago",
    badge: "Welcome New Hire",
    badgeColor: "bg-blue-500/10 text-blue-600 border-blue-200",
    title: "Welcome to the Team! 🎉",
    content: "Let's welcome Maria Santos as the new Compliance Officer for Lucky Betplay Corporation! Feel free to send her a message and give her a warm welcome.",
    likes: 24,
    comments: 8,
    pinned: false,
    isSample: true
  }
];

const SOP_COLUMNS = [
  {
    id: "Backlog",
    title: "Backlog",
    count: 6,
    accent: "bg-slate-100 text-slate-700 border-slate-200",
    tasks: [
      { title: "Update onboarding checklist", subtitle: "People Ops • 2 days", priority: "High" },
      { title: "Finalize SOP for monthly payroll review", subtitle: "Finance • Today", priority: "Medium" },
      { title: "Review contractor compliance tracker", subtitle: "Admin • 3 days", priority: "Low" }
    ]
  },
  {
    id: "InProgress",
    title: "In Progress",
    count: 4,
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
    tasks: [
      { title: "Document leave approval flow", subtitle: "HR Process • 1 day", priority: "High" },
      { title: "QA for SOP training packet", subtitle: "Compliance • 2 days", priority: "Medium" },
      { title: "Prepare branch audit checklist", subtitle: "Operations • Today", priority: "High" }
    ]
  },
  {
    id: "Review",
    title: "Review",
    count: 3,
    accent: "bg-amber-50 text-amber-700 border-amber-200",
    tasks: [
      { title: "Validate emergency response policy", subtitle: "Safety • Today", priority: "High" },
      { title: "Check policy acknowledgment status", subtitle: "Compliance • 2 days", priority: "Medium" }
    ]
  },
  {
    id: "Done",
    title: "Done",
    count: 9,
    accent: "bg-sky-50 text-sky-700 border-sky-200",
    tasks: [
      { title: "Employee handbook final approval", subtitle: "HR • Completed", priority: "Done" },
      { title: "Branch training attendance log", subtitle: "Operations • Completed", priority: "Done" }
    ]
  }
];

const VIEW_OPTIONS = [
  { id: "communication", label: "Communication", icon: Megaphone },
  { id: "sop", label: "Workspace", icon: BriefcaseBusiness }
];

const THEME_OPTIONS = [
  { id: "sky", label: "Sky", color: "bg-sky-200", page: "bg-sky-50" },
  { id: "rose", label: "Rose", color: "bg-rose-200", page: "bg-rose-50" },
  { id: "blush", label: "Blush", color: "bg-pink-200", page: "bg-pink-50" }
];

const FREQUENT_USAGE_STORAGE_KEY = "hrhub_frequent_tabs_usage_v2";
const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;

const DEFAULT_POPULAR_TAB_IDS = [
  "sops",
  "incident_reports",
  "memo",
  "doc_studio",
  "salary_compensation",
  "agents",
  "hr_analytics",
  "payroll_calc",
  "petty_cash",
  "gross",
  "meetings",
  "home",
  "revenue_trends",
  "supervisors_attendance",
  "geotagging"
];

function loadFrequentTabsState() {
  const now = Date.now();
  let data = null;
  try {
    const raw = localStorage.getItem(FREQUENT_USAGE_STORAGE_KEY);
    if (raw) data = JSON.parse(raw);
  } catch { }

  if (!data || !data.cycleStartedAt || (now - Number(data.cycleStartedAt)) >= TEN_DAYS_MS) {
    data = {
      cycleStartedAt: now,
      counts: {}
    };
    try {
      localStorage.setItem(FREQUENT_USAGE_STORAGE_KEY, JSON.stringify(data));
    } catch { }
  }

  const msElapsed = now - Number(data.cycleStartedAt);
  const msRemaining = Math.max(0, TEN_DAYS_MS - msElapsed);
  const daysRemaining = Math.max(1, Math.ceil(msRemaining / (24 * 60 * 60 * 1000)));

  return {
    cycleStartedAt: Number(data.cycleStartedAt),
    counts: data.counts || {},
    daysRemaining
  };
}

function saveFrequentTabClick(tabId) {
  if (!tabId) return loadFrequentTabsState();
  const canonicalId = tabId === "betting_ratio" ? "revenue_trends" : tabId;
  const current = loadFrequentTabsState();
  const updatedCounts = {
    ...current.counts,
    [canonicalId]: (current.counts[canonicalId] || 0) + 1
  };
  const updated = {
    cycleStartedAt: current.cycleStartedAt,
    counts: updatedCounts
  };
  try {
    localStorage.setItem(FREQUENT_USAGE_STORAGE_KEY, JSON.stringify(updated));
  } catch { }
  return {
    ...updated,
    daysRemaining: current.daysRemaining
  };
}

const WORKSPACE_TAB_DEFS = {
  home: {
    id: "home",
    label: "Home Dashboard",
    icon: Home,
    activeClass: "bg-[#008559] text-white ring-2 ring-emerald-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-emerald-600"
  },
  meetings: {
    id: "meetings",
    label: "Zoom & Google Meet",
    icon: Video,
    activeClass: "bg-[#2D8CFF] text-white ring-2 ring-blue-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-blue-600"
  },
  sops: {
    id: "sops",
    label: "Task Board",
    icon: Layers,
    activeClass: "bg-slate-900 text-white ring-2 ring-emerald-400",
    activeIconClass: "text-emerald-400",
    inactiveIconClass: "text-slate-600"
  },
  weather: {
    id: "weather",
    label: "Field Weather Radar",
    icon: CloudSun,
    activeClass: "bg-slate-900 text-blue-400 ring-2 ring-blue-400",
    activeIconClass: "text-blue-400",
    inactiveIconClass: "text-blue-600"
  },
  incident_reports: {
    id: "incident_reports",
    label: "Incident Reports & NTE",
    icon: ShieldAlert,
    activeClass: "bg-rose-600 text-white ring-2 ring-rose-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-rose-600"
  },
  memo: {
    id: "memo",
    label: "Memo Generator",
    icon: FileText,
    activeClass: "bg-emerald-600 text-white ring-2 ring-emerald-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-emerald-600"
  },
  doc_studio: {
    id: "doc_studio",
    label: "Document Studio (Coupon Bond)",
    icon: Award,
    activeClass: "bg-amber-600 text-white ring-2 ring-amber-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-amber-600"
  },
  gross: {
    id: "gross",
    label: "Gross Report",
    icon: BarChart3,
    activeClass: "bg-slate-900 text-emerald-400 ring-2 ring-emerald-400",
    activeIconClass: "text-emerald-400",
    inactiveIconClass: "text-slate-600"
  },
  revenue_trends: {
    id: "revenue_trends",
    label: "Multi-Entity Revenue Trends",
    icon: TrendingUp,
    activeClass: "bg-slate-900 text-emerald-400 ring-2 ring-emerald-400",
    activeIconClass: "text-emerald-400",
    inactiveIconClass: "text-slate-600"
  },
  agents: {
    id: "agents",
    label: "Agents",
    icon: Users,
    activeClass: "bg-slate-900 text-white ring-2 ring-slate-400",
    activeIconClass: "text-white",
    inactiveIconClass: "text-slate-600"
  },
  supervisors_attendance: {
    id: "supervisors_attendance",
    label: "Supervisors Attendance",
    icon: UserCheck,
    activeClass: "bg-[#008559] text-white ring-2 ring-emerald-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-emerald-600"
  },
  permission_matrix: {
    id: "permission_matrix",
    label: "Role Permission Matrix",
    icon: ShieldCheck,
    activeClass: "bg-emerald-700 text-white ring-2 ring-emerald-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-emerald-600"
  },
  api_health: {
    id: "api_health",
    label: "API Configuration & Health",
    icon: Wrench,
    activeClass: "bg-slate-900 text-amber-400 ring-2 ring-amber-400",
    activeIconClass: "text-amber-400",
    inactiveIconClass: "text-amber-600"
  },
  geotagging: {
    id: "geotagging",
    label: "Territory GeoTagging & Road Map",
    icon: MapPin,
    activeClass: "bg-slate-950 text-emerald-400 ring-2 ring-emerald-400",
    activeIconClass: "text-emerald-400",
    inactiveIconClass: "text-emerald-600"
  },
  dole_handbook: {
    id: "dole_handbook",
    label: "DOLE Legal Guidelines",
    icon: ShieldCheck,
    activeClass: "bg-blue-600 text-white ring-2 ring-blue-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-blue-600"
  },
  hr_analytics: {
    id: "hr_analytics",
    label: "HR Workforce Analytics",
    icon: BarChart3,
    activeClass: "bg-purple-700 text-white ring-2 ring-purple-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-purple-600"
  },
  payroll_calc: {
    id: "payroll_calc",
    label: "13th Month Payroll",
    icon: Calculator,
    activeClass: "bg-amber-600 text-white ring-2 ring-amber-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-amber-600"
  },
  petty_cash: {
    id: "petty_cash",
    label: "Branch Expense & Vouchers",
    icon: Receipt,
    activeClass: "bg-emerald-700 text-white ring-2 ring-emerald-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-emerald-600"
  },
  salary_compensation: {
    id: "salary_compensation",
    label: "Salary & Compensation w/ Payslip",
    icon: Banknote,
    activeClass: "bg-[#008559] text-white ring-2 ring-emerald-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-emerald-600"
  },
  system_maintenance: {
    id: "system_maintenance",
    label: "Tab Maintenance Controller",
    icon: Wrench,
    activeClass: "bg-amber-600 text-white ring-2 ring-amber-300",
    activeIconClass: "text-white",
    inactiveIconClass: "text-amber-600"
  }
};

export default function Dashboard({ onLogout, currentUser, onNavigate }) {
  const [posts, setPosts] = useState(() => {
    try {
      const stored = localStorage.getItem("hrhub_local_bulletin_posts");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [supabaseMemos, setSupabaseMemos] = useState([]);
  const [loadingMemos, setLoadingMemos] = useState(true);
  const [supabaseProfiles, setSupabaseProfiles] = useState([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [presenceMap, setPresenceMap] = useState({});
  const [typingUsersMap, setTypingUsersMap] = useState({});
  const [isUserIdle, setIsUserIdle] = useState(false);
  const channelRef = useRef(null);
  const isUserIdleRef = useRef(false);
  const idleTimerRef = useRef(null);
  const typingTimeoutsRef = useRef({});
  const [newPostContent, setNewPostContent] = useState("");
  const [memoTitle, setMemoTitle] = useState("");
  const [memoCategory, setMemoCategory] = useState("Official Memo");
  const [isPosting, setIsPosting] = useState(false);
  const [memoNotice, setMemoNotice] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [maintenanceRegistry, setMaintenanceRegistry] = useState(() => getMaintenanceRegistry());
  const [systemNotifs, setSystemNotifs] = useState(() => getSystemNotifications());
  const [activeRestoredModalTab, setActiveRestoredModalTab] = useState(null);
  const [activeMaintenanceModalTab, setActiveMaintenanceModalTab] = useState(null);

  useEffect(() => {
    fetchMaintenanceFromCloud().then((cloudReg) => {
      if (cloudReg) setMaintenanceRegistry(cloudReg);
    });

    const handleMaintenanceChange = (e) => {
      if (e.detail) setMaintenanceRegistry(e.detail);
    };

    const handleNotificationsChange = (e) => {
      if (e.detail) setSystemNotifs(e.detail);
    };

    const unsubscribeMaintenanceLive = subscribeToMaintenanceLive((nextRegistry) => {
      setMaintenanceRegistry(nextRegistry);
    });

    window.addEventListener("hrhub_maintenance_changed", handleMaintenanceChange);
    window.addEventListener("hrhub_notifications_changed", handleNotificationsChange);
    return () => {
      unsubscribeMaintenanceLive();
      window.removeEventListener("hrhub_maintenance_changed", handleMaintenanceChange);
      window.removeEventListener("hrhub_notifications_changed", handleNotificationsChange);
    };
  }, []);
  const [activeView, setActiveView] = useState(() => {
    try {
      return localStorage.getItem("hrhub_active_view") || "communication";
    } catch {
      return "communication";
    }
  });
  const [viewSwitcherOpen, setViewSwitcherOpen] = useState(false);
  const [operationsSubTab, setOperationsSubTab] = useState("geotagging");
  const [isGeoTaggingMounted, setIsGeoTaggingMounted] = useState(false);

  useEffect(() => {
    const handleGeoTaggingVisibility = (e) => {
      setIsGeoTaggingMounted(!!e.detail);
    };
    window.addEventListener("hrhub_geotagging_visibility", handleGeoTaggingVisibility);
    return () => window.removeEventListener("hrhub_geotagging_visibility", handleGeoTaggingVisibility);
  }, []);
  const [activeTheme, setActiveTheme] = useState("sky");
  const [accountModal, setAccountModal] = useState(null);
  const [profileName, setProfileName] = useState(() => {
    const raw = currentUser?.name;
    if (!raw || raw === "Admin" || raw === "Super Administrator" || raw.toLowerCase() === "hrmd" || raw.toLowerCase() === "h r m d") {
      return "H R M D";
    }
    return raw;
  });
  const [profileRole, setProfileRole] = useState(() => {
    const raw = currentUser?.role;
    if (!raw || raw === "Super Administrator") return "HR Administrator";
    return raw;
  });
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || "admin@hrhub.com");
  const [profileCompany, setProfileCompany] = useState(() => {
    try {
      const raw = localStorage.getItem("hrhub_auth_user");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.company) return parsed.company;
      }
    } catch { }
    return currentUser?.company || "Simpal Group of Companies";
  });
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || "");
  const [profileLocation, setProfileLocation] = useState(currentUser?.branch || currentUser?.location || "");
  const [profileDepartment, setProfileDepartment] = useState(currentUser?.department || "");
  const [profileBio, setProfileBio] = useState(currentUser?.bio || "");
  const [profileJoinedDate, setProfileJoinedDate] = useState(currentUser?.hire_date || currentUser?.created_at || "");
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(currentUser?.photo_url || "");
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.name) {
        const isDefaultHrmd =
          currentUser.name === "Admin" ||
          currentUser.name === "Super Administrator" ||
          currentUser.name.toLowerCase() === "hrmd" ||
          currentUser.name.toLowerCase() === "h r m d";
        setProfileName(isDefaultHrmd ? "H R M D" : currentUser.name);
      }
      if (currentUser.role) {
        setProfileRole(currentUser.role === "Super Administrator" ? "HR Administrator" : currentUser.role);
      }
      if (currentUser.email) setProfileEmail(currentUser.email);
      if (currentUser.company) setProfileCompany(currentUser.company);
      if (currentUser.branch) setProfileLocation((prev) => prev || currentUser.branch);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser?.email) return;
    const targetEmail = currentUser.email.toLowerCase().trim();

    const syncProfileFromDatabase = async () => {
      try {
        const [empRes, profRes, customSettingsRes] = await Promise.all([
          supabase.from("employees").select("*").ilike("email", targetEmail).maybeSingle(),
          supabase.from("profiles").select("*").ilike("email", targetEmail).maybeSingle(),
          supabase.from("user_settings").select("settings_json").eq("user_id", `hrhub_user_profile_${targetEmail}`).maybeSingle()
        ]);

        const emp = empRes?.data || null;
        const prof = profRes?.data || null;
        const customMeta = customSettingsRes?.data?.settings_json || null;
        const dbUser = emp || prof;

        if (dbUser || customMeta) {
          const isDefaultHrmd =
            targetEmail === "admin@hrhub.com" ||
            dbUser?.name === "Admin" ||
            dbUser?.name === "Super Administrator" ||
            dbUser?.name?.toLowerCase() === "hrmd";

          const effName = customMeta?.name || (isDefaultHrmd ? "H R M D" : (dbUser?.name || currentUser.name || ""));
          const effCompany = isDefaultHrmd ? "Simpal Group of Companies" : (dbUser?.company || prof?.company || currentUser.company || "");
          const effRole = customMeta?.role || (isDefaultHrmd ? "HR Administrator" : (dbUser?.role || prof?.role || currentUser.role || ""));
          const effPhone =
            customMeta?.phone ??
            emp?.phone ??
            emp?.contact_number ??
            emp?.mobile ??
            emp?.metadata?.phone ??
            emp?.metadata?.contactNumber ??
            prof?.phone ??
            "";
          const effLocation =
            customMeta?.location ??
            emp?.branch ??
            emp?.address ??
            emp?.metadata?.address ??
            prof?.branch ??
            currentUser.branch ??
            "";
          const effDepartment =
            customMeta?.department ??
            emp?.department ??
            emp?.metadata?.department ??
            prof?.department ??
            "";
          const effBio =
            customMeta?.bio ??
            emp?.bio ??
            emp?.metadata?.bio ??
            prof?.bio ??
            "";
          const effJoined =
            emp?.date_hired ??
            emp?.hire_date ??
            emp?.metadata?.dateHired ??
            emp?.created_at ??
            prof?.created_at ??
            "";
          const effPhoto =
            emp?.photo_url ??
            emp?.avatar_url ??
            emp?.metadata?.photoUrl ??
            prof?.avatar_url ??
            "";

          if (effName) setProfileName(effName);
          if (effCompany) setProfileCompany(effCompany);
          if (effRole) setProfileRole(effRole);
          setProfilePhone(String(effPhone || ""));
          setProfileLocation(String(effLocation || ""));
          setProfileDepartment(String(effDepartment || ""));
          setProfileBio(String(effBio || ""));
          setProfileJoinedDate(String(effJoined || ""));
          setProfilePhotoUrl(String(effPhoto || ""));

          try {
            const raw = localStorage.getItem("hrhub_auth_user");
            if (raw) {
              const current = JSON.parse(raw);
              localStorage.setItem("hrhub_auth_user", JSON.stringify({
                ...current,
                name: effName,
                company: effCompany,
                role: effRole,
                branch: effLocation || current.branch,
                phone: effPhone,
                department: effDepartment,
                bio: effBio
              }));
            }
          } catch { }
        }
      } catch (err) {
        console.warn("syncProfileFromDatabase notice:", err);
      }
    };

    syncProfileFromDatabase();
  }, [currentUser?.email]);

  const handleSaveUserProfile = async (updated) => {
    const targetEmail = (profileEmail || currentUser?.email || "").toLowerCase().trim();
    if (!targetEmail) return { success: false, error: "No authenticated email found." };

    try {
      await supabase.from("user_settings").upsert(
        {
          user_id: `hrhub_user_profile_${targetEmail}`,
          settings_json: {
            name: updated.name,
            role: updated.role,
            phone: updated.phone,
            location: updated.location,
            department: updated.department,
            bio: updated.bio,
            updated_at: new Date().toISOString()
          },
          updated_at: new Date().toISOString()
        },
        { onConflict: "user_id" }
      );

      const { data: existingEmp } = await supabase
        .from("employees")
        .select("id, metadata")
        .ilike("email", targetEmail)
        .maybeSingle();

      if (existingEmp?.id) {
        const mergedMeta = {
          ...(existingEmp.metadata && typeof existingEmp.metadata === "object" ? existingEmp.metadata : {}),
          phone: updated.phone,
          contactNumber: updated.phone,
          address: updated.location,
          department: updated.department,
          bio: updated.bio
        };
        await supabase
          .from("employees")
          .update({
            name: updated.name,
            role: updated.role,
            branch: updated.location || undefined,
            metadata: mergedMeta
          })
          .eq("id", existingEmp.id);
      }

      await supabase
        .from("profiles")
        .update({
          name: updated.name,
          role: updated.role,
          branch: updated.location || undefined
        })
        .ilike("email", targetEmail);

      setProfileName(updated.name);
      setProfileRole(updated.role);
      setProfilePhone(updated.phone);
      setProfileLocation(updated.location);
      setProfileDepartment(updated.department);
      setProfileBio(updated.bio);

      setSupabaseProfiles((prev) =>
        prev.map((p) =>
          (p.email || "").toLowerCase().trim() === targetEmail
            ? {
              ...p,
              name: updated.name,
              role: updated.role,
              branch: updated.location || p.branch,
              phone: updated.phone,
              department: updated.department
            }
            : p
        )
      );

      try {
        const raw = localStorage.getItem("hrhub_auth_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          localStorage.setItem(
            "hrhub_auth_user",
            JSON.stringify({
              ...parsed,
              name: updated.name,
              role: updated.role,
              branch: updated.location || parsed.branch,
              phone: updated.phone,
              department: updated.department,
              bio: updated.bio
            })
          );
        }
      } catch { }

      return { success: true };
    } catch (err) {
      console.warn("handleSaveUserProfile error:", err);
      return { success: false, error: err?.message || "Failed to save profile." };
    }
  };

  const handleChangeUserPassword = async ({ newPassword }) => {
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err?.message || "Unable to update password." };
    }
  };

  const userInitials = profileName
    ? (profileName.replace(/\s+/g, "").toLowerCase() === "hrmd"
      ? "HR"
      : profileName.split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase())
    : (profileEmail ? profileEmail.slice(0, 2).toUpperCase() : "HR");
  const displayRole = profileRole || currentUser?.role || "Team Member";
  const displayCompany = profileCompany || currentUser?.company || "Simpal Group of Companies";

  const [openTabs, setOpenTabs] = useState(() => {
    try {
      const stored = localStorage.getItem("hrhub_workspace_open_tabs");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return ["sops"];
    } catch {
      return ["sops"];
    }
  });

  const [workspaceTab, setWorkspaceTab] = useState(() => {
    try {
      const storedTabs = localStorage.getItem("hrhub_workspace_open_tabs");
      const parsed = storedTabs ? JSON.parse(storedTabs) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const storedTab = localStorage.getItem("hrhub_workspace_tab");
        return parsed.includes(storedTab) ? storedTab : parsed[parsed.length - 1];
      }
      return "sops";
    } catch {
      return "sops";
    }
  });

  const [taskBoardItems, setTaskBoardItems] = useState([]);
  useEffect(() => {
    fetchAllTasks().then((list) => setTaskBoardItems(list || []));
    const unsub = subscribeToTaskBoardLive((list) => {
      if (Array.isArray(list)) setTaskBoardItems(list);
    });
    return () => {
      if (typeof unsub === "function") unsub();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("hrhub_active_view", activeView);
    } catch (e) {
      console.error(e);
    }
  }, [activeView]);

  useEffect(() => {
    try {
      localStorage.setItem("hrhub_workspace_open_tabs", JSON.stringify(openTabs));
    } catch (e) {
      console.error(e);
    }
  }, [openTabs]);

  useEffect(() => {
    try {
      if (workspaceTab) {
        localStorage.setItem("hrhub_workspace_tab", workspaceTab);
      } else {
        localStorage.removeItem("hrhub_workspace_tab");
      }
    } catch (e) {
      console.error(e);
    }
  }, [workspaceTab]);

  const [frequentStats, setFrequentStats] = useState(() => loadFrequentTabsState());

  const handleOpenWorkspaceTab = (tabId) => {
    const targetId = tabId === "betting_ratio" ? "revenue_trends" : tabId;
    if (!targetId || !WORKSPACE_TAB_DEFS[targetId]) return;
    if (targetId !== "system_maintenance" && isTabUnderMaintenance(targetId) && !isHRMD) {
      setActiveView("workspace");
      setWorkspaceTab(targetId);
      setActiveMaintenanceModalTab(targetId);
      return;
    }
    if (targetId === "system_maintenance" || targetId === "permission_matrix" || targetId === "api_health") {
      if (!isHRMD && !isUserTabAllowed(currentUserObj, targetId, matrixData)) {
        return;
      }
    } else if (!isUserTabAllowed(currentUserObj, targetId, matrixData)) {
      return;
    }
    setActiveView("workspace");
    setOpenTabs((prev) => {
      const withoutTab = prev.filter((id) => id !== targetId);
      return [...withoutTab, targetId];
    });
    setWorkspaceTab(targetId);

    const nextStats = saveFrequentTabClick(targetId);
    setFrequentStats(nextStats);
  };

  const handleCloseWorkspaceTab = (e, tabId) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setOpenTabs((prev) => {
      const next = prev.filter((id) => id !== tabId);
      if (workspaceTab === tabId) {
        const nextActive = next.length > 0 ? next[next.length - 1] : null;
        setWorkspaceTab(nextActive);
      }
      return next;
    });
  };
  const [agentsPanelOpen, setAgentsPanelOpen] = useState(false);
  const [grossReportOpen, setGrossReportOpen] = useState(false);
  const [memoGeneratorOpen, setMemoGeneratorOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiGeneratedMemoDraft, setAiGeneratedMemoDraft] = useState(null);
  const [communicationTab, setCommunicationTab] = useState("bulletin");

  const handleSelectCommunicationTab = (tabId) => {
    if (isTabUnderMaintenance(tabId) && !isHRMD) {
      setCommunicationTab(tabId);
      setActiveMaintenanceModalTab(tabId);
      return;
    }
    setCommunicationTab(tabId);
  };

  useEffect(() => {
    const currentActiveTab = activeView === "communication" ? communicationTab : (workspaceTab || "home");
    if (currentActiveTab && currentActiveTab !== "home" && isTabRecentlyRestored(currentActiveTab)) {
      const restoredInfo = getTabRestoredInfo(currentActiveTab);
      if (restoredInfo?.restoredAt && !isRestoredNoticeDismissed(currentActiveTab, restoredInfo.restoredAt)) {
        setActiveRestoredModalTab(currentActiveTab);
      }
    }
  }, [activeView, communicationTab, workspaceTab, maintenanceRegistry]);

  useEffect(() => {
    if (!currentUser) return;
    const userPayload = {
      name: profileName || currentUser.name || "HR Officer",
      email: currentUser.email || profileEmail || "unknown",
      role: profileRole || currentUser.role || "HR Administrator",
      company: profileCompany || currentUser.company || "Simpal Group of Companies",
      branch: currentUser.branch || "Head Office (SGC)"
    };
    const currentModule = activeView === "communication" ? communicationTab : (workspaceTab || "home");

    const timer = setTimeout(() => {
      logSystemActivity(userPayload, currentModule, { isAfk: isUserAfkRef.current });
    }, 2000);

    return () => clearTimeout(timer);
  }, [workspaceTab, communicationTab, activeView, currentUser, profileName, profileEmail, profileRole, profileCompany]);

  const lastUserActivityRef = useRef(Date.now());
  const isUserAfkRef = useRef(false);
  const tabRefocusTimeRef = useRef(0);

  useEffect(() => {
    if (!currentUser) return;

    const userPayload = {
      name: profileName || currentUser.name || "HR Officer",
      email: currentUser.email || profileEmail || "unknown",
      role: profileRole || currentUser.role || "HR Administrator",
      company: profileCompany || currentUser.company || "Simpal Group of Companies",
      branch: currentUser.branch || "Head Office (SGC)"
    };

    const handleUserInteraction = () => {
      lastUserActivityRef.current = Date.now();
      if (isUserAfkRef.current) {
        isUserAfkRef.current = false;
        const currentMod = activeView === "communication" ? communicationTab : (workspaceTab || "home");
        updateUserPresenceStatus({ user: userPayload, isAfk: false, currentModule: currentMod });
      }
    };

    let lastThrottledTime = 0;
    const throttledInteraction = () => {
      const now = Date.now();
      if (isUserAfkRef.current && (now - tabRefocusTimeRef.current < 2500)) {
        return;
      }
      if (now - lastThrottledTime > 2500) {
        lastThrottledTime = now;
        handleUserInteraction();
      }
    };

    window.addEventListener("mousemove", throttledInteraction, { passive: true });
    window.addEventListener("keydown", handleUserInteraction, { passive: true });
    window.addEventListener("click", handleUserInteraction, { passive: true });
    window.addEventListener("scroll", throttledInteraction, { passive: true });
    window.addEventListener("touchstart", handleUserInteraction, { passive: true });

    const interval = setInterval(() => {
      const now = Date.now();
      const idleTime = now - lastUserActivityRef.current;
      const IDLE_LIMIT = 45 * 1000;

      if (idleTime >= IDLE_LIMIT && !isUserAfkRef.current) {
        isUserAfkRef.current = true;
        const currentMod = activeView === "communication" ? communicationTab : (workspaceTab || "home");
        updateUserPresenceStatus({ user: userPayload, isAfk: true, currentModule: currentMod });
      }
    }, 5000);

    let hideTimer = null;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        hideTimer = setTimeout(() => {
          if (!isUserAfkRef.current) {
            isUserAfkRef.current = true;
            const currentMod = activeView === "communication" ? communicationTab : (workspaceTab || "home");
            updateUserPresenceStatus({ user: userPayload, isAfk: true, currentModule: currentMod });
          }
        }, 25000);
      } else {
        if (hideTimer) clearTimeout(hideTimer);
        tabRefocusTimeRef.current = Date.now();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const heartbeatInterval = setInterval(() => {
      const currentMod = activeView === "communication" ? communicationTab : (workspaceTab || "home");
      sendUserHeartbeat({
        user: userPayload,
        isAfk: isUserAfkRef.current,
        currentModule: currentMod
      });
    }, 45000);

    const handleUnload = () => {
      closeActiveModuleSession({ user: userPayload });
    };
    window.addEventListener("beforeunload", handleUnload);
    window.addEventListener("pagehide", handleUnload);

    return () => {
      window.removeEventListener("mousemove", throttledInteraction);
      window.removeEventListener("keydown", handleUserInteraction);
      window.removeEventListener("click", handleUserInteraction);
      window.removeEventListener("scroll", throttledInteraction);
      window.removeEventListener("touchstart", handleUserInteraction);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleUnload);
      window.removeEventListener("pagehide", handleUnload);
      clearInterval(interval);
      clearInterval(heartbeatInterval);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [currentUser, profileName, profileEmail, profileRole, profileCompany, activeView, communicationTab, workspaceTab]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  const [matrixData, setMatrixData] = useState(() => getRbacMatrixData());
  useEffect(() => {
    loadRbacMatrixFromCloud().then((cloudData) => {
      if (cloudData) setMatrixData(cloudData);
    });

    const handleRbacUpdate = (e) => {
      if (e.detail) {
        setMatrixData(e.detail);
      }
    };
    const handleSwitchWorkspaceTab = (e) => {
      if (e.detail?.tabId) {
        setActiveView("workspace");
        handleOpenWorkspaceTab(e.detail.tabId);
        if (e.detail.employee) {
          try {
            localStorage.setItem("hrhub_incident_target_employee", JSON.stringify(e.detail.employee));
          } catch (err) {
            console.warn("Target emp storage notice:", err);
          }
          setTimeout(() => {
            window.dispatchEvent(
              new CustomEvent("hrhub_file_incident_report", {
                detail: { employee: e.detail.employee }
              })
            );
          }, 80);
        }
      }
    };
    const handleEmployeeDeleted = (e) => {
      const { email, id } = e.detail || {};
      setSupabaseProfiles((prev) =>
        prev.filter((p) => {
          const matchId = id && String(p.id) === String(id);
          const matchEmail = email && (p.email || "").toLowerCase() === (email || "").toLowerCase();
          return !matchId && !matchEmail;
        })
      );
    };
    window.addEventListener("hrhub_rbac_updated", handleRbacUpdate);
    window.addEventListener("hrhub_switch_workspace_tab", handleSwitchWorkspaceTab);
    window.addEventListener("hrhub_employee_deleted", handleEmployeeDeleted);

    let channel = null;
    if (supabase) {
      channel = supabase
        .channel("realtime_rbac_sync_dashboard")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "user_settings" },
          (payload) => {
            if (payload?.new?.user_id === "hrhub_rbac_matrix_master" && payload?.new?.settings_json) {
              saveRbacMatrixData(payload.new.settings_json);
              setMatrixData(payload.new.settings_json);
            }
          }
        )
        .subscribe();
    }

    return () => {
      window.removeEventListener("hrhub_rbac_updated", handleRbacUpdate);
      window.removeEventListener("hrhub_switch_workspace_tab", handleSwitchWorkspaceTab);
      window.removeEventListener("hrhub_employee_deleted", handleEmployeeDeleted);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const currentUserObj = useMemo(() => {
    let rawAuth = null;
    try {
      const raw = localStorage.getItem("hrhub_auth_user");
      if (raw) rawAuth = JSON.parse(raw);
    } catch { }

    const company = currentUser?.company || rawAuth?.company || profileCompany || "Simpal Group of Companies";
    const role = currentUser?.role || rawAuth?.role || profileRole || "Team Member";
    const email = (currentUser?.email || rawAuth?.email || profileEmail || "").toLowerCase().trim();
    const name = currentUser?.name || rawAuth?.name || profileName || "";

    return {
      email,
      name,
      role,
      company
    };
  }, [currentUser, profileEmail, profileRole, profileCompany, profileName]);

  const isHRMD = useMemo(() => {
    const curEmail = (currentUserObj.email || "").toLowerCase().trim();
    const role = (currentUserObj.role || "").toLowerCase().trim();
    const name = (currentUserObj.name || "").toLowerCase().trim();
    const company = (currentUserObj.company || "").toLowerCase().trim();

    const isSubsidiary =
      company.includes("5a") ||
      company.includes("royal") ||
      company.includes("maguindanao") ||
      company.includes("imperial") ||
      company.includes("cotabato") ||
      company.includes("glowing") ||
      company.includes("fortune") ||
      company.includes("iligan") ||
      company.includes("lucky") ||
      company.includes("betplay") ||
      company.includes("mandaue") ||
      company.includes("mc power") ||
      company.includes("simcon");

    if (isSubsidiary && !isHeadOffice(company)) {
      return false;
    }

    return (
      curEmail === "admin@hrhub.com" ||
      curEmail === "jay@simpalgroup.com" ||
      curEmail === "efilfonimda@gmail.com" ||
      curEmail.includes("hrmd") ||
      name.replace(/\s+/g, "") === "hrmd" ||
      (isHeadOffice(company) && (role.includes("hr administrator") || role.includes("super administrator")))
    );
  }, [currentUserObj]);

  const isHoAdminDefault = isHeadOfficeHrAdminUser(currentUserObj, isHRMD);

  useEffect(() => {
    if (isHRMD) return;

    const currentActiveTab = activeView === "communication"
      ? communicationTab
      : (workspaceTab || "home");

    let targetTab = currentActiveTab !== "home" && isTabUnderMaintenance(currentActiveTab)
      ? currentActiveTab
      : null;

    if (!targetTab) {
      const activeMaintenanceEntries = Object.entries(maintenanceRegistry?.maintenance || {})
        .filter(([, info]) => info?.isUnderMaintenance)
        .sort(([, a], [, b]) => new Date(b?.startedAt || 0).getTime() - new Date(a?.startedAt || 0).getTime());
      if (activeMaintenanceEntries.length > 0) targetTab = activeMaintenanceEntries[0][0];
    }

    if (!targetTab) return;

    const maintenanceInfo = getTabMaintenanceInfo(targetTab);
    const noticeKey = `hrhub_maintenance_started:${targetTab}:${maintenanceInfo?.startedAt || "active"}`;

    try {
      if (sessionStorage.getItem(noticeKey) === "seen") return;
      sessionStorage.setItem(noticeKey, "seen");
    } catch { }

    setActiveMaintenanceModalTab(targetTab);
  }, [activeView, communicationTab, workspaceTab, maintenanceRegistry, isHRMD]);

  const canAccessTab = useCallback(
    (tabId) => {
      if (!tabId) return true;
      if (tabId !== "system_maintenance" && isTabUnderMaintenance(tabId) && !isHRMD) {
        return false;
      }
      if (tabId === "system_maintenance" || tabId === "permission_matrix" || tabId === "api_health") {
        if (isHRMD) return true;
        return isUserTabAllowed(currentUserObj, tabId, matrixData);
      }
      return isUserTabAllowed(currentUserObj, tabId, matrixData);
    },
    [currentUserObj, matrixData, isHRMD, maintenanceRegistry]
  );
  const myAccountOverrideMap = useMemo(() => {
    const overrides = matrixData?.accountOverrides;
    if (!overrides) return null;
    const email = (currentUserObj?.email || "").toLowerCase().trim();
    if (!email) return null;
    if (overrides[email]) return overrides[email];
    const matchKey = Object.keys(overrides).find((k) => k.toLowerCase().trim() === email);
    return matchKey ? overrides[matchKey] : null;
  }, [matrixData, currentUserObj]);

  const resolveAdminFeature = (featureKey, parentTabKey) => {
    if (!isUserTabAllowed(currentUserObj, parentTabKey, matrixData)) return false;
    if (myAccountOverrideMap && typeof myAccountOverrideMap[featureKey] === "boolean") {
      return myAccountOverrideMap[featureKey];
    }
    if (isHoAdminDefault) return true;
    return isUserFeatureAllowed(currentUserObj, featureKey, matrixData);
  };

  const canUseAiBuddy = isUserTabAllowed(currentUserObj, "ai_buddy_assistant", matrixData);
  const canManageTaskBoard = resolveAdminFeature("manage_sop_tasks", "sops");
  const canManageCommHelpdesk = resolveAdminFeature("comm_manage_helpdesk", "communication");
  const canManageCommEngagement = resolveAdminFeature("comm_manage_engagement", "communication");

  const taskBoardBadgeCount = useMemo(() => {
    const visible = getVisibleTasksForUser(taskBoardItems, currentUserObj, canManageTaskBoard);
    const email = (currentUserObj?.email || "").toLowerCase().trim();
    return visible.filter((t) => {
      const st = getEffectiveTaskStatusForUser(t, email, canManageTaskBoard);
      return canManageTaskBoard ? st === "for_review" : (st === "backlog" || st === "in_progress");
    }).length;
  }, [taskBoardItems, currentUserObj, canManageTaskBoard]);

  const isCommWorkspaceAllowed = isUserTabAllowed(currentUserObj, "communication", matrixData);
  const canViewBulletin = isUserFeatureAllowed(currentUserObj, "comm_bulletin", matrixData);
  const canPostBulletin = isUserFeatureAllowed(currentUserObj, "comm_post_bulletin", matrixData);
  const canViewDirectory = isUserFeatureAllowed(currentUserObj, "comm_directory", matrixData);
  const canViewAttendance = isUserFeatureAllowed(currentUserObj, "comm_attendance", matrixData);
  const canViewPolicies = isUserFeatureAllowed(currentUserObj, "comm_policies", matrixData);
  const canViewHrHelpdesk = isUserFeatureAllowed(currentUserObj, "comm_hr_helpdesk", matrixData);
  const canViewItHelpdesk = isUserFeatureAllowed(currentUserObj, "comm_it_helpdesk", matrixData);
  const canViewFinanceDesk = isUserFeatureAllowed(currentUserObj, "comm_finance_desk", matrixData);
  const canViewKnowledgeCenter = isUserFeatureAllowed(currentUserObj, "comm_knowledge_center", matrixData);
  const canViewSuggestionBox = isUserFeatureAllowed(currentUserObj, "comm_suggestion_box", matrixData);
  const canViewLeaderboards = isUserFeatureAllowed(currentUserObj, "comm_leaderboards", matrixData);
  const canViewPollsSurveys = isUserFeatureAllowed(currentUserObj, "comm_polls_surveys", matrixData);

  useEffect(() => {
    if (activeView === "communication" && isCommWorkspaceAllowed) {
      const tabs = [
        { id: "bulletin", allowed: canViewBulletin },
        { id: "directory", allowed: canViewDirectory },
        { id: "attendance", allowed: canViewAttendance },
        { id: "policies", allowed: canViewPolicies },
        { id: "hr_helpdesk", allowed: canViewHrHelpdesk },
        { id: "it_helpdesk", allowed: canViewItHelpdesk },
        { id: "finance_desk", allowed: canViewFinanceDesk },
        { id: "knowledge_center", allowed: canViewKnowledgeCenter },
        { id: "suggestion_box", allowed: canViewSuggestionBox },
        { id: "leaderboards", allowed: canViewLeaderboards },
        { id: "polls_surveys", allowed: canViewPollsSurveys }
      ];
      const currentAllowed = tabs.find((t) => t.id === communicationTab)?.allowed;
      if (!currentAllowed) {
        const firstAllowed = tabs.find((t) => t.allowed);
        if (firstAllowed) {
          setCommunicationTab(firstAllowed.id);
        }
      }
    }
  }, [
    activeView,
    isCommWorkspaceAllowed,
    communicationTab,
    canViewBulletin,
    canViewDirectory,
    canViewAttendance,
    canViewPolicies,
    canViewHrHelpdesk,
    canViewItHelpdesk,
    canViewFinanceDesk,
    canViewKnowledgeCenter,
    canViewSuggestionBox,
    canViewLeaderboards,
    canViewPollsSurveys
  ]);

  useEffect(() => {
    setOpenTabs((prev) => {
      const filtered = prev.filter((id) => {
        if (isTabUnderMaintenance(id) && !isHRMD) return true;
        return canAccessTab(id);
      });
      return filtered.length !== prev.length ? filtered : prev;
    });
    if (
      workspaceTab &&
      workspaceTab !== "home" &&
      !canAccessTab(workspaceTab) &&
      !(isTabUnderMaintenance(workspaceTab) && !isHRMD)
    ) {
      const firstAllowedTab = Object.keys(WORKSPACE_TAB_DEFS).find(
        (id) => id !== "home" && canAccessTab(id)
      );
      setWorkspaceTab(canAccessTab("home") ? "home" : (firstAllowedTab || null));
    }
  }, [canAccessTab, workspaceTab, maintenanceRegistry, isHRMD]);

  useEffect(() => {
    if (!currentUser) return;
    const roleLower = String(currentUser.role || profileRole || "").toLowerCase();
    const isHrOrAdmin =
      isHRMD ||
      roleLower.includes("hr") ||
      roleLower.includes("admin") ||
      currentUser.isAssignedEntityHR;

    if (isHrOrAdmin) {
      const today = getTodayDateStr();
      const userEmail = (currentUser.email || profileEmail || "unknown").toLowerCase();
      const storageKey = `hrhub_shift_login_audit_${userEmail}_${today}`;

      if (!sessionStorage.getItem(storageKey)) {
        sessionStorage.setItem(storageKey, "true");
        autoLogHRAction({
          user: {
            name: profileName || currentUser.name || "HR Officer",
            email: userEmail,
            role: profileRole || currentUser.role || "HR Administrator",
            company: profileCompany || currentUser.company || "Simpal Group of Companies",
            branch: currentUser.branch || "Head Office (SGC)"
          },
          taskProject: "Daily HR Shift Login & Station Portal Check-in",
          category: "Shift Attendance & Station Check-in",
          progressComments: `Initiated active operational shift and workstation session at ${profileCompany || currentUser.company}.`,
          status: "Completed",
          durationMinutes: 15
        });
      }
    }
  }, [currentUser, isHRMD, profileName, profileRole, profileEmail, profileCompany]);

  const [activeDirectChatUser, setActiveDirectChatUser] = useState(null);
  const activeDirectChatUserRef = useRef(null);
  useEffect(() => {
    activeDirectChatUserRef.current = activeDirectChatUser;
  }, [activeDirectChatUser]);

  const [directChatInput, setDirectChatInput] = useState("");
  const [directMessagesMap, setDirectMessagesMap] = useState(() => getStoredChatMap());
  const [readReceipts, setReadReceipts] = useState(() => getStoredReadReceipts());
  const [chatSearchQuery, setChatSearchQuery] = useState("");

  const getChatKey = (userEmail) => {
    const cur = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase();
    const target = (userEmail || "").toLowerCase();
    return getChatThreadKey(cur, target);
  };

  const handleOpenDirectChat = async (prof) => {
    if (!prof) return;
    setActiveDirectChatUser(prof);
    setMessagesOpen(false);

    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase();
    const recipientEmail = (prof.email || "").toLowerCase();
    const threadKey = getChatThreadKey(myEmail, recipientEmail);

    const updatedReceipts = markThreadAsRead(myEmail, recipientEmail);
    if (updatedReceipts) setReadReceipts(updatedReceipts);

    const msgs = await fetchConversationMessages(myEmail, recipientEmail);
    setDirectMessagesMap((prev) => ({
      ...prev,
      [threadKey]: msgs
    }));
  };

  useEffect(() => {
    if (!activeDirectChatUser) return;
    const myEmail = (currentUser?.email || profileEmail || "").trim().toLowerCase();
    const recipientEmail = (activeDirectChatUser.email || "").trim().toLowerCase();
    if (!myEmail || !recipientEmail) return;

    const threadKey = getChatThreadKey(myEmail, recipientEmail);

    const syncActiveThread = async () => {
      try {
        const msgs = await fetchConversationMessages(myEmail, recipientEmail);
        if (msgs && Array.isArray(msgs)) {
          setDirectMessagesMap((prev) => {
            const currentMsgs = prev[threadKey] || [];
            if (
              currentMsgs.length !== msgs.length ||
              JSON.stringify(currentMsgs.map((m) => m.id)) !== JSON.stringify(msgs.map((m) => m.id))
            ) {
              return {
                ...prev,
                [threadKey]: msgs
              };
            }
            return prev;
          });
        }
      } catch (err) {
        console.warn("Active thread live sync notice:", err);
      }
    };

    const intervalId = setInterval(syncActiveThread, 2000);
    return () => clearInterval(intervalId);
  }, [activeDirectChatUser?.email, currentUser?.email, profileEmail]);

  const handleSendDirectMessage = async ({ text, image, replyTo }) => {
    if ((!text && !image) || !activeDirectChatUser) return;
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase().trim();
    const myName = profileName || currentUser?.name || "Team Member";
    const recipientEmail = (activeDirectChatUser.email || "").toLowerCase().trim();
    const threadKey = getChatThreadKey(myEmail, recipientEmail);

    const newMsg = await sendChatMessage({
      senderEmail: myEmail,
      senderName: myName,
      receiverEmail: recipientEmail,
      text,
      image,
      replyTo
    });

    setDirectMessagesMap((prev) => ({
      ...prev,
      [threadKey]: [...(prev[threadKey] || []).filter((m) => m.id !== newMsg.id), newMsg]
    }));

    if (channelRef.current) {
      channelRef.current.send({
        type: "broadcast",
        event: "direct_chat_message",
        payload: {
          action: "new",
          message: newMsg,
          threadKey,
          senderEmail: myEmail,
          receiverEmail: recipientEmail
        }
      }).catch((err) => console.warn("Broadcast direct message error:", err));
    }
  };

  const handleReactDirectMessage = async (messageId, emoji) => {
    if (!activeDirectChatUser || !messageId || !emoji) return;
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase().trim();
    const recipientEmail = (activeDirectChatUser.email || "").toLowerCase().trim();
    const threadKey = getChatThreadKey(myEmail, recipientEmail);

    const updatedThread = await reactChatMessage({
      messageId,
      emoji,
      userEmail: myEmail,
      threadKey,
      currentMessages: directMessagesMap[threadKey] || []
    });

    setDirectMessagesMap((prev) => ({
      ...prev,
      [threadKey]: updatedThread
    }));

    if (channelRef.current) {
      channelRef.current.send({
        type: "broadcast",
        event: "direct_chat_message",
        payload: {
          action: "react",
          messageId,
          emoji,
          userEmail: myEmail,
          threadKey,
          senderEmail: myEmail,
          receiverEmail: recipientEmail,
          updatedThread
        }
      }).catch((err) => console.warn("Broadcast reaction error:", err));
    }
  };

  const handleDeleteDirectMessage = async (messageId) => {
    if (!activeDirectChatUser || !messageId) return;
    const recipientEmail = (activeDirectChatUser.email || "").toLowerCase().trim();
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase().trim();
    const threadKey = getChatThreadKey(myEmail, recipientEmail);

    const updatedThread = await deleteChatMessage({
      messageId,
      threadKey,
      currentMessages: directMessagesMap[threadKey] || []
    });

    setDirectMessagesMap((prev) => ({
      ...prev,
      [threadKey]: updatedThread
    }));

    if (channelRef.current) {
      channelRef.current.send({
        type: "broadcast",
        event: "direct_chat_message",
        payload: {
          action: "delete",
          messageId,
          threadKey,
          senderEmail: myEmail,
          receiverEmail: recipientEmail,
          updatedThread
        }
      }).catch((err) => console.warn("Broadcast delete message error:", err));
    }
  };

  const handleUpdateProfile = (id, data) => {
    if (!data) return;
    setSupabaseProfiles((prev) => {
      const targetId = id ? String(id) : data.id ? String(data.id) : null;
      const targetEmail = data.email ? data.email.toLowerCase().trim() : null;

      const existingIndex = prev.findIndex((p) => {
        const matchId = targetId && String(p.id) === targetId;
        const matchEmail = targetEmail && p.email?.toLowerCase().trim() === targetEmail;
        return matchId || matchEmail;
      });

      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = { ...next[existingIndex], ...data };
        return next;
      }

      return [data, ...prev];
    });
  };

  const handleDeleteProfile = async (id, email) => {
    if (email) await deleteStoredEmployee(email);
    if (id) await deleteStoredEmployee(id);

    try {
      if (id && !String(id).startsWith("prof-") && !String(id).startsWith("db-") && !String(id).startsWith("emp-")) {
        await supabase.from("profiles").delete().eq("id", id);
      } else if (email) {
        await supabase.from("profiles").delete().ilike("email", email);
      }
    } catch (err) {
      console.warn("Delete from Supabase notice:", err);
    }

    setSupabaseProfiles((prev) =>
      prev.filter((p) => {
        const matchId = id && String(p.id) === String(id);
        const matchEmail = email && (p.email || "").toLowerCase() === (email || "").toLowerCase();
        return !matchId && !matchEmail;
      })
    );
  };

  const isCommunicationView = activeView === "communication";
  const pageTheme = THEME_OPTIONS.find((theme) => theme.id === activeTheme)?.page || "bg-sky-50";

  const fetchMemos = async () => {
    try {
      setLoadingMemos(true);
      const { data, error } = await supabase
        .from("memos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Memos query:", error.message);
      } else if (data) {
        setSupabaseMemos(data);
      }
    } catch (err) {
      console.error("fetchMemos error:", err);
    } finally {
      setLoadingMemos(false);
    }
  };

  const fetchProfiles = async () => {
    try {
      setLoadingProfiles(true);
      await fetchEmployeesFromDatabase();
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.warn("Profiles query notice:", error.message);
      }
      const unified = mergeProfilesWithStored(data || []);
      setSupabaseProfiles(unified);
    } catch (err) {
      console.error("fetchProfiles error:", err);
    } finally {
      setLoadingProfiles(false);
    }
  };

  useEffect(() => {
    const IDLE_TIMEOUT_MS = 2 * 60 * 1000;

    const setIdle = (idle) => {
      if (isUserIdleRef.current !== idle) {
        isUserIdleRef.current = idle;
        setIsUserIdle(idle);

        const myEmail = (currentUser?.email || profileEmail || "").trim().toLowerCase();
        if (channelRef.current && myEmail && !myEmail.startsWith("guest-")) {
          channelRef.current.track({
            email: myEmail,
            name: profileName || currentUser?.name || "Team Member",
            status: idle ? "away" : "active",
            online_at: new Date().toISOString()
          }).catch(() => { });
        }
      }
    };

    const resetIdleTimer = () => {
      if (document.visibilityState === "hidden") {
        setIdle(true);
        return;
      }
      setIdle(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        setIdle(true);
      }, IDLE_TIMEOUT_MS);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        setIdle(true);
      } else {
        resetIdleTimer();
      }
    };

    const activityEvents = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    activityEvents.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibilityChange);

    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [currentUser?.email, profileEmail, profileName]);

  useEffect(() => {
    fetchMemos();
    fetchProfiles();

    const currentEmail = (currentUser?.email || profileEmail || "").trim().toLowerCase();
    if (currentEmail) {
      fetchAllUserThreads(currentEmail).then((threads) => {
        if (threads) setDirectMessagesMap(threads);
      });
    }

    const presenceKey = currentEmail || `guest-${Math.random().toString(36).slice(2, 8)}`;

    const channel = supabase.channel("hrhub-realtime-presence", {
      config: {
        presence: {
          key: presenceKey
        }
      }
    });

    channelRef.current = channel;

    const parsePresenceState = () => {
      const state = channel.presenceState();
      const newMap = {};
      Object.keys(state).forEach((key) => {
        const presences = state[key] || [];
        presences.forEach((p) => {
          const email = (p?.email || key || "").toLowerCase().trim();
          if (email && !email.startsWith("guest-")) {
            newMap[email] = {
              status: p?.status === "away" ? "away" : "active",
              name: p?.name,
              online_at: p?.online_at
            };
          }
        });
      });
      setPresenceMap(newMap);
    };

    channel
      .on("postgres_changes", { event: "*", schema: "public", table: "memos" }, () => {
        fetchMemos();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
        fetchProfiles();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, async () => {
        const cEmail = (currentUser?.email || profileEmail || "").toLowerCase();
        if (cEmail) {
          const freshThreads = await fetchAllUserThreads(cEmail);
          if (freshThreads) setDirectMessagesMap(freshThreads);
        }
      })
      .on("presence", { event: "sync" }, parsePresenceState)
      .on("presence", { event: "join" }, parsePresenceState)
      .on("presence", { event: "leave" }, parsePresenceState)
      .on("broadcast", { event: "direct_chat_message" }, (eventData) => {
        const payload = eventData?.payload;
        if (!payload) return;
        const myEmail = (currentUser?.email || profileEmail || "").toLowerCase().trim();
        const { action, message, threadKey, senderEmail, receiverEmail, updatedThread } = payload;

        const isMeSender = senderEmail && senderEmail.toLowerCase().trim() === myEmail;
        const isMeReceiver = receiverEmail && receiverEmail.toLowerCase().trim() === myEmail;

        if (isMeReceiver || isMeSender) {
          if (action === "new" && message) {
            const formattedMsg = {
              ...message,
              isIncoming: message.senderEmail?.toLowerCase().trim() !== myEmail
            };

            setDirectMessagesMap((prev) => {
              const currentList = prev[threadKey] || [];
              if (currentList.some((m) => m.id === formattedMsg.id)) {
                return prev;
              }
              const nextList = [...currentList, formattedMsg];
              const localMap = getStoredChatMap();
              localMap[threadKey] = nextList;
              saveStoredChatMap(localMap);

              return {
                ...prev,
                [threadKey]: nextList
              };
            });

            if (
              activeDirectChatUserRef.current &&
              senderEmail &&
              activeDirectChatUserRef.current.email?.toLowerCase().trim() === senderEmail.toLowerCase().trim()
            ) {
              const updatedReceipts = markThreadAsRead(myEmail, senderEmail);
              if (updatedReceipts) setReadReceipts(updatedReceipts);
            }
          } else if ((action === "react" || action === "delete") && updatedThread) {
            setDirectMessagesMap((prev) => {
              const nextMap = { ...prev, [threadKey]: updatedThread };
              const localMap = getStoredChatMap();
              localMap[threadKey] = updatedThread;
              saveStoredChatMap(localMap);
              return nextMap;
            });
          }
        }
      })
      .on("broadcast", { event: "user_typing" }, ({ payload }) => {
        if (!payload) return;
        const { senderEmail, receiverEmail, isTyping } = payload;
        const myEmail = (currentUser?.email || profileEmail || "").toLowerCase().trim();
        if (receiverEmail && receiverEmail.toLowerCase().trim() === myEmail && senderEmail) {
          const senderKey = senderEmail.toLowerCase().trim();
          setTypingUsersMap((prev) => {
            const next = { ...prev };
            if (isTyping) {
              next[senderKey] = true;
            } else {
              delete next[senderKey];
            }
            return next;
          });

          if (typingTimeoutsRef.current[senderKey]) {
            clearTimeout(typingTimeoutsRef.current[senderKey]);
          }
          if (isTyping) {
            typingTimeoutsRef.current[senderKey] = setTimeout(() => {
              setTypingUsersMap((prev) => {
                const next = { ...prev };
                delete next[senderKey];
                return next;
              });
            }, 3500);
          }
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED" && currentEmail && !currentEmail.startsWith("guest-")) {
          try {
            await channel.track({
              email: currentEmail,
              name: profileName || currentUser?.name || "Team Member",
              status: isUserIdleRef.current ? "away" : "active",
              online_at: new Date().toISOString()
            });
          } catch (trackErr) {
            console.warn("Presence tracking error:", trackErr);
          }
        }
      });

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [currentUser?.email, profileEmail, profileName]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const title = memoTitle.trim() || "Company Announcement";
    const authorName = profileName || currentUser?.name || "HR Admin";
    const category = memoCategory || "Official Memo";
    const content = newPostContent.trim();

    setIsPosting(true);
    setMemoNotice(null);

    try {
      const { data, error } = await supabase.from("memos").insert([
        {
          title,
          content,
          category,
          author_name: authorName
        }
      ]).select();

      if (error) {
        console.warn("Memo insert notice:", error);
        const localPost = {
          id: `local-${Date.now()}`,
          author: authorName,
          company: "Simpal Group of Companies",
          time: "Just now",
          badge: category,
          badgeColor: getCategoryBadgeColor(category),
          title,
          content,
          likes: 0,
          comments: 0,
          pinned: false,
          isLocal: true
        };
        setPosts((prev) => {
          const updated = [localPost, ...prev];
          try {
            localStorage.setItem("hrhub_local_bulletin_posts", JSON.stringify(updated));
          } catch { }
          return updated;
        });
        setMemoNotice({
          type: "success",
          message: "Memo successfully posted to Bulletin Board!"
        });
        setNewPostContent("");
        setMemoTitle("");
      } else {
        setMemoNotice({
          type: "success",
          message: "Memo successfully posted to company bulletin!"
        });
        setNewPostContent("");
        setMemoTitle("");
        fetchMemos();
      }
    } catch (err) {
      console.error("Error creating post:", err);
      setMemoNotice({
        type: "error",
        message: "Failed to post memo: " + err.message
      });
    } finally {
      setIsPosting(false);
      setTimeout(() => setMemoNotice(null), 5000);
    }
  };

  const displayMemos = [
    ...supabaseMemos.map((m) => ({
      id: m.id,
      author: m.author_name || "HR Admin",
      company: "Simpal Group of Companies",
      time: formatTimeAgo(m.created_at),
      badge: m.category || "Official Memo",
      badgeColor: getCategoryBadgeColor(m.category),
      title: m.title || "Official Memo",
      content: m.content || "",
      imageUrl: m.image_url,
      likes: 0,
      comments: 0,
      pinned: false,
      isOfficial: true
    })),
    ...posts,
    ...(supabaseMemos.length === 0 && posts.length === 0 ? INITIAL_POSTS : [])
  ];

  const currentEmail = (currentUser?.email || profileEmail || "").trim().toLowerCase();

  const getUserPresenceStatus = (email) => {
    if (!email) return "offline";
    const clean = email.toLowerCase().trim();
    if (currentEmail && clean === currentEmail) {
      return isUserIdle ? "away" : "active";
    }
    const presence = presenceMap[clean];
    if (!presence) return "offline";
    return presence.status === "away" ? "away" : "active";
  };

  const isUserOnline = (email) => {
    return getUserPresenceStatus(email) !== "offline";
  };

  const getStatusBadgeDot = (status) => {
    if (status === "active") return "bg-[#00c875]";
    if (status === "away") return "bg-amber-400";
    return "bg-slate-400";
  };

  const getStatusTextLabel = (status) => {
    if (status === "active") return "Active now";
    if (status === "away") return "Away (AFK)";
    return "Offline";
  };

  const handleSendTypingSignal = (recipientEmail, isTyping) => {
    if (!channelRef.current || !recipientEmail) return;
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase().trim();
    channelRef.current.send({
      type: "broadcast",
      event: "user_typing",
      payload: {
        senderEmail: myEmail,
        receiverEmail: recipientEmail.toLowerCase().trim(),
        isTyping: Boolean(isTyping)
      }
    }).catch((err) => console.warn("Typing broadcast notice:", err));
  };

  const colleaguesProfiles = supabaseProfiles.filter((p) => {
    const pEmail = (p.email || "").trim().toLowerCase();
    return currentEmail ? pEmail !== currentEmail : true;
  });

  const sortedProfiles = [...colleaguesProfiles].sort((a, b) => {
    const aEmail = a.email?.toLowerCase() || "";
    const bEmail = b.email?.toLowerCase() || "";
    if (aEmail === "admin@hrhub.com") return -1;
    if (bEmail === "admin@hrhub.com") return 1;

    const aOnline = isUserOnline(aEmail);
    const bOnline = isUserOnline(bEmail);
    if (aOnline && !bOnline) return -1;
    if (!aOnline && bOnline) return 1;
    return aEmail.localeCompare(bEmail);
  });

  const activeOnlineCount = sortedProfiles.filter((p) => isUserOnline(p.email)).length;

  const getThreadLastMessage = (targetEmail) => {
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase();
    const threadKey = getChatThreadKey(myEmail, targetEmail);
    const msgs = directMessagesMap[threadKey] || [];
    return msgs.length > 0 ? msgs[msgs.length - 1] : null;
  };

  const isThreadUnread = (targetEmail) => {
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase();
    const threadKey = getChatThreadKey(myEmail, targetEmail);
    const msgs = directMessagesMap[threadKey] || [];
    if (msgs.length === 0) return false;
    const lastMsg = msgs[msgs.length - 1];
    if (lastMsg.senderEmail === myEmail || !lastMsg.isIncoming) return false;
    const lastRead = readReceipts[threadKey] || 0;
    return (lastMsg.timestamp || 0) > lastRead;
  };

  const totalUnreadChatCount = sortedProfiles.filter((prof) => isThreadUnread(prof.email)).length;

  const handleMarkAllChatsRead = () => {
    const myEmail = (currentUser?.email || profileEmail || "admin@hrhub.com").toLowerCase();
    const receipts = { ...readReceipts };
    sortedProfiles.forEach((prof) => {
      const key = getChatThreadKey(myEmail, prof.email);
      receipts[key] = Date.now();
    });
    try {
      localStorage.setItem("hrhub_chat_read_receipts_v1", JSON.stringify(receipts));
    } catch { }
    setReadReceipts(receipts);
  };

  const dropdownProfiles = [...sortedProfiles]
    .filter((prof) => {
      if (!chatSearchQuery.trim()) return true;
      const q = chatSearchQuery.toLowerCase();
      const name = getProfileDisplayName(prof).toLowerCase();
      const email = (prof.email || "").toLowerCase();
      const last = getThreadLastMessage(prof.email);
      const lastText = (last?.text || "").toLowerCase();
      return name.includes(q) || email.includes(q) || lastText.includes(q);
    })
    .sort((a, b) => {
      const aUnread = isThreadUnread(a.email);
      const bUnread = isThreadUnread(b.email);
      if (aUnread && !bUnread) return -1;
      if (!aUnread && bUnread) return 1;

      const aLast = getThreadLastMessage(a.email);
      const bLast = getThreadLastMessage(b.email);
      const aTime = aLast?.timestamp || 0;
      const bTime = bLast?.timestamp || 0;
      if (aTime !== bTime) return bTime - aTime;

      const aOnline = isUserOnline(a.email);
      const bOnline = isUserOnline(b.email);
      if (aOnline && !bOnline) return -1;
      if (!aOnline && bOnline) return 1;

      return (a.email || "").localeCompare(b.email || "");
    });

  const renderColleaguesDirectoryWidget = () => (
    <div className="bg-[#f2f5f7] border border-slate-200/80 rounded-3xl p-4 shadow-xs space-y-3 font-sans">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
        <div>
          <h3 className="font-bold text-slate-900 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Registered Team Members ({sortedProfiles.length})
          </h3>
          <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
            <Users size={10} /> {activeOnlineCount} Online Now
          </p>
        </div>
        <button
          type="button"
          onClick={fetchProfiles}
          title="Refresh Team Directory"
          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
        >
          <RefreshCw size={13} className={loadingProfiles ? "animate-spin text-emerald-600" : ""} />
        </button>
      </div>

      <div className="space-y-1.5">
        {sortedProfiles.length > 0 ? (
          sortedProfiles.map((prof) => {
            const pEmail = prof.email?.toLowerCase() || "";
            const presenceStatus = getUserPresenceStatus(pEmail);
            const isOnline = presenceStatus !== "offline";
            const isTyping = Boolean(typingUsersMap[pEmail]);
            const initials = getProfileInitials(prof);
            const displayName = getProfileDisplayName(prof);
            const shortCompany = formatShortCompany(prof.company);
            const isChatActive = activeDirectChatUser?.email?.toLowerCase() === pEmail;

            return (
              <div
                key={prof.id || prof.email}
                onClick={() => handleOpenDirectChat(prof)}
                className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition cursor-pointer group ${isChatActive
                    ? "bg-white shadow-sm border border-slate-200/90 ring-2 ring-emerald-500/20"
                    : "hover:bg-white/90 border border-transparent hover:border-slate-200/60"
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#101e2e] text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wider shadow-2xs">
                      {initials}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white ${getStatusBadgeDot(presenceStatus)}`}
                      title={`${displayName} is ${getStatusTextLabel(presenceStatus)}`}
                    />
                  </div>

                  <div className="min-w-0 text-left">
                    <p className="text-[13px] font-bold text-slate-900 truncate leading-tight group-hover:text-emerald-700 transition-colors">
                      {displayName}
                    </p>
                    {isTyping ? (
                      <p className="text-[11px] text-emerald-600 font-bold truncate mt-0.5 animate-pulse flex items-center gap-1">
                        <span>typing...</span>
                        <span className="flex gap-0.5">
                          <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce"></span>
                          <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce"></span>
                        </span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">
                        {shortCompany}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenDirectChat(prof);
                  }}
                  className="text-slate-400 hover:text-emerald-600 p-1.5 rounded-xl hover:bg-slate-100/80 transition cursor-pointer shrink-0"
                  title={`Chat with ${displayName}`}
                >
                  <MessageSquare size={16} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="p-4 text-center text-xs text-slate-400 bg-white/60 rounded-2xl border border-slate-200/60">
            No other team members registered yet.
          </div>
        )}
      </div>

      {communicationTab !== "directory" ? (
        <button
          type="button"
          onClick={() => handleSelectCommunicationTab("directory")}
          className="w-full mt-2 py-2 px-3 text-center text-xs font-bold text-emerald-800 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <Users size={14} className="text-emerald-600" />
          <span>Open Full Employee Directory &rarr;</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => handleSelectCommunicationTab("bulletin")}
          className="w-full mt-2 py-2 px-3 text-center text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <Megaphone size={14} className="text-emerald-600" />
          <span>&larr; Back to Company Bulletin</span>
        </button>
      )}
    </div>
  );

  const frequentTabs = useMemo(() => {
    const counts = frequentStats?.counts || {};
    const allTabs = Object.values(WORKSPACE_TAB_DEFS).filter((tab) => {
      if (tab.id === "home") return false;
      return canAccessTab(tab.id);
    });

    const openedTabs = allTabs
      .filter((tab) => (counts[tab.id] || 0) > 0)
      .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));

    if (openedTabs.length < 4) {
      const existingIds = new Set(openedTabs.map((t) => t.id));
      for (const defId of DEFAULT_POPULAR_TAB_IDS) {
        if (!canAccessTab(defId)) continue;
        if (!existingIds.has(defId) && WORKSPACE_TAB_DEFS[defId]) {
          openedTabs.push(WORKSPACE_TAB_DEFS[defId]);
          existingIds.add(defId);
          if (openedTabs.length >= 6) break;
        }
      }
      if (openedTabs.length < 6) {
        for (const tab of allTabs) {
          if (!existingIds.has(tab.id)) {
            openedTabs.push(tab);
            existingIds.add(tab.id);
            if (openedTabs.length >= 6) break;
          }
        }
      }
    }

    return openedTabs.slice(0, 6);
  }, [frequentStats, canAccessTab]);

  const displayedWorkspaceTabs = frequentTabs;

  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const globalSearchRef = useRef(null);

  useEffect(() => {
    const handleClickOutsideSearch = (e) => {
      if (globalSearchRef.current && !globalSearchRef.current.contains(e.target)) {
        setIsGlobalSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutsideSearch);
    return () => document.removeEventListener("mousedown", handleClickOutsideSearch);
  }, []);

  const globalSearchResults = useMemo(() => {
    const q = globalSearchQuery.toLowerCase().trim();
    if (!q) return [];

    const results = [];
    const seenKeys = new Set();
    const pushUnique = (item) => {
      if (seenKeys.has(item.key)) return;
      seenKeys.add(item.key);
      results.push(item);
    };

    if (!isCommunicationView) {
      // 1. Workspace Tabs
      Object.values(WORKSPACE_TAB_DEFS).forEach((tab) => {
        if (!canAccessTab(tab.id)) return;
        const hay = `${tab.label} ${tab.id}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `ws-tab:${tab.id}`,
            kind: "Tab",
            title: tab.label,
            subtitle: "Workspace Module",
            badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
            onSelect: () => handleOpenWorkspaceTab(tab.id)
          });
        }
      });

      // 2. Settings & Administrative Tools
      const settingsItems = [
        {
          id: "profile_settings",
          title: "My Profile & Account Settings",
          subtitle: "Update name, photo, cover, password, and account preferences",
          keywords: "settings profile account password photo avatar theme",
          allowed: true,
          onSelect: () => setProfileModalOpen(true)
        },
        {
          id: "ai_buddy_settings",
          title: "HR AI Buddy Assistant",
          subtitle: "Intelligent HR & operations co-pilot",
          keywords: "ai assistant buddy chat help settings",
          allowed: canUseAiBuddy,
          onSelect: () => setAiDrawerOpen(true)
        },
        {
          id: "permission_matrix_setting",
          title: "Role & Capabilities Access Control Matrix",
          subtitle: "Tools & Security • Configure role permissions and overrides",
          keywords: "settings rbac role permissions access matrix security tools",
          allowed: isHRMD || canAccessTab("permission_matrix"),
          onSelect: () => handleOpenWorkspaceTab("permission_matrix")
        },
        {
          id: "system_maintenance_setting",
          title: "Tab Maintenance Controller",
          subtitle: "Tools & Security • Lock or restore system tabs",
          keywords: "settings maintenance lockout outage tools",
          allowed: isHRMD || canAccessTab("system_maintenance"),
          onSelect: () => handleOpenWorkspaceTab("system_maintenance")
        },
        {
          id: "api_health_setting",
          title: "System Health & API Configuration",
          subtitle: "Tools & Security • API endpoints & stream diagnostics",
          keywords: "settings api health config endpoints tools",
          allowed: isHRMD || canAccessTab("api_health"),
          onSelect: () => handleOpenWorkspaceTab("api_health")
        }
      ];

      settingsItems.forEach((s) => {
        if (!s.allowed) return;
        const hay = `${s.title} ${s.subtitle} ${s.keywords}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `ws-setting:${s.id}`,
            kind: "Setting",
            title: s.title,
            subtitle: s.subtitle,
            badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
            onSelect: s.onSelect
          });
        }
      });

      // 3. Workspace Features (HRHUB_MODULE_CATALOG + IN_TAB_FEATURES_CONFIG)
      HRHUB_MODULE_CATALOG.forEach((mod) => {
        if (mod.routeType !== "workspace") return;
        if (!canAccessTab(mod.targetId)) return;
        const hay = `${mod.label} ${mod.category} ${mod.description} ${(mod.keywords || []).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `ws-feat-cat:${mod.targetId}`,
            kind: "Feature",
            title: mod.label,
            subtitle: mod.description,
            badgeCls: "bg-sky-50 text-sky-700 border-sky-200",
            onSelect: () => handleOpenWorkspaceTab(mod.targetId)
          });
        }
      });

      IN_TAB_FEATURES_CONFIG.forEach((feat) => {
        if (feat.parentTab === "communication") return;
        if (!canAccessTab(feat.parentTab)) return;
        const hay = `${feat.label} ${feat.belongsToLabel} ${feat.description}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `ws-feat:${feat.id}`,
            kind: "Feature",
            title: feat.label,
            subtitle: feat.belongsToLabel || "Workspace Feature",
            badgeCls: "bg-indigo-50 text-indigo-700 border-indigo-200",
            onSelect: () => handleOpenWorkspaceTab(feat.parentTab)
          });
        }
      });
    } else {
      // Communication Mode: Employees, Memos, Tabs & Features
      // 1. Employees
      (supabaseProfiles || []).forEach((prof) => {
        const pEmail = (prof.email || "").toLowerCase().trim();
        if (pEmail === "admin@hrhub.com") return;
        const name = getProfileDisplayName(prof);
        const empId = String(prof.employee_id || prof.employeeId || prof.metadata?.employee_id || "").trim();
        const hay = `${name} ${pEmail} ${prof.role || ""} ${prof.company || ""} ${prof.branch || ""} ${empId}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `comm-emp:${pEmail || prof.id}`,
            kind: "Employee",
            title: name,
            subtitle: `${prof.role || "Team Member"} • ${prof.company || "SGC"}${empId ? ` • ID: ${empId}` : ""}`,
            badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
            profile: prof,
            onSelect: () => {
              if (canViewDirectory) {
                handleSelectCommunicationTab("directory");
              } else {
                handleOpenDirectChat(prof);
              }
            }
          });
        }
      });

      // 2. Memos / Bulletin Posts
      (posts || []).forEach((post) => {
        const title = post.title || post.subject || "";
        const content = post.content || post.body || "";
        const author = post.author || post.authorName || "";
        const category = post.category || "Memo";
        const hay = `${title} ${content} ${author} ${category}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `comm-memo:${post.id}`,
            kind: "Memo",
            title: title || content.slice(0, 60) || "Company Announcement",
            subtitle: `${category}${author ? ` • By ${author}` : ""}`,
            badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
            onSelect: () => handleSelectCommunicationTab("bulletin")
          });
        }
      });

      // 3. Communication Tabs & Features
      const commTabs = [
        { id: "bulletin", label: "Company Bulletin & Official Memos", allowed: canViewBulletin, keywords: "bulletin memo announcement feed news" },
        { id: "directory", label: "Employee Directory", allowed: canViewDirectory, keywords: "directory employees staff profiles 201" },
        { id: "attendance", label: "My Attendance & DTR", allowed: canViewAttendance, keywords: "attendance dtr clock in timecard" },
        { id: "policies", label: "Company Policies & Handbooks", allowed: canViewPolicies, keywords: "policies handbook rules dole" },
        { id: "hr_helpdesk", label: "HR Employee Helpdesk", allowed: canViewHrHelpdesk, keywords: "hr helpdesk inquiry certificate leave" },
        { id: "it_helpdesk", label: "IT Support & Terminal Desk", allowed: canViewItHelpdesk, keywords: "it support terminal pos ticket" },
        { id: "finance_desk", label: "Finance Desk & Reimbursements", allowed: canViewFinanceDesk, keywords: "finance desk payout reimbursement" },
        { id: "knowledge_center", label: "Corporate Knowledge Center", allowed: canViewKnowledgeCenter, keywords: "knowledge faq manual onboarding" },
        { id: "suggestion_box", label: "Anonymous Suggestion Box", allowed: canViewSuggestionBox, keywords: "suggestion feedback box" },
        { id: "leaderboards", label: "Company Performance Leaderboards", allowed: canViewLeaderboards, keywords: "leaderboard ranking awards" },
        { id: "polls_surveys", label: "Employee Feedback & Pulse Polls", allowed: canViewPollsSurveys, keywords: "polls surveys vote" }
      ];

      commTabs.forEach((ct) => {
        if (!ct.allowed) return;
        const hay = `${ct.label} ${ct.id} ${ct.keywords}`.toLowerCase();
        if (hay.includes(q)) {
          pushUnique({
            key: `comm-tab:${ct.id}`,
            kind: "Tab",
            title: ct.label,
            subtitle: "Communication Portal",
            badgeCls: "bg-sky-50 text-sky-700 border-sky-200",
            onSelect: () => handleSelectCommunicationTab(ct.id)
          });
        }
      });

      IN_TAB_FEATURES_CONFIG.forEach((feat) => {
        if (feat.parentTab !== "communication") return;
        if (!isUserFeatureAllowed(currentUserObj, feat.id, matrixData)) return;
        const hay = `${feat.label} ${feat.description}`.toLowerCase();
        if (hay.includes(q)) {
          const targetCommTab = feat.id.includes("directory")
            ? "directory"
            : feat.id.includes("attendance")
              ? "attendance"
              : feat.id.includes("policies")
                ? "policies"
                : feat.id.includes("hr_helpdesk")
                  ? "hr_helpdesk"
                  : feat.id.includes("it_helpdesk")
                    ? "it_helpdesk"
                    : feat.id.includes("finance")
                      ? "finance_desk"
                      : feat.id.includes("knowledge")
                        ? "knowledge_center"
                        : feat.id.includes("suggestion")
                          ? "suggestion_box"
                          : feat.id.includes("leaderboard")
                            ? "leaderboards"
                            : feat.id.includes("polls")
                              ? "polls_surveys"
                              : "bulletin";
          pushUnique({
            key: `comm-feat:${feat.id}`,
            kind: "Feature",
            title: feat.label,
            subtitle: "Communication Feature",
            badgeCls: "bg-indigo-50 text-indigo-700 border-indigo-200",
            onSelect: () => handleSelectCommunicationTab(targetCommTab)
          });
        }
      });

      if ("profile settings account password photo".includes(q)) {
        pushUnique({
          key: "comm-setting:profile",
          kind: "Setting",
          title: "My Profile & Account Settings",
          subtitle: "Update profile picture, cover, and account settings",
          badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
          onSelect: () => setProfileModalOpen(true)
        });
      }
    }

    return results.slice(0, 12);
  }, [
    globalSearchQuery,
    isCommunicationView,
    canAccessTab,
    canUseAiBuddy,
    isHRMD,
    supabaseProfiles,
    posts,
    canViewDirectory,
    canViewBulletin,
    canViewAttendance,
    canViewPolicies,
    canViewHrHelpdesk,
    canViewItHelpdesk,
    canViewFinanceDesk,
    canViewKnowledgeCenter,
    canViewSuggestionBox,
    canViewLeaderboards,
    canViewPollsSurveys,
    currentUserObj,
    matrixData
  ]);

  return (
    <div className={`min-h-screen ${pageTheme} text-slate-800 font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-300`}>
      <header className="bg-[#0d1b2a] text-white sticky top-0 z-40 shadow-md border-b border-slate-800 px-3 sm:px-4 py-2">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-[720px] min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl md:hidden transition cursor-pointer shrink-0"
              title="Toggle Navigation Menu"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-lg shadow-xs">H</div>
              <span className="text-xl font-extrabold text-white tracking-tight hidden sm:inline">HR<span className="text-emerald-400">Hub</span></span>
            </div>

            <div ref={globalSearchRef} className="relative w-full min-w-[100px]">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => {
                  setGlobalSearchQuery(e.target.value);
                  setIsGlobalSearchOpen(true);
                }}
                onFocus={() => setIsGlobalSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsGlobalSearchOpen(false);
                  } else if (e.key === "Enter" && globalSearchResults.length > 0) {
                    e.preventDefault();
                    globalSearchResults[0].onSelect();
                    setIsGlobalSearchOpen(false);
                    setGlobalSearchQuery("");
                  }
                }}
                placeholder={
                  isCommunicationView
                    ? "Search employees, memos, tabs, or features..."
                    : "Search workspace tabs, settings, or features..."
                }
                className="w-full pl-9 pr-8 py-1.5 sm:py-2 bg-[#1f2d3d] border border-slate-700 rounded-full text-[11px] text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition"
              />
              {globalSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setGlobalSearchQuery("");
                    setIsGlobalSearchOpen(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded-full cursor-pointer"
                  title="Clear search"
                >
                  <X size={13} />
                </button>
              )}

              {isGlobalSearchOpen && globalSearchQuery.trim() && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50 text-slate-900 max-h-96 overflow-y-auto">
                  {globalSearchResults.length > 0 ? (
                    <div className="divide-y divide-slate-100 py-1">
                      {globalSearchResults.map((res) => (
                        <div
                          key={res.key}
                          className="px-3.5 py-2.5 hover:bg-emerald-50/70 transition flex items-center justify-between gap-2.5 cursor-pointer"
                          onClick={() => {
                            res.onSelect();
                            setIsGlobalSearchOpen(false);
                            setGlobalSearchQuery("");
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-black uppercase border shrink-0 ${res.badgeCls}`}>
                                {res.kind}
                              </span>
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {res.title}
                              </p>
                            </div>
                            {res.subtitle && (
                              <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                                {res.subtitle}
                              </p>
                            )}
                          </div>

                          {res.profile && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenDirectChat(res.profile);
                                setIsGlobalSearchOpen(false);
                                setGlobalSearchQuery("");
                              }}
                              className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0 cursor-pointer"
                              title="Message Employee"
                            >
                              Chat
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-5 text-center text-xs text-slate-400">
                      No matching {isCommunicationView ? "employees, memos, tabs, or features" : "tabs, settings, or features"} found for &quot;{globalSearchQuery}&quot;.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <button
                onClick={() => {
                  setMessagesOpen(!messagesOpen);
                  setNotificationsOpen(false);
                  setViewSwitcherOpen(false);
                }}
                className="p-2 bg-[#1b2b3d] hover:bg-slate-700 text-slate-300 hover:text-emerald-400 rounded-full transition relative cursor-pointer"
                title="Chats & Direct Messages"
              >
                <MessageSquare size={17} />
                {totalUnreadChatCount > 0 ? (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 min-w-[17px] h-[17px] bg-rose-500 text-white font-black text-[9.5px] rounded-full flex items-center justify-center ring-2 ring-[#0d1b2a] shadow-sm animate-pulse">
                    {totalUnreadChatCount}
                  </span>
                ) : (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[#0d1b2a]"></span>
                )}
              </button>

              {messagesOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-92 max-w-[360px] bg-white border border-slate-200/90 rounded-3xl shadow-2xl p-4 text-slate-900 z-50 animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col max-h-[500px]">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-slate-900 text-sm tracking-tight">Chats</h4>
                      {totalUnreadChatCount > 0 ? (
                        <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full">
                          {totalUnreadChatCount} unread
                        </span>
                      ) : (
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                          All caught up
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {totalUnreadChatCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllChatsRead}
                          className="text-[10.5px] text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer transition flex items-center gap-1 hover:underline"
                        >
                          <CheckCheck size={13} />
                          <span>Mark all read</span>
                        </button>
                      )}
                      <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                        {activeOnlineCount} Online
                      </span>
                    </div>
                  </div>

                  <div className="relative my-2.5">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      placeholder="Search messages or team members..."
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-100/80 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                    />
                  </div>

                  <div className="space-y-1 overflow-y-auto custom-scrollbar flex-1 pr-0.5">
                    {dropdownProfiles.length > 0 ? (
                      dropdownProfiles.map((prof) => {
                        const pEmail = prof.email?.toLowerCase() || "";
                        const presenceStatus = getUserPresenceStatus(pEmail);
                        const isOnline = presenceStatus !== "offline";
                        const isTyping = Boolean(typingUsersMap[pEmail]);
                        const displayName = getProfileDisplayName(prof);
                        const initials = getProfileInitials(prof);
                        const shortCompany = formatShortCompany(prof.company);
                        const lastMsg = getThreadLastMessage(prof.email);
                        const isUnread = isThreadUnread(prof.email);

                        const isSentByMe = lastMsg && (lastMsg.senderEmail === (currentUser?.email || profileEmail || "").toLowerCase() || !lastMsg.isIncoming);

                        let previewSnippet = "Click to start conversation...";
                        if (isTyping) {
                          previewSnippet = "typing...";
                        } else if (lastMsg) {
                          if (lastMsg.text) {
                            previewSnippet = isSentByMe ? `You: ${lastMsg.text}` : lastMsg.text;
                          } else if (lastMsg.image) {
                            previewSnippet = isSentByMe ? "You sent a photo 📷" : "Sent a photo 📷";
                          }
                        }

                        const timeSnippet = lastMsg ? formatMessengerTime(lastMsg.timestamp) : "";

                        return (
                          <div
                            key={prof.id || prof.email}
                            onClick={() => handleOpenDirectChat(prof)}
                            className={`flex items-center gap-3 p-2.5 rounded-2xl cursor-pointer transition group ${isUnread
                                ? "bg-emerald-50/70 hover:bg-emerald-100/60 border border-emerald-200/60 shadow-2xs"
                                : "hover:bg-slate-100/80 border border-transparent"
                              }`}
                          >
                            <div className="relative shrink-0">
                              <div className="w-10 h-10 rounded-full bg-[#101e2e] text-emerald-400 font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                {initials}
                              </div>
                              <span
                                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white ${getStatusBadgeDot(presenceStatus)}`}
                                title={`${displayName} is ${getStatusTextLabel(presenceStatus)}`}
                              />
                            </div>

                            <div className="flex-1 min-w-0 text-left">
                              <div className="flex justify-between items-baseline gap-1">
                                <p className={`text-xs truncate ${isUnread ? "font-black text-slate-950" : "font-bold text-slate-800"}`}>
                                  {displayName}
                                </p>
                                {timeSnippet && (
                                  <span className={`text-[10px] shrink-0 ${isUnread ? "font-bold text-emerald-700" : "text-slate-400"}`}>
                                    {timeSnippet}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center justify-between gap-1.5 mt-0.5">
                                {isTyping ? (
                                  <p className="text-[11px] font-bold text-emerald-600 animate-pulse flex items-center gap-1 truncate">
                                    <span>typing...</span>
                                    <span className="flex gap-0.5">
                                      <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce"></span>
                                      <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                      <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce"></span>
                                    </span>
                                  </p>
                                ) : (
                                  <p
                                    className={`text-[11px] truncate max-w-[170px] sm:max-w-[210px] ${isUnread
                                        ? "font-bold text-slate-900"
                                        : lastMsg
                                          ? "text-slate-600 font-normal"
                                          : "text-slate-400 font-normal italic"
                                      }`}
                                  >
                                    {previewSnippet}
                                  </p>
                                )}
                                {isUnread && (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#00c875] ring-2 ring-emerald-200 shrink-0 animate-pulse" title="Unread message" />
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No conversations match your search.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setMessagesOpen(false);
                  setViewSwitcherOpen(false);
                }}
                className="p-2 bg-[#1b2b3d] hover:bg-slate-700 text-slate-300 hover:text-emerald-400 rounded-full transition relative cursor-pointer"
                title="Notifications"
              >
                <Bell size={17} />
                {systemNotifs.filter((n) => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center ring-2 ring-[#0d1b2a] animate-pulse">
                    {systemNotifs.filter((n) => !n.read).length}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-88 max-w-[360px] bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 text-slate-900 z-50 animate-fade-in">
                  <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm">Notifications</h4>
                      {systemNotifs.filter((n) => !n.read).length > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700">
                          {systemNotifs.filter((n) => !n.read).length} new
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => markNotificationsAsRead()}
                      className="text-[10px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[320px] overflow-y-auto custom-scrollbar pr-0.5">
                    {systemNotifs.length > 0 ? (
                      systemNotifs.map((notif) => {
                        const isMaint = notif.type === "maintenance_completed";
                        return (
                          <div
                            key={notif.id}
                            onClick={() => {
                              if (notif.tabId) {
                                const modMeta = getModuleMeta(notif.tabId);
                                if (modMeta?.category === "communication") {
                                  setActiveView("communication");
                                  handleSelectCommunicationTab(notif.tabId);
                                } else {
                                  setActiveView("workspace");
                                  handleOpenWorkspaceTab(notif.tabId);
                                }
                                setNotificationsOpen(false);
                              }
                            }}
                            className={`p-2.5 rounded-xl text-xs space-y-1 transition border ${!notif.read
                                ? "bg-emerald-50/70 border-emerald-200/80 shadow-2xs"
                                : "bg-slate-50/60 border-slate-100 hover:bg-slate-100"
                              } ${notif.tabId ? "cursor-pointer" : ""}`}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <p className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                                {isMaint ? (
                                  <span className="text-emerald-600">✅</span>
                                ) : (
                                  <span className="text-sky-600">📌</span>
                                )}
                                <span className="line-clamp-1">{notif.title}</span>
                              </p>
                              {!notif.read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1"></span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                              {notif.message}
                            </p>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[10px] text-slate-400">
                                {formatTimeAgo(notif.timestamp)}
                              </span>
                              {notif.tabId && (
                                <span className="text-[10px] font-bold text-emerald-700 hover:underline">
                                  Open Tab &rarr;
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-4">No notifications yet.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 pl-1 sm:pl-2 border-l border-slate-800">
              <WorkspaceSwitcher
                isOpen={viewSwitcherOpen}
                onToggle={() => {
                  setViewSwitcherOpen(!viewSwitcherOpen);
                  setMessagesOpen(false);
                  setNotificationsOpen(false);
                }}
                onClose={() => setViewSwitcherOpen(false)}
                activeView={activeView}
                workspaceTab={workspaceTab}
                isCommunicationAllowed={isCommWorkspaceAllowed}
                onSelectWorkspace={({ view, tab }) => {
                  if (view === "communication" && !isCommWorkspaceAllowed) return;
                  setActiveView(view);
                  if (view === "sop") {
                    handleOpenWorkspaceTab(tab || (canAccessTab("sops") ? "sops" : "home"));
                    setIsSidebarCollapsed(true);
                  } else if (view === "communication") {
                    if (tab) handleSelectCommunicationTab(tab);
                  }
                  setViewSwitcherOpen(false);
                }}
                activeTheme={activeTheme}
                setActiveTheme={setActiveTheme}
                themeOptions={THEME_OPTIONS}
                onOpenProfile={() => { setAccountModal("profile"); setViewSwitcherOpen(false); setProfileSaved(false); }}
                onOpenPassword={() => { setAccountModal("password"); setViewSwitcherOpen(false); setPasswordSaved(false); }}
              />

              <button
                onClick={onLogout}
                title="Logout"
                className="p-2 text-slate-400 hover:text-rose-400 transition cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {accountModal && (
        <ProfileModal
          mode={accountModal}
          onClose={() => setAccountModal(null)}
          profileName={profileName}
          setProfileName={setProfileName}
          profileRole={profileRole}
          setProfileRole={setProfileRole}
          profileEmail={profileEmail}
          setProfileEmail={setProfileEmail}
          profileCompany={displayCompany}
          profilePhone={profilePhone}
          setProfilePhone={setProfilePhone}
          profileLocation={profileLocation}
          setProfileLocation={setProfileLocation}
          profileDepartment={profileDepartment}
          setProfileDepartment={setProfileDepartment}
          profileBio={profileBio}
          setProfileBio={setProfileBio}
          profileJoinedDate={profileJoinedDate}
          profilePhotoUrl={profilePhotoUrl}
          profileSaved={profileSaved}
          setProfileSaved={setProfileSaved}
          passwordSaved={passwordSaved}
          setPasswordSaved={setPasswordSaved}
          onSaveProfile={handleSaveUserProfile}
          onChangePassword={handleChangeUserPassword}
        />
      )}

      {isCommunicationView ? (
        !isCommWorkspaceAllowed ? (
          <div className="max-w-2xl mx-auto my-16 p-8 bg-white rounded-3xl border border-slate-200 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
              <Lock size={30} />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                Access Restricted
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-2">Enterprise Communication Portal Locked</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                Head Office has restricted access to the Communication Portal and Announcement Bulletins for your assigned role or user account under the active Role & Capabilities Access Matrix.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveView("sop");
                  setWorkspaceTab("home");
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 font-bold text-xs transition cursor-pointer shadow-sm"
              >
                <BriefcaseBusiness size={14} />
                <span>Switch to Operations Workspace &rarr;</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[1280px] mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <aside className="hidden md:block md:col-span-3 space-y-4 sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto custom-scrollbar pr-1">
              <div className="bg-[#f2f5f7] border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 font-bold flex items-center justify-center text-sm shrink-0 shadow-xs">
                    {userInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-900 text-sm truncate">{profileName}</h3>
                    <p className="text-[11px] text-slate-600 font-medium truncate">{displayRole}</p>
                    <p className="text-[10px] text-slate-400 truncate">{displayCompany}</p>
                  </div>
                </div>

                <nav className="space-y-3 text-[12.5px] font-medium text-slate-700">
                  {[
                    {
                      heading: "Portal & Directory",
                      items: [
                        { id: "bulletin", icon: Megaphone, label: "Company Bulletin", allowed: canViewBulletin },
                        { id: "directory", icon: Users, label: "Employee Directory", badge: supabaseProfiles.filter(p => !p.is_approved).length, allowed: canViewDirectory },
                        { id: "attendance", icon: Calendar, label: "Shift & Attendance", allowed: canViewAttendance },
                        { id: "policies", icon: ShieldCheck, label: "Policies & Handbooks", allowed: canViewPolicies }
                      ]
                    },
                    {
                      heading: "Service Desks",
                      items: [
                        { id: "hr_helpdesk", icon: Headphones, label: "HR Helpdesk", allowed: canViewHrHelpdesk },
                        { id: "it_helpdesk", icon: Laptop, label: "IT Helpdesk", allowed: canViewItHelpdesk },
                        { id: "finance_desk", icon: Wallet, label: "Finance Desk", allowed: canViewFinanceDesk }
                      ]
                    },
                    {
                      heading: "Engagement & Resources",
                      items: [
                        { id: "knowledge_center", icon: BookOpen, label: "Knowledge Center", allowed: canViewKnowledgeCenter },
                        { id: "suggestion_box", icon: Lightbulb, label: "Suggestion Box", allowed: canViewSuggestionBox },
                        { id: "leaderboards", icon: Trophy, label: "Leaderboards", allowed: canViewLeaderboards },
                        { id: "polls_surveys", icon: BarChart2, label: "Polls & Survey", allowed: canViewPollsSurveys }
                      ]
                    }
                  ]
                    .map((section) => ({
                      ...section,
                      items: section.items.filter((item) => item.allowed)
                    }))
                    .filter((section) => section.items.length > 0)
                    .map((section, sectionIdx) => (
                      <div
                        key={section.heading}
                        className={`space-y-0.5 ${sectionIdx > 0 ? "pt-3 border-t border-slate-200/80" : ""}`}
                      >
                        <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          {section.heading}
                        </p>
                        {section.items.map(({ id, icon: Icon, label, badge }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => handleSelectCommunicationTab(id)}
                            title={label}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg tracking-[-0.01em] transition cursor-pointer ${communicationTab === id
                                ? "bg-white text-emerald-700 font-semibold shadow-2xs border border-slate-200/90"
                                : "text-slate-600 hover:bg-white/70 hover:text-slate-900 border border-transparent"
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                size={15}
                                strokeWidth={communicationTab === id ? 2.1 : 1.85}
                                className={communicationTab === id ? "text-emerald-600 shrink-0" : "text-slate-500 shrink-0"}
                              />
                              <span className="truncate">{label}</span>
                            </div>
                            {badge > 0 ? (
                              <span className="text-[9.5px] font-semibold bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-full animate-pulse shrink-0">
                                {badge}
                              </span>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    ))}
                </nav>
              </div>

              <QuickInfoCard
                isHRMD={isHRMD}
                profileName={profileName}
                onNavigateTab={(targetTab) => {
                  const commTabs = [
                    "bulletin",
                    "directory",
                    "attendance",
                    "policies",
                    "hr_helpdesk",
                    "it_helpdesk",
                    "finance_desk",
                    "knowledge_center",
                    "suggestion_box",
                    "leaderboards",
                    "polls_surveys"
                  ];
                  if (commTabs.includes(targetTab)) {
                    handleSelectCommunicationTab(targetTab);
                  } else {
                    handleOpenWorkspaceTab(targetTab);
                  }
                }}
              />

              {communicationTab === "directory" && canViewDirectory && renderColleaguesDirectoryWidget()}
            </aside>

            <main className={`${communicationTab === "bulletin" && canViewDirectory ? "md:col-span-6" : "md:col-span-9"} space-y-6`}>
              <div className="md:hidden -mx-1 px-1 pb-1 overflow-x-auto custom-scrollbar flex items-center gap-1.5">
                {[
                  { id: "bulletin", icon: Megaphone, label: "Bulletin", allowed: canViewBulletin },
                  { id: "directory", icon: Users, label: "Directory", allowed: canViewDirectory },
                  { id: "attendance", icon: Calendar, label: "Attendance", allowed: canViewAttendance },
                  { id: "policies", icon: ShieldCheck, label: "Policies", allowed: canViewPolicies },
                  { id: "hr_helpdesk", icon: Headphones, label: "HR Helpdesk", allowed: canViewHrHelpdesk },
                  { id: "it_helpdesk", icon: Laptop, label: "IT Helpdesk", allowed: canViewItHelpdesk },
                  { id: "finance_desk", icon: Wallet, label: "Finance Desk", allowed: canViewFinanceDesk },
                  { id: "knowledge_center", icon: BookOpen, label: "Knowledge", allowed: canViewKnowledgeCenter },
                  { id: "suggestion_box", icon: Lightbulb, label: "Suggestions", allowed: canViewSuggestionBox },
                  { id: "leaderboards", icon: Trophy, label: "Leaderboards", allowed: canViewLeaderboards },
                  { id: "polls_surveys", icon: BarChart2, label: "Polls & Survey", allowed: canViewPollsSurveys }
                ]
                  .filter((item) => item.allowed)
                  .map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectCommunicationTab(id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold tracking-[-0.01em] border transition cursor-pointer ${communicationTab === id
                          ? "bg-slate-900 text-emerald-400 border-slate-900 shadow-2xs"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                    >
                      <Icon size={12} />
                      <span>{label}</span>
                    </button>
                  ))}
              </div>

              <div key={communicationTab} className="animate-tab-fade-in space-y-6">
                {isTabUnderMaintenance(communicationTab) && !isHRMD ? (
                  <TabMaintenanceLockoutView
                    tabId={communicationTab}
                    moduleTitle={getModuleMeta(communicationTab)?.title}
                    maintenanceInfo={getTabMaintenanceInfo(communicationTab)}
                    onNavigateHome={() => {
                      setActiveView("workspace");
                      setWorkspaceTab("home");
                    }}
                    onNavigateComm={() => handleSelectCommunicationTab("bulletin")}
                    isHRMD={isHRMD}
                  />
                ) : (
                  <>
                    {isTabUnderMaintenance(communicationTab) && isHRMD && (
                      <div className="w-full p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                          <span className="text-xs font-bold text-amber-900">
                            Administrator Maintenance Mode Active: This communication desk is currently locked for standard users.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            toggleTabMaintenance(communicationTab, false, {
                              reason: "Maintenance finalized and tested by HR Administrator.",
                              toggledBy: currentUserObj?.name || "HR Administrator"
                            });
                          }}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <CheckCircle2 size={12} />
                          <span>End Maintenance & Restore</span>
                        </button>
                      </div>
                    )}
                    {[
                      "hr_helpdesk",
                      "it_helpdesk",
                      "finance_desk",
                      "knowledge_center",
                      "suggestion_box",
                      "leaderboards",
                      "polls_surveys"
                    ].includes(communicationTab) ? (
                      (() => {
                        const commHubAccessMap = {
                          hr_helpdesk: { allowed: canViewHrHelpdesk, title: "HR Helpdesk" },
                          it_helpdesk: { allowed: canViewItHelpdesk, title: "IT Helpdesk" },
                          finance_desk: { allowed: canViewFinanceDesk, title: "Finance Desk" },
                          knowledge_center: { allowed: canViewKnowledgeCenter, title: "Knowledge Center" },
                          suggestion_box: { allowed: canViewSuggestionBox, title: "Suggestion Box" },
                          leaderboards: { allowed: canViewLeaderboards, title: "Leaderboards" },
                          polls_surveys: { allowed: canViewPollsSurveys, title: "Polls & Survey" }
                        };
                        const meta = commHubAccessMap[communicationTab];
                        return meta?.allowed ? (
                          <CommunicationHubPanels
                            activeTab={communicationTab}
                            currentUser={currentUserObj}
                            isHRMD={isHRMD}
                            profiles={supabaseProfiles}
                            canManageHelpdesk={canManageCommHelpdesk}
                            canManageEngagement={canManageCommEngagement}
                          />
                        ) : (
                          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center space-y-3">
                            <Lock size={28} className="mx-auto text-amber-500" />
                            <h3 className="text-base font-extrabold text-slate-900">{meta?.title || "Module"} Access Restricted</h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                              Access to {meta?.title || "this communication module"} has been disabled for your account under the Role Access Matrix. Contact Head Office HRMD to request access.
                            </p>
                          </div>
                        );
                      })()
                    ) : communicationTab === "directory" ? (
                      canViewDirectory ? (
                        <EmployeeDirectoryPanel
                          profiles={supabaseProfiles}
                          onlineEmails={new Set(Object.keys(presenceMap).filter(e => presenceMap[e]?.status !== "offline"))}
                          currentEmail={currentEmail}
                          currentUser={currentUserObj || currentUser}
                          currentUserCompany={displayCompany}
                          loading={loadingProfiles}
                          onRefresh={fetchProfiles}
                          onUpdateProfile={handleUpdateProfile}
                          onDeleteProfile={handleDeleteProfile}
                          onOpenPermissions={() => {
                            setActiveView("workspace");
                            setWorkspaceTab("permission_matrix");
                          }}
                          onNavigateToIr={(employee) => {
                            if (employee) {
                              try {
                                localStorage.setItem("hrhub_incident_target_employee", JSON.stringify(employee));
                              } catch (err) {
                                console.warn("Target emp storage notice:", err);
                              }
                            }
                            setActiveView("workspace");
                            handleOpenWorkspaceTab("incident_reports");
                            setTimeout(() => {
                              window.dispatchEvent(
                                new CustomEvent("hrhub_file_incident_report", {
                                  detail: { employee }
                                })
                              );
                            }, 80);
                          }}
                        />
                      ) : (
                        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center space-y-3">
                          <Lock size={28} className="mx-auto text-amber-500" />
                          <h3 className="text-base font-extrabold text-slate-900">Employee Directory Access Restricted</h3>
                          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                            Your current role does not have authorization to view the centralized personnel directory. Contact Head Office HRMD to update your workstation permissions.
                          </p>
                        </div>
                      )
                    ) : communicationTab === "attendance" ? (
                      canViewAttendance ? (
                        <ShiftAttendanceOverviewPanel
                          profiles={supabaseProfiles}
                          presenceMap={presenceMap}
                          currentProfile={{
                            name: profileName,
                            role: profileRole,
                            email: profileEmail,
                            company: profileCompany,
                            branch: currentUser?.branch || "Head Office (SGC)"
                          }}
                          currentUser={currentUser}
                          isHRMD={isHRMD}
                          onOpenChat={handleOpenDirectChat}
                          onOpenWorkspaceTab={handleOpenWorkspaceTab}
                        />
                      ) : (
                        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center space-y-3">
                          <Lock size={28} className="mx-auto text-amber-500" />
                          <h3 className="text-base font-extrabold text-slate-900">Shift & Attendance Access Restricted</h3>
                          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                            Viewing shift rosters and attendance timesheets has been disabled for your account under the Role Access Matrix.
                          </p>
                        </div>
                      )
                    ) : communicationTab === "policies" ? (
                      canViewPolicies ? (
                        <PoliciesHandbooksPanel />
                      ) : (
                        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center space-y-3">
                          <Lock size={28} className="mx-auto text-amber-500" />
                          <h3 className="text-base font-extrabold text-slate-900">Policies & Handbooks Access Restricted</h3>
                          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                            Access to corporate policies and compliance handbooks has been restricted by Head Office security policies.
                          </p>
                        </div>
                      )
                    ) : (
                      !canViewBulletin ? (
                        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center space-y-3">
                          <Lock size={28} className="mx-auto text-amber-500" />
                          <h3 className="text-base font-extrabold text-slate-900">Company Bulletin Access Restricted</h3>
                          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                            Viewing company announcements and memorandums feed has been disabled for your account under the Role Access Matrix.
                          </p>
                        </div>
                      ) : (
                        <CompanyBulletinFeed
                          currentUser={currentUser}
                          profileName={profileName}
                          profileRole={displayRole}
                          profileCompany={displayCompany}
                          userInitials={userInitials}
                          isHRMD={isHRMD}
                          canPost={canPostBulletin}
                        />
                      )
                    )}
                  </>
                )}
              </div>
            </main>

            {communicationTab === "bulletin" && canViewDirectory && (
              <aside className="hidden md:block md:col-span-3 space-y-4 sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto custom-scrollbar pr-1">
                {renderColleaguesDirectoryWidget()}
              </aside>
            )}
          </div>
        )
      ) : (
        <div className="flex items-start min-h-[calc(100vh-53px)]">
          <MondayStyleSidebar
            workspaceTab={workspaceTab}
            setWorkspaceTab={handleOpenWorkspaceTab}
            openTabs={openTabs}
            onOpenAiBuddy={() => setAiDrawerOpen(true)}
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
            isHRMD={isHRMD}
            isTabAllowed={canAccessTab}
          />
          <div className="flex-1 min-w-0 p-3 sm:p-4 transition-all duration-300 overflow-x-hidden antialiased">
            <div className="mb-3 rounded-2xl border border-slate-200/80 bg-white p-3 sm:p-3.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 shrink-0">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Operations & Executive Hub</p>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight leading-tight mt-0.5">Workspace</h2>
                </div>
                {canAccessTab("sops") && !openTabs.includes("sops") && (
                  <button
                    type="button"
                    onClick={() => handleOpenWorkspaceTab("sops")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800 transition cursor-pointer shadow-2xs"
                  >
                    <Layers size={12} className="text-emerald-600" />
                    <span>Task Board</span>
                    {taskBoardBadgeCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[9px] font-black">
                        {taskBoardBadgeCount}
                      </span>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-1.5 overflow-x-auto custom-scrollbar pb-0.5 max-w-full flex-1">
                {openTabs.length === 0 ? (
                  <span className="text-xs text-slate-400 italic font-medium hidden sm:inline">
                    No active tabs. Select a module from the sidebar.
                  </span>
                ) : (
                  openTabs.map((tabId) => {
                    const tabDef = WORKSPACE_TAB_DEFS[tabId];
                    if (!tabDef) return null;
                    const Icon = tabDef.icon;
                    const isActive = workspaceTab === tabId;

                    return (
                      <div
                        key={tabId}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleOpenWorkspaceTab(tabId)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") handleOpenWorkspaceTab(tabId);
                        }}
                        className={`group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all shadow-2xs cursor-pointer shrink-0 animate-in fade-in slide-in-from-right-4 duration-200 ${isActive
                            ? tabDef.activeClass
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                      >
                        <Icon
                          size={12}
                          className={isActive ? tabDef.activeIconClass : tabDef.inactiveIconClass}
                        />
                        <span>{tabDef.label}</span>
                        {isTabUnderMaintenance(tabId) && !isHRMD && (
                          <span className="rounded px-1 py-0.5 text-[8px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300">
                            Maint
                          </span>
                        )}
                        {tabId === "sops" && taskBoardBadgeCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[9px] font-black animate-pulse">
                            {taskBoardBadgeCount}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleCloseWorkspaceTab(e, tabId)}
                          className={`p-0.5 rounded transition cursor-pointer ${isActive
                              ? "hover:bg-white/20 text-white/80 hover:text-white"
                              : "hover:bg-slate-300 text-slate-400 hover:text-slate-700"
                            }`}
                          title={`Close ${tabDef.label}`}
                        >
                          <X size={11} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div key={workspaceTab || "home"} className="animate-tab-fade-in space-y-3">
              {(!workspaceTab || openTabs.length === 0 || workspaceTab === "home") && (
                <div className="rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-sm p-5 sm:p-7 text-center shadow-2xs animate-in fade-in">
                  <div className="mx-auto w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-2 shadow-2xs">
                    <BriefcaseBusiness size={20} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight mb-0.5">
                    Workspace Ready
                  </h3>
                  <p className="text-[11px] text-slate-500 max-w-md mx-auto mb-3 leading-relaxed">
                    Choose any functional module from the sidebar, or launch your frequently used modules below:
                  </p>

                  <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 shadow-2xs">
                      <Flame size={11} className="text-amber-500" />
                      <span>Frequently Used Modules</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      <Clock size={10} className="text-slate-400" />
                      <span>Resets in {frequentStats.daysRemaining} {frequentStats.daysRemaining === 1 ? "day" : "days"} (10-Day Cycle)</span>
                    </span>
                  </div>

                  {displayedWorkspaceTabs.length === 0 ? (
                    <div className="max-w-md mx-auto rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-center space-y-1">
                      <Lock size={20} className="mx-auto text-amber-600" />
                      <p className="text-xs font-bold text-slate-800">No Workspace Modules Authorized</p>
                      <p className="text-[11px] text-slate-600">
                        Your account currently has no enabled workspace modules in the Role & Capabilities Access Control Matrix.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5 max-w-3xl mx-auto text-left">
                      {displayedWorkspaceTabs.map((tab) => {
                        const Icon = tab.icon;
                        const useCount = frequentStats.counts?.[tab.id] || 0;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => handleOpenWorkspaceTab(tab.id)}
                            className="p-2.5 rounded-xl border border-slate-200/90 bg-white hover:border-emerald-400 hover:bg-emerald-50/20 hover:shadow-2xs transition text-left cursor-pointer group flex items-start gap-2.5 relative"
                          >
                            <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-200/80 group-hover:border-emerald-200 group-hover:bg-white text-slate-700 group-hover:text-emerald-700 transition shrink-0">
                              <Icon size={14} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-xs text-slate-800 group-hover:text-emerald-800 transition truncate flex items-center justify-between gap-1">
                                <span className="truncate">{tab.label}</span>
                                {useCount > 0 && (
                                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-200 shrink-0">
                                    {useCount}x
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {useCount > 0 ? "Frequently opened" : "Click to open tab"}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {workspaceTab && workspaceTab !== "home" && isTabUnderMaintenance(workspaceTab) && !isHRMD ? (
                <TabMaintenanceLockoutView
                  tabId={workspaceTab}
                  moduleTitle={getModuleMeta(workspaceTab)?.title}
                  maintenanceInfo={getTabMaintenanceInfo(workspaceTab)}
                  onNavigateHome={() => setWorkspaceTab("home")}
                  onNavigateComm={() => {
                    setActiveView("communication");
                    handleSelectCommunicationTab("bulletin");
                  }}
                  isHRMD={isHRMD}
                  onOpenController={() => handleOpenWorkspaceTab("system_maintenance")}
                />
              ) : workspaceTab && workspaceTab !== "home" && !canAccessTab(workspaceTab) ? (
                <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto my-12 shadow-sm">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                    <Lock size={24} />
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-lg">Module Access Restricted</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    This module has been disabled for your account under the Enterprise Role & Capabilities Access Control Matrix. Contact Head Office HRMD if you require access.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleCloseWorkspaceTab(null, workspaceTab)}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Close Tab
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {workspaceTab && workspaceTab !== "home" && isTabUnderMaintenance(workspaceTab) && isHRMD && (
                    <div className="w-full mb-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in">
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                        <span className="text-xs font-bold text-amber-900">
                          Administrator Maintenance Mode Active: This tab is currently locked for standard users.
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            toggleTabMaintenance(workspaceTab, false, {
                              reason: "Maintenance finalized and tested by HR Administrator.",
                              toggledBy: currentUserObj?.name || "HR Administrator"
                            });
                          }}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1"
                        >
                          <CheckCircle2 size={12} />
                          <span>End Maintenance & Restore</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenWorkspaceTab("system_maintenance")}
                          className="px-2.5 py-1 bg-white border border-amber-300 text-amber-800 hover:bg-amber-50 font-bold text-xs rounded-xl transition cursor-pointer"
                        >
                          Controller
                        </button>
                      </div>
                    </div>
                  )}
                  {workspaceTab === "meetings" && (
                    <div className="animate-in fade-in">
                      <HomeWorkspaceView
                        currentUser={currentUser}
                        profileName={profileName}
                        onOpenAiBuddy={() => setAiDrawerOpen(true)}
                        setWorkspaceTab={handleOpenWorkspaceTab}
                        profiles={supabaseProfiles}
                      />
                    </div>
                  )}

                  {workspaceTab === "incident_reports" && (
                    <IncidentReportPanel
                      currentUser={currentUser}
                      profiles={supabaseProfiles}
                      onClose={() => handleCloseWorkspaceTab(null, "incident_reports")}
                      onOpenAiBuddy={() => setAiDrawerOpen(true)}
                    />
                  )}

                  {workspaceTab === "memo" && (
                    <MemoGeneratorPanel
                      onClose={() => handleCloseWorkspaceTab(null, "memo")}
                      profiles={supabaseProfiles}
                      currentUser={currentUser}
                      initialDraft={aiGeneratedMemoDraft}
                      onOpenAiBuddy={() => setAiDrawerOpen(true)}
                      onSwitchToDocStudio={() => handleOpenWorkspaceTab("doc_studio")}
                      onNavigateToDirectory={() => {
                        setActiveView("communication");
                        handleSelectCommunicationTab("directory");
                      }}
                    />
                  )}

                  {workspaceTab === "doc_studio" && (
                    <DocumentStudioPanel
                      currentUser={currentUserObj || currentUser}
                      profiles={supabaseProfiles}
                      onClose={() => handleCloseWorkspaceTab(null, "doc_studio")}
                      onOpenAiBuddy={() => setAiDrawerOpen(true)}
                      onSwitchToMemo={() => handleOpenWorkspaceTab("memo")}
                    />
                  )}

                  {workspaceTab === "agents" && (
                    <AgentsPanel
                      onClose={() => handleCloseWorkspaceTab(null, "agents")}
                      currentUser={currentUserObj}
                    />
                  )}

                  {workspaceTab === "gross" && (
                    <GrossReportPanel currentUser={currentUserObj} />
                  )}

                  {(workspaceTab === "revenue_trends" || workspaceTab === "betting_ratio") && (
                    <div className="space-y-4">
                      <MultiAreaBettingRatioView
                        currentUser={currentUserObj}
                        onSelectAreaForLive={() => {
                          handleOpenWorkspaceTab("gross");
                        }}
                        onNavigateToTools={() => {
                          handleOpenWorkspaceTab("api_health");
                        }}
                      />
                    </div>
                  )}

                  {workspaceTab === "sops" && (
                    <TaskBoardPanel
                      currentUser={currentUserObj}
                      isHRMD={isHRMD}
                      profiles={supabaseProfiles}
                      canManageTasks={canManageTaskBoard}
                    />
                  )}

                  {workspaceTab === "weather" && (
                    <div className="space-y-4 animate-in fade-in">
                      <WeatherWidget />
                    </div>
                  )}

                  {workspaceTab === "geotagging" && (
                    <div className="animate-in fade-in">
                      <OperationsGeoTaggingPanel
                        onClose={() => handleCloseWorkspaceTab(null, "geotagging")}
                        currentUser={currentUserObj}
                      />
                    </div>
                  )}

                  {workspaceTab === "supervisors_attendance" && (
                    <SupervisorsAttendancePanel
                      onClose={() => handleCloseWorkspaceTab(null, "supervisors_attendance")}
                      currentUser={currentUserObj}
                    />
                  )}

                  {workspaceTab === "system_maintenance" && (
                    (isHRMD || canAccessTab("system_maintenance")) ? (
                      <SystemMaintenancePanel
                        currentUser={currentUserObj || currentUser}
                        onClose={() => handleCloseWorkspaceTab(null, "system_maintenance")}
                        onNavigateToTab={(targetTabId, category) => {
                          if (category === "communication") {
                            setActiveView("communication");
                            handleSelectCommunicationTab(targetTabId);
                          } else {
                            handleOpenWorkspaceTab(targetTabId);
                          }
                        }}
                      />
                    ) : (
                      <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto my-12 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                          <Lock size={24} />
                        </div>
                        <h3 className="font-extrabold text-slate-800 text-lg">HRMD Master Account Access Required</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          The System &amp; Tab Maintenance Controller is exclusively restricted to HR Administrators.
                        </p>
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => handleCloseWorkspaceTab(null, "system_maintenance")}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            Close Tab
                          </button>
                        </div>
                      </div>
                    )
                  )}

                  {workspaceTab === "permission_matrix" && (
                    (isHRMD || canAccessTab("permission_matrix")) ? (
                      <RolePermissionMatrixPanel
                        currentUser={currentUser}
                        onClose={() => handleCloseWorkspaceTab(null, "permission_matrix")}
                      />
                    ) : (
                      <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto my-12 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                          <Lock size={24} />
                        </div>
                        <h3 className="font-extrabold text-slate-800 text-lg">HRMD Master Account Access Required</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          The Enterprise Role Permission Matrix is exclusively restricted to Head Office HRMD Master Accounts.
                        </p>
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => handleCloseWorkspaceTab(null, "permission_matrix")}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            Close Tab
                          </button>
                        </div>
                      </div>
                    )
                  )}

                  {workspaceTab === "api_health" && (
                    (isHRMD || canAccessTab("api_health")) ? (
                      <ApiHealthConfigurationPanel />
                    ) : (
                      <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-3 max-w-lg mx-auto my-12 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                          <Lock size={24} />
                        </div>
                        <h3 className="font-extrabold text-slate-800 text-lg">HRMD Master Account Access Required</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          System Health and API Configuration is exclusively managed by Head Office HRMD.
                        </p>
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => handleCloseWorkspaceTab(null, "api_health")}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            Close Tab
                          </button>
                        </div>
                      </div>
                    )
                  )}

                  {workspaceTab === "dole_handbook" && (
                    <DoleLegalGuidelinesPanel
                      currentUser={currentUser}
                      profiles={supabaseProfiles}
                      onClose={() => handleCloseWorkspaceTab(null, "dole_handbook")}
                      onSwitchToDocStudio={() => handleOpenWorkspaceTab("doc_studio")}
                      onSwitchToMemo={() => handleOpenWorkspaceTab("memo")}
                      onSwitchToNte={() => handleOpenWorkspaceTab("incident_reports")}
                      onSwitchToApiConfig={() => handleOpenWorkspaceTab("api_health")}
                      onOpenAiBuddy={() => setAiDrawerOpen(true)}
                    />
                  )}

                  {workspaceTab === "hr_analytics" && (
                    <HrAnalyticsPanel
                      currentUser={currentUser}
                      profiles={supabaseProfiles}
                      onClose={() => handleCloseWorkspaceTab(null, "hr_analytics")}
                      onNavigate={handleOpenWorkspaceTab}
                      onOpenAiBuddy={() => setAiDrawerOpen(true)}
                    />
                  )}

                  {workspaceTab === "payroll_calc" && (
                    <ThirteenthMonthPayrollPanel
                      currentUser={currentUser}
                      onClose={() => handleCloseWorkspaceTab(null, "payroll_calc")}
                      onNavigate={handleOpenWorkspaceTab}
                    />
                  )}

                  {workspaceTab === "petty_cash" && (
                    <BranchExpensesVouchersPanel
                      currentUser={currentUser}
                      onClose={() => handleCloseWorkspaceTab(null, "petty_cash")}
                      onNavigate={handleOpenWorkspaceTab}
                    />
                  )}

                  {workspaceTab === "salary_compensation" && (
                    <SalaryCompensationPanel
                      currentUser={currentUser}
                      profiles={supabaseProfiles}
                      onClose={() => handleCloseWorkspaceTab(null, "salary_compensation")}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {canUseAiBuddy && isCommunicationView && (
        <AiAssistantGirlWidget
          isChatOpen={aiDrawerOpen}
          onOpenChat={() => setAiDrawerOpen(true)}
          currentUser={currentUserObj}
          isHRMD={isHRMD}
          hidden={
            !isCommunicationView ||
            isGeoTaggingMounted ||
            workspaceTab === "geotagging"
          }
        />
      )}

      {canUseAiBuddy && (
        <AiAssistantDrawer
          isOpen={aiDrawerOpen}
          onClose={() => setAiDrawerOpen(false)}
          currentUser={currentUserObj}
          isHRMD={isHRMD}
          matrixData={matrixData}
          isEmbedded={false}
          onInsertMemoIntoGenerator={(memoData) => {
            setActiveView("workspace");
            handleOpenWorkspaceTab("memo");
            setAiGeneratedMemoDraft(memoData);
            setAiDrawerOpen(false);
          }}
          onNavigateToModule={(route) => {
            if (!route) return;
            if (route.routeType === "comm") {
              setActiveView("communication");
              handleSelectCommunicationTab(route.targetId);
            } else {
              setActiveView("workspace");
              handleOpenWorkspaceTab(route.targetId);
            }
            setAiDrawerOpen(false);
          }}
        />
      )}

      {activeDirectChatUser && (
        <TeamChatMessengerModal
          activeUser={activeDirectChatUser}
          currentUser={currentUser}
          presenceStatus={getUserPresenceStatus(activeDirectChatUser.email)}
          isRecipientTyping={Boolean(typingUsersMap[activeDirectChatUser.email?.toLowerCase().trim()])}
          onTypingSignal={handleSendTypingSignal}
          messages={directMessagesMap[getChatKey(activeDirectChatUser.email)] || []}
          onClose={() => setActiveDirectChatUser(null)}
          onSendMessage={handleSendDirectMessage}
          onReactMessage={handleReactDirectMessage}
          onDeleteMessage={handleDeleteDirectMessage}
        />
      )}

      <MaintenanceStartedModal
        isOpen={Boolean(activeMaintenanceModalTab)}
        onClose={() => setActiveMaintenanceModalTab(null)}
        onNavigateHome={() => {
          setActiveView("workspace");
          setWorkspaceTab("home");
        }}
        moduleTitle={getModuleMeta(activeMaintenanceModalTab)?.title}
        maintenanceInfo={getTabMaintenanceInfo(activeMaintenanceModalTab)}
      />

      <MaintenanceCompletedModal
        isOpen={Boolean(activeRestoredModalTab)}
        onClose={() => setActiveRestoredModalTab(null)}
        tabId={activeRestoredModalTab}
        moduleTitle={getModuleMeta(activeRestoredModalTab)?.title}
        restoredInfo={getTabRestoredInfo(activeRestoredModalTab)}
      />
    </div>
  );
}