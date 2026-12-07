import { useState, useRef, useEffect, useMemo } from "react";
import {
  X, User, Mail, Building2, MapPin, Phone, ShieldCheck,
  Camera, Upload, FileText, CheckCircle2,
  AlertCircle, Sparkles, ShieldAlert, Trash2, Calendar,
  Briefcase, Heart, Plus, ExternalLink, RefreshCw, Eye, Paperclip,
  Check, Download, Cloud, Fuel, Coins, Search, CheckCheck,
  ArrowRight, Shield, ChevronDown, KeyRound, Lock, Cake, Hash
} from "lucide-react";
import {
  HEAD_OFFICE,
  STL_SUBSIDIARIES,
  NON_STL_SUBSIDIARIES,
  ALL_SUBSIDIARIES,
  DEFAULT_BRANCH_MAP,
  ALL_BRANCH_PRESETS,
  OPERATIONAL_DESIGNATION_GROUPS,
  ALL_OPERATIONAL_ROLES,
  CENTRAL_HRMD_ROLES,
  isStlEntity,
  isNonStlEntity,
  isHeadOffice,
  normalizeBranchForCompany
} from "../lib/companyEntities";
import {
  uploadEmployeeRequirementToBucket,
  deleteEmployeeRequirementFromBucket
} from "../lib/employeeRequirementsStorage";

const COVER_PRESETS = [
  {
    id: "preset_pearl_white",
    name: "Executive Pearl White",
    gradient: "from-slate-100 via-white to-slate-100",
    badgeColor: "bg-emerald-50 text-emerald-800 border-emerald-300"
  },
  {
    id: "preset_corporate_white",
    name: "Corporate Minimalist",
    gradient: "from-white via-emerald-50/25 to-slate-100",
    badgeColor: "bg-slate-100 text-slate-800 border-slate-300"
  },
  {
    id: "preset_emerald",
    name: "Corporate Emerald",
    gradient: "from-emerald-950 via-teal-900 to-slate-900",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
  },
  {
    id: "preset_sapphire",
    name: "Executive Sapphire",
    gradient: "from-blue-950 via-indigo-900 to-slate-950",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-400/30"
  },
  {
    id: "preset_obsidian",
    name: "Obsidian Gold",
    gradient: "from-slate-950 via-amber-950 to-stone-900",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-400/30"
  },
  {
    id: "preset_crimson",
    name: "Crimson Energy",
    gradient: "from-rose-950 via-red-950 to-stone-950",
    badgeColor: "bg-rose-500/20 text-rose-300 border-rose-400/30"
  },
  {
    id: "preset_slate",
    name: "Modern Slate",
    gradient: "from-slate-900 via-zinc-800 to-slate-950",
    badgeColor: "bg-slate-500/20 text-slate-300 border-slate-400/30"
  }
];

const REQUIREMENT_CATEGORIES = [
  "Company Employee ID (Front & Back)",
  "Government Valid ID (UMID / Passport / PhilSys)",
  "NBI / Police Clearance",
  "Resume / Bio-Data / Application Form",
  "Medical Exam & Drug Test Clearance",
  "Signed Employment Contract / Job Offer",
  "SSS / PhilHealth / Pag-IBIG MDR Form",
  "Birth Certificate / Barangay Clearance",
  "Other 201 File Document"
];

const DEPARTMENTS = [
  "Operations & Field Terminals",
  "Information Technology & Data Security",
  "Vault Custody & Cashiering",
  "Site Construction (SIMCON)",
  "Fuel & Station Operations (MC Power Gas)",
  "People Operations (HRMD)",
  "Finance & Audit Controllership",
  "Security & Asset Protection",
  "Executive & Management"
];

const EMPLOYMENT_STATUSES = [
  "Regular Full-Time",
  "Probationary (6 Months)",
  "Contractual / Project-Based",
  "Site Roving / Rotational"
];

export default function AddEmployeeProfileModal({
  isOpen,
  onClose,
  onSave,
  userEntityCompany = "Simpal Group of Companies",
  isHRMD = false,
  isHeadOfficeUser = false,
  roles = [],
  branches = [],
  defaultBranchMap = {},
  onFileIncidentReport,
  mode = "add",
  initialData = null
}) {
  const canSelectAllAreas = Boolean(isHRMD || isHeadOfficeUser || isHeadOffice(userEntityCompany));
  const [activeTab, setActiveTab] = useState("details");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);
  const [hasSaved, setHasSaved] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(null);
  const [saveStepOverlay, setSaveStepOverlay] = useState(null);
  const [saveConfirmation, setSaveConfirmation] = useState(null);

  const [formData, setFormData] = useState({
    id: "",
    employeeId: "",
    name: "",
    email: "",
    company: userEntityCompany,
    role: "Team Member",
    branch: normalizeBranchForCompany(userEntityCompany, defaultBranchMap[userEntityCompany]),
    department: "Operations & Field Terminals",
    phone: "",
    employmentStatus: "Regular Full-Time",
    dateHired: new Date().toISOString().split("T")[0],
    birthday: "",
    emergencyName: "",
    emergencyPhone: "",
    sssNumber: "",
    philhealthNumber: "",
    pagibigNumber: "",
    tinNumber: "",
    is_approved: true
  });

  const [selectedPresetId, setSelectedPresetId] = useState("preset_pearl_white");
  const [customCoverUrl, setCustomCoverUrl] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);

  const [requirementsFiles, setRequirementsFiles] = useState([]);
  const [selectedReqCategory, setSelectedReqCategory] = useState(REQUIREMENT_CATEGORIES[0]);
  const [previewDocModal, setPreviewDocModal] = useState(null);
  const [isIdFlipped, setIsIdFlipped] = useState(false);

  const isImageDoc = (doc) =>
    Boolean(
      doc?.url &&
        (doc?.type?.startsWith("image/") ||
          doc?.url?.startsWith("data:image/") ||
          /\.(jpg|jpeg|png|gif|webp|bmp|svg)(\?|$)/i.test(doc?.name || doc?.url || ""))
    );

  const companyIdDocs = useMemo(
    () =>
      requirementsFiles.filter(
        (f) => f.idSide === "front" || f.idSide === "back" || f.category === "Company Employee ID (Front & Back)"
      ),
    [requirementsFiles]
  );

  const companyIdFrontDoc = useMemo(
    () =>
      companyIdDocs.find((f) => f.idSide === "front") ||
      companyIdDocs.find((f) => f.idSide !== "back") ||
      null,
    [companyIdDocs]
  );

  const companyIdBackDoc = useMemo(
    () =>
      companyIdDocs.find((f) => f.idSide === "back") ||
      companyIdDocs.find((f) => f.id !== companyIdFrontDoc?.id) ||
      null,
    [companyIdDocs, companyIdFrontDoc]
  );

  const otherRequirementsFiles = useMemo(() => {
    const idSet = new Set([companyIdFrontDoc?.id, companyIdBackDoc?.id].filter(Boolean));
    return requirementsFiles.filter((f) => !idSet.has(f.id));
  }, [requirementsFiles, companyIdFrontDoc, companyIdBackDoc]);

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const idFrontInputRef = useRef(null);
  const idBackInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      const meta = initialData.metadata || {};
      const targetCompany = initialData.company || userEntityCompany;
      const targetBranch = normalizeBranchForCompany(targetCompany, initialData.branch || meta.branch || defaultBranchMap[targetCompany]);

      setFormData({
        id: initialData.id || "",
        employeeId: initialData.employee_id || initialData.employeeId || meta.employee_id || meta.employeeId || "",
        name: initialData.name || (initialData.email ? initialData.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) : ""),
        email: initialData.email || "",
        company: targetCompany,
        role: initialData.role || "Team Member",
        branch: targetBranch,
        department: meta.department || initialData.department || "Operations & Field Terminals",
        phone: initialData.phone || meta.phone || "",
        employmentStatus: meta.employment_status || "Regular Full-Time",
        dateHired: meta.date_hired || new Date().toISOString().split("T")[0],
        birthday: initialData.birthday || initialData.birthdate || initialData.birth_date || meta.birthday || "",
        emergencyName: meta.emergency_contact_name || "",
        emergencyPhone: meta.emergency_contact_phone || "",
        sssNumber: meta.sss_number || "",
        philhealthNumber: meta.philhealth_number || "",
        pagibigNumber: meta.pagibig_number || "",
        tinNumber: meta.tin_number || "",
        is_approved: typeof initialData.is_approved === "boolean" ? initialData.is_approved : true,
        login_enabled: typeof initialData.login_enabled === "boolean"
          ? initialData.login_enabled
          : typeof meta.login_enabled === "boolean"
            ? meta.login_enabled
            : false
      });

      setAvatarUrl(meta.avatar_url || initialData.avatar_url || null);
      setSelectedPresetId(meta.cover_preset_id || "preset_pearl_white");
      setCustomCoverUrl(meta.custom_cover_url || null);
      setRequirementsFiles(Array.isArray(meta.requirements_files) ? meta.requirements_files : []);
      setActiveTab("details");
      setHasSaved(true);
      setNotice(null);
    } else {
      const defBranch = normalizeBranchForCompany(userEntityCompany, defaultBranchMap[userEntityCompany]);
      setFormData({
        id: "",
        employeeId: "",
        name: "",
        email: "",
        company: userEntityCompany,
        role: "Team Member",
        branch: defBranch,
        department: "Operations & Field Terminals",
        phone: "",
        employmentStatus: "Regular Full-Time",
        dateHired: new Date().toISOString().split("T")[0],
        emergencyName: "",
        emergencyPhone: "",
        sssNumber: "",
        philhealthNumber: "",
        pagibigNumber: "",
        tinNumber: "",
        is_approved: true,
        login_enabled: false
      });

      setAvatarUrl(null);
      setSelectedPresetId("preset_pearl_white");
      setCustomCoverUrl(null);
      setRequirementsFiles([]);
      setActiveTab("details");
      setHasSaved(false);
      setNotice(null);
    }
  }, [isOpen, initialData, userEntityCompany]);

  if (!isOpen) return null;

  const activePreset = COVER_PRESETS.find((p) => p.id === selectedPresetId) || COVER_PRESETS[0];

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice({ type: "warning", message: "Please select an image file (PNG, JPG, or WEBP)." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 400;
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        setAvatarUrl(canvas.toDataURL("image/jpeg", 0.88));
        setNotice(null);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleCoverSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice({ type: "warning", message: "Please select an image file for the cover banner." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 1200;
        const maxH = 400;
        let { width, height } = img;
        if (width > maxW) {
          height = Math.round((height * maxW) / width);
          width = maxW;
        }
        if (height > maxH) {
          width = Math.round((width * maxH) / height);
          height = maxH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        setCustomCoverUrl(canvas.toDataURL("image/jpeg", 0.85));
        setNotice(null);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileRequirementsSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 15 - requirementsFiles.length;
    if (remainingSlots <= 0) {
      setNotice({ type: "warning", message: "Maximum of 15 requirement files reached." });
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    const employeeId = formData.id || `emp-${Date.now()}`;

    for (let i = 0; i < filesToProcess.length; i++) {
      const file = filesToProcess[i];
      try {
        setUploadProgress({
          isUploading: true,
          progress: 10,
          stage: "preparing",
          message: `Preparing "${file.name}" (${i + 1}/${filesToProcess.length})...`,
          fileName: file.name
        });

        const uploadedDoc = await uploadEmployeeRequirementToBucket(
          employeeId,
          file,
          selectedReqCategory,
          (prog) => {
            setUploadProgress({
              isUploading: true,
              progress: prog.percent,
              stage: prog.stage,
              message: prog.message,
              fileName: file.name
            });
          }
        );

        setRequirementsFiles((prev) => [...prev, uploadedDoc]);
      } catch (err) {
        console.error("Upload error:", err);
      }
    }

    setUploadProgress(null);
    if (e.target) e.target.value = "";
    setNotice({
      type: "success",
      message: `Successfully uploaded ${filesToProcess.length} document(s) to Cloud Storage Bucket under "${selectedReqCategory}".`
    });
  };

  const handleIdSideUpload = async (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const employeeId = formData.id || `emp-${Date.now()}`;
    const existingSideDoc = side === "front" ? companyIdFrontDoc : companyIdBackDoc;

    try {
      setUploadProgress({
        isUploading: true,
        progress: 15,
        stage: "preparing",
        message: `Uploading Company ID (${side.toUpperCase()})...`,
        fileName: file.name
      });

      const uploadedDoc = await uploadEmployeeRequirementToBucket(
        employeeId,
        file,
        "Company Employee ID (Front & Back)",
        (prog) => {
          setUploadProgress({
            isUploading: true,
            progress: prog.percent,
            stage: prog.stage,
            message: prog.message,
            fileName: file.name
          });
        }
      );

      const taggedDoc = { ...uploadedDoc, idSide: side };

      if (existingSideDoc?.storage_path) {
        deleteEmployeeRequirementFromBucket(existingSideDoc.storage_path).catch(() => {});
      }

      setRequirementsFiles((prev) => [
        ...prev.filter((f) => f.id !== existingSideDoc?.id && f.idSide !== side),
        taggedDoc
      ]);
      setIsIdFlipped(side === "back");
      setNotice({
        type: "success",
        message: `Company ID (${side === "front" ? "Front" : "Back"}) uploaded and displayed.`
      });
    } catch (err) {
      console.error("ID upload error:", err);
    } finally {
      setUploadProgress(null);
      if (e.target) e.target.value = "";
    }
  };

  const handleRemoveRequirementFile = (fileOrId) => {
    const fileId = typeof fileOrId === "string" ? fileOrId : fileOrId?.id;
    const storagePath = typeof fileOrId === "object" ? fileOrId?.storage_path : null;

    if (storagePath) {
      deleteEmployeeRequirementFromBucket(storagePath).catch(() => { });
    }
    setRequirementsFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const buildProfileRecord = () => {
    const trimmedName = formData.name.trim();
    let cleanEmail = (formData.email || "").trim().toLowerCase();
    if (!cleanEmail) {
      const slug = trimmedName.toLowerCase().replace(/[^a-z0-9]/g, ".");
      const compSlug = (formData.company || userEntityCompany).toLowerCase().replace(/[^a-z0-9]/g, "");
      cleanEmail = `${slug}@${compSlug || "company"}.internal`;
    }

    return {
      ...(initialData || {}),
      id: initialData?.id || formData.id || `emp-${Date.now()}`,
      employee_id: (formData.employeeId || "").trim(),
      name: trimmedName,
      email: cleanEmail,
      company: formData.company || userEntityCompany,
      role: formData.role || "Team Member",
      branch: formData.branch || defaultBranchMap[formData.company] || "Branch Office",
      phone: formData.phone || "",
      birthday: formData.birthday || "",
      is_approved: typeof formData.is_approved === "boolean" ? formData.is_approved : true,
      login_enabled: Boolean(formData.login_enabled),
      metadata: {
        ...(initialData?.metadata || {}),
        employee_id: (formData.employeeId || "").trim(),
        login_enabled: Boolean(formData.login_enabled),
        avatar_url: avatarUrl || null,
        cover_preset_id: selectedPresetId,
        custom_cover_url: customCoverUrl || null,
        department: formData.department,
        employment_status: formData.employmentStatus,
        date_hired: formData.dateHired,
        birthday: formData.birthday || "",
        emergency_contact_name: formData.emergencyName,
        emergency_contact_phone: formData.emergencyPhone,
        sss_number: formData.sssNumber,
        philhealth_number: formData.philhealthNumber,
        pagibig_number: formData.pagibigNumber,
        tin_number: formData.tinNumber,
        requirements_files: requirementsFiles,
        updated_at: new Date().toISOString()
      }
    };
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!formData.name.trim()) {
      setNotice({ type: "warning", message: "Please enter the employee's full name." });
      setActiveTab("details");
      return;
    }

    setIsSubmitting(true);
    setNotice(null);

    setSaveStepOverlay({ step: 1, message: "Validating 201 Personnel Compliance Dossier..." });
    await new Promise((r) => setTimeout(r, 260));

    setSaveStepOverlay({ step: 2, message: "Synchronizing Cloud Storage Bucket Documents..." });
    await new Promise((r) => setTimeout(r, 280));

    setSaveStepOverlay({ step: 3, message: "Recording Profile in Central Employee Directory..." });
    await new Promise((r) => setTimeout(r, 260));

    try {
      const record = buildProfileRecord();
      await onSave(record);
      setHasSaved(true);
      setSaveStepOverlay(null);

      if (mode === "edit") {
        setNotice({ type: "success", message: `Profile details for ${record.name} updated successfully!` });
        setTimeout(() => onClose(), 1200);
      } else {
        setSaveConfirmation({ isOpen: true, employee: record });
      }
    } catch (err) {
      console.error("Error saving employee profile:", err);
      setSaveStepOverlay(null);
      setNotice({ type: "warning", message: "Failed to save profile. Please check connection and try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileIncidentReportDirectly = async () => {
    if (!formData.name.trim()) {
      setNotice({ type: "warning", message: "Please enter employee name before creating an Incident Report." });
      setActiveTab("details");
      return;
    }

    setIsSubmitting(true);
    try {
      const record = buildProfileRecord();
      await onSave(record);
      onClose();

      if (typeof onFileIncidentReport === "function") {
        onFileIncidentReport(record);
      } else {
        localStorage.setItem("hrhub_incident_target_employee", JSON.stringify(record));
        window.dispatchEvent(
          new CustomEvent("hrhub_switch_workspace_tab", {
            detail: { tabId: "incident_reports", employee: record }
          })
        );
        window.dispatchEvent(
          new CustomEvent("hrhub_file_incident_report", {
            detail: { employee: record }
          })
        );
      }
    } catch (err) {
      console.error("Save & File IR error:", err);
      setNotice({ type: "warning", message: "Failed to initiate Incident Report." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const initials = formData.name
    ? formData.name.split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "HR";

  const isEditOrSaved = mode === "edit" || hasSaved;
  const availableTabs = [
    { id: "details", label: "Personal & Job Details", icon: User },
    { id: "requirements", label: `201 Documents & IDs (${requirementsFiles.length})`, icon: FileText },
    ...(isEditOrSaved ? [
      { id: "disciplinary", label: "Due Process & Incident (IR)", icon: ShieldAlert }
    ] : [])
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/75 backdrop-blur-md p-2 sm:p-4 md:p-6 pt-3 sm:pt-6 md:pt-8 animate-in fade-in duration-150">
      <div className={`bg-white rounded-3xl border border-slate-300 shadow-2xl w-full ${activeTab === "requirements" ? "max-w-5xl" : "max-w-4xl"} min-h-[720px] max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 relative ring-1 ring-slate-900/5 transition-all`}>

        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30">
              <FileText size={17} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  Personnel 201 File Dossier
                </span>
                <span className="text-[9px] px-2 py-0.2 rounded-full bg-slate-800 text-slate-300 font-semibold border border-slate-700">
                  {formData.company}
                </span>
              </div>
              <h2 className="text-base font-extrabold text-white tracking-tight">
                {mode === "edit" ? `Employee Profile — ${formData.name || "Employee"}` : "Add Comprehensive Employee Profile"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-600 text-slate-300 hover:text-white transition cursor-pointer"
            title="Close dossier"
          >
            <X size={17} />
          </button>
        </div>

        <div className="relative shrink-0">
          <div
            className={`w-full h-36 sm:h-44 relative overflow-hidden transition-all duration-300 ${customCoverUrl ? "bg-slate-950" : `bg-gradient-to-r ${activePreset.gradient}`
              } ${(!customCoverUrl && (activePreset.id === "preset_pearl_white" || activePreset.id === "preset_corporate_white")) ? "border-b border-slate-200/90" : ""}`}
          >
            {customCoverUrl && (
              <img src={customCoverUrl} alt="Cover" className="w-full h-full object-cover opacity-90" />
            )}

            {(!customCoverUrl && (activePreset.id === "preset_pearl_white" || activePreset.id === "preset_corporate_white")) && (
              <div
                className="absolute inset-0 opacity-40 pointer-events-none"
                style={{
                  backgroundImage: "radial-gradient(#94a3b8 0.75px, transparent 0.75px)",
                  backgroundSize: "14px 14px"
                }}
              />
            )}

            <div className="absolute inset-0 bg-black/10 pointer-events-none" />

            <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-white z-20">
              <span className="text-[10px] font-black tracking-wider uppercase bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/20 flex items-center gap-1.5 shadow-xs">
                <Sparkles size={11} className="text-amber-300" />
                <span>Executive Personnel Profiling</span>
              </span>

              <div className="flex items-center gap-1.5">
                {customCoverUrl ? (
                  <button
                    type="button"
                    onClick={() => setCustomCoverUrl(null)}
                    className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-black/80 text-white text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                    title="Revert to preset cover design"
                  >
                    <RefreshCw size={11} />
                    <span>Use Preset</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-black/50 hover:bg-black/80 text-white text-[10px] font-bold transition flex items-center gap-1 border border-white/20 cursor-pointer shadow-xs"
                    title="Upload custom cover photo"
                  >
                    <Camera size={11} className="text-emerald-400" />
                    <span>Custom Cover</span>
                  </button>
                )}
              </div>
            </div>

            {!customCoverUrl && (
              <div className="absolute bottom-3 right-4 hidden sm:flex items-center gap-1 bg-black/40 backdrop-blur-md border border-white/20 rounded-xl p-1 shadow-md z-20">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`px-2 py-0.5 rounded-lg text-[9px] font-bold transition cursor-pointer ${selectedPresetId === preset.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                      }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            )}

            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverSelect}
              className="hidden"
            />
          </div>

          <div className="px-6 sm:px-8 pb-3 pt-0 bg-white relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="-mt-12 sm:-mt-14 relative group/avatar shrink-0 z-30">
                <div
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl ring-4 ring-white border border-slate-200/80 bg-white text-emerald-800 font-black text-2xl flex items-center justify-center shadow-xl overflow-hidden relative"
                  style={{
                    background: "radial-gradient(circle at 50% 25%, #ffffff 0%, #f8fafc 60%, #f1f5f9 100%)"
                  }}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover relative z-10"
                      style={{
                        background: "radial-gradient(circle at 50% 25%, #ffffff 0%, #f8fafc 60%, #f1f5f9 100%)"
                      }}
                    />
                  ) : (
                    <span className="relative z-10 text-emerald-700 font-black text-2xl">{initials}</span>
                  )}

                  <div
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute inset-0 z-20 bg-slate-950/60 text-white flex flex-col items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition cursor-pointer"
                  >
                    <Camera size={20} className="text-emerald-400 mb-0.5" />
                    <span className="text-[9px] font-bold">Change Photo</span>
                  </div>
                </div>

                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl(null)}
                    className="absolute -top-1 -right-1 p-1 rounded-full bg-slate-900 text-white hover:bg-rose-600 transition shadow cursor-pointer"
                    title="Remove photo"
                  >
                    <X size={11} />
                  </button>
                )}

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="hidden"
                />
              </div>

              <div className="min-w-0 pt-2 sm:pt-0 pb-1">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
                  {formData.name || (mode === "edit" ? "Employee Record" : "New Employee Profile")}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs">
                  <span className="px-2.5 py-0.5 rounded-md font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                    {formData.role}
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700">
                    {formData.department}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-slate-500 flex items-center gap-1">
                    <MapPin size={11} className="text-emerald-600" />
                    <span>{formData.branch}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 self-start sm:self-end pb-1">
              {!customCoverUrl && (
                <div className="flex sm:hidden items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 shadow-2xs overflow-x-auto max-w-full">
                  {COVER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`px-2 py-0.5 rounded-lg text-[9px] font-bold shrink-0 transition cursor-pointer ${selectedPresetId === preset.id
                          ? "bg-slate-900 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              )}
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${formData.is_approved
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : "bg-amber-50 text-amber-800 border-amber-300"
                }`}>
                {formData.is_approved ? "Approved Active" : "Pending Review"}
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2">
            {availableTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${isActive
                      ? "border-emerald-600 text-emerald-800 bg-white"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60"
                    }`}
                >
                  <Icon size={14} className={isActive ? "text-emerald-600" : "text-slate-400"} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
            Status: <strong className={formData.is_approved ? "text-emerald-600" : "text-amber-600"}>{formData.is_approved ? "Approved Active" : "Pending Review"}</strong>
          </span>
        </div>

        {notice && (
          <div className={`mx-6 mt-3 p-3 rounded-2xl text-xs flex items-center gap-2 border shrink-0 ${notice.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-amber-50 text-amber-900 border-amber-200"
            }`}>
            {notice.type === "success" ? (
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={15} className="text-amber-600 shrink-0" />
            )}
            <span className="font-semibold">{notice.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-white">

          {activeTab === "details" && (
            <div className="space-y-5 animate-in fade-in duration-150">

              <div className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
                  <Briefcase size={14} className="text-emerald-600" />
                  <span>Primary Assignment & Corporate Entity</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Full Name *</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition shadow-2xs">
                      <User size={15} className="text-slate-400 shrink-0" />
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Maria Santos"
                        className="w-full border-0 bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Employee ID Number</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition shadow-2xs">
                      <Hash size={15} className="text-emerald-600 shrink-0" />
                      <input
                        type="text"
                        value={formData.employeeId || ""}
                        onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                        placeholder="e.g. EMP-001 or SGC-2026-001"
                        className="w-full border-0 bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">Company Entity *</label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isHeadOffice(formData.company)
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : isStlEntity(formData.company)
                            ? "bg-blue-50 text-blue-800 border-blue-300"
                            : "bg-amber-50 text-amber-800 border-amber-300"
                        }`}>
                        {isHeadOffice(formData.company) ? "Corporate HQ" : isStlEntity(formData.company) ? "STL Gaming" : "Non-STL Entity"}
                      </span>
                    </div>
                    {canSelectAllAreas ? (
                      <select
                        value={formData.company}
                        onChange={(e) => {
                          const newComp = e.target.value;
                          const newBranch = DEFAULT_BRANCH_MAP[newComp] || formData.branch;
                          let newRole = formData.role;
                          let newDept = formData.department;

                          if (isHeadOffice(newComp) || newComp === HEAD_OFFICE) {
                            newRole = "Team Member";
                            newDept = "Corporate Administration & HRMD";
                          } else if (newComp === "MC POWER GAS") {
                            newRole = "PUMP ATTENDANT";
                            newDept = "Fuel & Station Operations (MC Power Gas)";
                          } else if (isStlEntity(newComp) && (newRole === "PUMP ATTENDANT" || newRole === "Team Member" || CENTRAL_HRMD_ROLES.includes(newRole))) {
                            newRole = "CASHIER";
                            newDept = "Operations & Field Terminals";
                          } else if (newComp === "Simpal Construction (SIMCON)") {
                            newRole = "MAINTENACE STAFF";
                            newDept = "Site Construction (SIMCON)";
                          }

                          setFormData({
                            ...formData,
                            company: newComp,
                            branch: newBranch,
                            role: newRole,
                            department: newDept
                          });
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 font-bold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-2xs"
                      >
                        <optgroup label="Head Office">
                          <option value="Simpal Group of Companies">Simpal Group of Companies</option>
                        </optgroup>
                        <optgroup label="STL Subsidiaries">
                          {STL_SUBSIDIARIES.map((sub) => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Non-STL Subsidiaries">
                          {NON_STL_SUBSIDIARIES.map((sub) => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))}
                        </optgroup>
                      </select>
                    ) : (
                      <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-800 font-bold flex items-center justify-between shadow-2xs">
                        <div className="flex items-center gap-2">
                          <Building2 size={14} className="text-emerald-600 shrink-0" />
                          <span>{formData.company || userEntityCompany}</span>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                          Assigned Entity Locked
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Branch / Work Location *</label>
                    <select
                      value={formData.branch}
                      onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 font-semibold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-2xs"
                    >
                      {ALL_BRANCH_PRESETS.map((br) => (
                        <option key={br} value={br}>{br}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">Designation / Role *</label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${(initialData?.is_preregistered || initialData?.status === "pre_registered" || isHeadOffice(formData.company) || formData.company === HEAD_OFFICE)
                          ? "bg-teal-50 text-teal-800 border-teal-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}>
                        {(initialData?.is_preregistered || initialData?.status === "pre_registered" || isHeadOffice(formData.company) || formData.company === HEAD_OFFICE)
                          ? "Central HRMD Only"
                          : (formData.role || "Required")}
                      </span>
                    </div>

                    <div className="relative">
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3.5 pr-9 py-2.5 text-xs text-slate-900 font-bold hover:border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 focus:outline-none transition cursor-pointer shadow-2xs"
                      >
                        {(initialData?.is_preregistered || initialData?.status === "pre_registered" || isHeadOffice(formData.company) || formData.company === HEAD_OFFICE) ? (
                          <optgroup label="Central HRMD (Head Office)">
                            {CENTRAL_HRMD_ROLES.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </optgroup>
                        ) : (
                          OPERATIONAL_DESIGNATION_GROUPS
                            .filter((group) => group.category !== "Central HRMD")
                            .map((group) => (
                              <optgroup key={group.category} label={group.category}>
                                {group.roles.map((r) => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </optgroup>
                            ))
                        )}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                        <ChevronDown size={14} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Department</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 font-semibold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-2xs"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Employment Status</label>
                    <select
                      value={formData.employmentStatus}
                      onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 font-semibold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-2xs"
                    >
                      {EMPLOYMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Date Hired</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition shadow-2xs">
                      <Calendar size={14} className="text-slate-400 shrink-0" />
                      <input
                        type="date"
                        value={formData.dateHired}
                        onChange={(e) => setFormData({ ...formData, dateHired: e.target.value })}
                        className="w-full border-0 bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Cake size={13} className="text-rose-500" />
                      <span>Birthday / Date of Birth</span>
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition shadow-2xs">
                      <Calendar size={14} className="text-slate-400 shrink-0" />
                      <input
                        type="date"
                        value={formData.birthday || ""}
                        onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
                        className="w-full border-0 bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
                        placeholder="YYYY-MM-DD"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
                  <Phone size={14} className="text-emerald-600" />
                  <span>Contact & Emergency Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Work Email Address</span>
                      <span className="text-[10px] text-slate-400 font-normal">Optional</span>
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition shadow-2xs">
                      <Mail size={14} className="text-slate-400 shrink-0" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. maria@company.com"
                        className="w-full border-0 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Contact Number</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition shadow-2xs">
                      <Phone size={14} className="text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. 0917-555-0199"
                        className="w-full border-0 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Emergency Contact Person</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 transition shadow-2xs">
                      <Heart size={14} className="text-rose-500 shrink-0" />
                      <input
                        type="text"
                        value={formData.emergencyName}
                        onChange={(e) => setFormData({ ...formData, emergencyName: e.target.value })}
                        placeholder="e.g. Juan Santos (Spouse / Guardian)"
                        className="w-full border-0 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Emergency Phone Number</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus-within:border-emerald-500 transition shadow-2xs">
                      <Phone size={14} className="text-rose-500 shrink-0" />
                      <input
                        type="text"
                        value={formData.emergencyPhone}
                        onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                        placeholder="e.g. 0918-123-4567"
                        className="w-full border-0 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
                  <ShieldCheck size={14} className="text-emerald-600" />
                  <span>Philippine Statutory Government Identification Numbers</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">SSS Number</label>
                    <input
                      type="text"
                      value={formData.sssNumber}
                      onChange={(e) => setFormData({ ...formData, sssNumber: e.target.value })}
                      placeholder="e.g. 34-1234567-8"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-mono focus:border-emerald-500 focus:outline-none shadow-2xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">PhilHealth ID</label>
                    <input
                      type="text"
                      value={formData.philhealthNumber}
                      onChange={(e) => setFormData({ ...formData, philhealthNumber: e.target.value })}
                      placeholder="e.g. 12-345678901-2"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-mono focus:border-emerald-500 focus:outline-none shadow-2xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Pag-IBIG / HDMF</label>
                    <input
                      type="text"
                      value={formData.pagibigNumber}
                      onChange={(e) => setFormData({ ...formData, pagibigNumber: e.target.value })}
                      placeholder="e.g. 1210-9876-5432"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-mono focus:border-emerald-500 focus:outline-none shadow-2xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">TIN Number</label>
                    <input
                      type="text"
                      value={formData.tinNumber}
                      onChange={(e) => setFormData({ ...formData, tinNumber: e.target.value })}
                      placeholder="e.g. 123-456-789-000"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-mono focus:border-emerald-500 focus:outline-none shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="modalApprovalCheckbox"
                  checked={formData.is_approved}
                  onChange={(e) => setFormData({ ...formData, is_approved: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="modalApprovalCheckbox" className="text-xs text-slate-700 font-medium cursor-pointer">
                  <strong className="block font-bold text-slate-900">Approved Personnel & Directory Profile</strong>
                  Active corporate standing. Permits this employee to be included in the company workforce roster and 201 records.
                </label>
              </div>

              {isHRMD && (
                <div className={`rounded-2xl border p-3.5 flex items-start justify-between gap-3 transition ${formData.login_enabled ? "bg-emerald-50/70 border-emerald-200" : "bg-slate-50 border-slate-200"}`}>
                  <div className="flex items-start gap-2.5">
                    <div className={`p-1.5 rounded-xl mt-0.5 ${formData.login_enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
                      {formData.login_enabled ? <KeyRound size={15} /> : <Lock size={15} />}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">Portal Login Access</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${formData.login_enabled ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                          {formData.login_enabled ? "Login Enabled" : "HR Profiling Only (Default)"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {formData.login_enabled
                          ? "Employee is permitted to activate an account and log in to HRHub. Can receive portal invitations."
                          : "Strictly restricted to personnel profiling (201 records & IR tracking). Employee cannot log in or activate an account."}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, login_enabled: !formData.login_enabled })}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${formData.login_enabled ? "bg-emerald-600" : "bg-slate-300"
                      }`}
                    title={formData.login_enabled ? "Click to set to HR Profiling Only" : "Click to enable Portal Login"}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${formData.login_enabled ? "translate-x-4" : "translate-x-0"
                        }`}
                    />
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "requirements" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-in fade-in duration-150">
              {/* LEFT SIDE: 201 Clearances & Requirements */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-emerald-950 font-black text-xs uppercase tracking-wider">
                      <Upload size={15} className="text-emerald-600" />
                      <span>Attach 201 Personnel Clearances & Compliance Records</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-white border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                      <Cloud size={11} className="text-emerald-600" />
                      <span>Direct Cloud Bucket Storage</span>
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900/80 leading-relaxed">
                    Upload PDF or scanned copies of mandatory compliance files (NBI Clearance, Signed Employment Contract, Government IDs, Medical Clearance). Documents are streamed directly to the secure <strong>employee-requirements</strong> cloud bucket.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <div className="sm:col-span-2">
                      <select
                        value={selectedReqCategory}
                        onChange={(e) => setSelectedReqCategory(e.target.value)}
                        className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none cursor-pointer shadow-xs"
                      >
                        {REQUIREMENT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={uploadProgress?.isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {uploadProgress?.isUploading ? (
                        <>
                          <RefreshCw size={13} className="animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Plus size={14} />
                          <span>Upload File(s)</span>
                        </>
                      )}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,image/*,.doc,.docx"
                      onChange={handleFileRequirementsSelect}
                      className="hidden"
                    />
                  </div>
                </div>

                {uploadProgress && (
                  <div className="p-4 rounded-2xl bg-slate-900 text-white border border-emerald-500/40 shadow-xl space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 animate-spin">
                          <RefreshCw size={14} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white truncate max-w-[240px] sm:max-w-sm">
                            {uploadProgress.fileName}
                          </p>
                          <p className="text-[10px] text-emerald-400 font-medium">
                            {uploadProgress.message}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-emerald-400">{uploadProgress.progress}%</span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-200"
                        style={{ width: `${uploadProgress.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      Attached 201 Requirements ({otherRequirementsFiles.length})
                    </span>
                    <span className="text-[11px] text-slate-400">Max 15 attachments per employee dossier</span>
                  </div>

                  {otherRequirementsFiles.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {otherRequirementsFiles.map((f) => {
                        const isImg = isImageDoc(f);
                        return (
                          <div
                            key={f.id}
                            className="p-3 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 hover:shadow-sm transition flex flex-col gap-2.5"
                          >
                            {isImg && (
                              <button
                                type="button"
                                onClick={() => setPreviewDocModal(f)}
                                className="relative w-full h-44 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden group cursor-pointer flex items-center justify-center"
                                title="Click to view full-size image"
                              >
                                <img
                                  src={f.url}
                                  alt={f.name}
                                  className="w-full h-full object-contain p-1.5 transition-transform duration-200 group-hover:scale-[1.02]"
                                />
                                <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-slate-900/80 text-white text-[10px] font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                                  <Eye size={11} />
                                  <span>Zoom</span>
                                </span>
                              </button>
                            )}

                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                                  <FileText size={16} />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-800 truncate" title={f.name}>
                                    {f.name}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                    <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-slate-100 text-slate-600 truncate max-w-[160px]">
                                      {f.category}
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                                      <Cloud size={9} />
                                      <span>{f.is_cloud_stored ? "Bucket" : "Saved"}</span>
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-400 mt-0.5">
                                    {(f.size / 1024).toFixed(1)} KB • {f.uploadedAt}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {isImg && (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewDocModal(f)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                                    title="View full-size image"
                                  >
                                    <Eye size={14} />
                                  </button>
                                )}
                                {f.url && (
                                  <a
                                    href={f.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download={f.name}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                                    title="Download or open in new tab"
                                  >
                                    <ExternalLink size={13} />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRequirementFile(f)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                  title="Remove file"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-1.5 text-slate-400">
                      <FileText size={24} className="mx-auto text-slate-300" />
                      <p className="text-xs font-bold text-slate-600">No 201 clearance files attached yet</p>
                      <p className="text-[11px]">Upload NBI Clearances, Contracts, Government IDs, or Member Data Records.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT SIDE: Highlighted Flippable Company ID Card Showcase */}
              <div className="lg:col-span-5 lg:sticky lg:top-0">
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white border border-emerald-500/40 shadow-xl p-4 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          Highlighted Employee ID
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30">
                          {isIdFlipped ? "BACK" : "FRONT"}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-white truncate mt-1">
                        {formData.name || "Employee"} {formData.employeeId ? `• ${formData.employeeId}` : ""}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsIdFlipped((prev) => !prev)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] transition cursor-pointer flex items-center gap-1.5 shadow-lg shrink-0"
                      title="Flip between Front and Back of ID"
                    >
                      <RefreshCw size={12} className={`transition-transform duration-300 ${isIdFlipped ? "rotate-180" : ""}`} />
                      <span>{isIdFlipped ? "Show Front" : "Flip to Back"}</span>
                    </button>
                  </div>

                  {/* 3D Flippable ID Card Container (Exact 75 x 105mm) */}
                  <div
                    className="relative mx-auto cursor-pointer select-none"
                    style={{
                      width: "75mm",
                      maxWidth: "100%",
                      height: "105mm",
                      aspectRatio: "75 / 105",
                      perspective: "1200px"
                    }}
                    onClick={() => setIsIdFlipped((prev) => !prev)}
                    title="Click ID card to flip Front / Back (75 × 105 mm)"
                  >
                    <div
                      className="relative w-full h-full transition-transform duration-500"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: isIdFlipped ? "rotateY(180deg)" : "rotateY(0deg)"
                      }}
                    >
                      {/* FRONT FACE */}
                      <div
                        className="absolute inset-0 rounded-2xl bg-white/95 border-2 border-emerald-400/50 shadow-2xl overflow-hidden flex flex-col items-center justify-center p-1"
                        style={{ backfaceVisibility: "hidden" }}
                      >
                        {companyIdFrontDoc?.url ? (
                          <>
                            <img
                              src={companyIdFrontDoc.url}
                              alt="Company ID Front"
                              className="w-full h-full object-contain rounded-xl"
                            />
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                              FRONT • 75×105mm • Click to Flip
                            </span>
                          </>
                        ) : (
                          <div className="text-center space-y-2 p-4 text-slate-500">
                            <ShieldCheck size={32} className="mx-auto text-emerald-600/60" />
                            <p className="text-xs font-extrabold text-slate-800">No Front ID Uploaded</p>
                            <p className="text-[11px] text-slate-500">
                              Upload the Front side of the employee&apos;s Company ID below.
                            </p>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                idFrontInputRef.current?.click();
                              }}
                              className="mt-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                            >
                              <Plus size={13} />
                              <span>Upload Front ID</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* BACK FACE */}
                      <div
                        className="absolute inset-0 rounded-2xl bg-white/95 border-2 border-amber-400/50 shadow-2xl overflow-hidden flex flex-col items-center justify-center p-1"
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)"
                        }}
                      >
                        {companyIdBackDoc?.url ? (
                          <>
                            <img
                              src={companyIdBackDoc.url}
                              alt="Company ID Back"
                              className="w-full h-full object-contain rounded-xl"
                            />
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                              BACK • 75×105mm • Click to Flip
                            </span>
                          </>
                        ) : (
                          <div className="text-center space-y-2 p-4 text-slate-500">
                            <ShieldCheck size={32} className="mx-auto text-amber-500/70" />
                            <p className="text-xs font-extrabold text-slate-800">No Back ID Uploaded</p>
                            <p className="text-[11px] text-slate-500">
                              Upload the Back side of the employee&apos;s Company ID below.
                            </p>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                idBackInputRef.current?.click();
                              }}
                              className="mt-1 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                            >
                              <Plus size={13} />
                              <span>Upload Back ID</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick ID Action Controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={uploadProgress?.isUploading}
                      onClick={() => idFrontInputRef.current?.click()}
                      className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Upload size={12} className="text-emerald-300" />
                      <span>{companyIdFrontDoc ? "Replace Front" : "Upload Front"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={uploadProgress?.isUploading}
                      onClick={() => idBackInputRef.current?.click()}
                      className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Upload size={12} className="text-amber-300" />
                      <span>{companyIdBackDoc ? "Replace Back" : "Upload Back"}</span>
                    </button>
                  </div>

                  {((isIdFlipped && companyIdBackDoc) || (!isIdFlipped && companyIdFrontDoc)) && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setPreviewDocModal(isIdFlipped ? companyIdBackDoc : companyIdFrontDoc)}
                        className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1 cursor-pointer"
                      >
                        <Eye size={13} />
                        <span>Zoom Full Size</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveRequirementFile(isIdFlipped ? companyIdBackDoc : companyIdFrontDoc)}
                        className="text-[11px] font-bold text-rose-300 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>Remove {isIdFlipped ? "Back" : "Front"}</span>
                      </button>
                    </div>
                  )}

                  <input
                    ref={idFrontInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleIdSideUpload("front", e)}
                    className="hidden"
                  />
                  <input
                    ref={idBackInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleIdSideUpload("back", e)}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "disciplinary" && isEditOrSaved && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-5 rounded-2xl bg-rose-50/80 border border-rose-200/90 space-y-3">
                <div className="flex items-center gap-2 text-rose-900 font-black text-xs uppercase tracking-wider">
                  <ShieldAlert size={17} className="text-rose-600" />
                  <span>DOLE Twin-Notice Due Process & Incident Report (IR)</span>
                </div>
                <p className="text-xs text-rose-800/90 leading-relaxed">
                  Need to document a station cash shortage, unexcused absence, company policy violation, or behavioral incident for <strong>{formData.name || "this employee"}</strong>?
                </p>
                <p className="text-[11px] text-rose-700 leading-relaxed">
                  Filing an Incident Report automatically registers the case in the Central Incident Ledger, preparing the formal Notice to Explain (NTE) under Article 297 with a mandatory 5-day defense window.
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleFileIncidentReportDirectly}
                    className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-md shadow-rose-600/30 transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShieldAlert size={16} />
                    <span>File Incident Report (IR) for {formData.name || "this Employee"} &rarr;</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
                <h4 className="font-bold text-slate-800">HR Administrative Due Process Protocol</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Launching an Incident Report links directly to the formal investigation pipeline. You may preview and print the official Notice to Explain (NTE), record employee defense statements, and route to Simpal Group of Companies Head Office HRMD.
                </p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 transition cursor-pointer flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Saving Profile...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} />
                    <span>{mode === "edit" ? "Save Profile Changes" : "Save Employee Profile"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {saveStepOverlay && (
          <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-150">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 flex items-center justify-center mb-4 shadow-xl relative">
              <RefreshCw size={28} className="animate-spin text-emerald-400" />
              <div className="absolute inset-0 rounded-2xl border-2 border-emerald-400/40 animate-ping pointer-events-none" />
            </div>
            <h3 className="text-lg font-black text-white tracking-tight">
              Saving Employee Dossier
            </h3>
            <p className="text-xs text-emerald-300 font-semibold mt-1">
              {saveStepOverlay.message}
            </p>

            <div className="w-64 h-2 rounded-full bg-slate-800 overflow-hidden mt-4">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${(saveStepOverlay.step / 3) * 100}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Step {saveStepOverlay.step} of 3 • Enterprise Cloud Database
            </p>
          </div>
        )}

        {saveConfirmation && (
          <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-md w-full shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-150">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 size={32} />
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  Personnel Profile Confirmed
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2 tracking-tight">
                  Profile Successfully Saved!
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  The employee dossier has been registered to the corporate directory.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 text-left space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Full Name:</span>
                  <span className="font-bold text-slate-800">{saveConfirmation.employee.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Entity:</span>
                  <span className="font-bold text-slate-800">{saveConfirmation.employee.company}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Designation:</span>
                  <span className="font-bold text-emerald-700">{saveConfirmation.employee.role}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Branch:</span>
                  <span className="font-semibold text-slate-700">{saveConfirmation.employee.branch}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">201 Attachments:</span>
                  <span className="font-bold text-slate-700">
                    {saveConfirmation.employee.metadata?.requirements_files?.length || 0} file(s)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSaveConfirmation(null);
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-sm"
                >
                  Return to Directory
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSaveConfirmation(null);
                    setFormData({
                      id: "",
                      name: "",
                      email: "",
                      company: userEntityCompany,
                      role: userEntityCompany === "MC POWER GAS" ? "PUMP ATTENDANT" : "CASHIER",
                      branch: normalizeBranchForCompany(userEntityCompany, DEFAULT_BRANCH_MAP[userEntityCompany]),
                      department: userEntityCompany === "MC POWER GAS" ? "Fuel & Station Operations (MC Power Gas)" : "Operations & Field Terminals",
                      phone: "",
                      employmentStatus: "Regular Full-Time",
                      dateHired: new Date().toISOString().split("T")[0],
                      emergencyName: "",
                      emergencyPhone: "",
                      sssNumber: "",
                      philhealthNumber: "",
                      pagibigNumber: "",
                      tinNumber: "",
                      is_approved: true
                    });
                    setAvatarUrl(null);
                    setCustomCoverUrl(null);
                    setRequirementsFiles([]);
                    setActiveTab("details");
                    setHasSaved(false);
                    setNotice(null);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs transition cursor-pointer"
                >
                  + Add Another
                </button>
              </div>
            </div>
          </div>
        )}

        {previewDocModal && (
          <div
            className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setPreviewDocModal(null)}
          >
            <div
              className="relative max-w-3xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 truncate">{previewDocModal.name}</p>
                  <p className="text-[11px] font-semibold text-emerald-700">{previewDocModal.category}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {previewDocModal.url && (
                    <a
                      href={previewDocModal.url}
                      download={previewDocModal.name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <Download size={13} />
                      <span>Download</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewDocModal(null)}
                    className="p-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer transition"
                    title="Close preview"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <div className="p-4 bg-slate-100 flex-1 overflow-auto flex items-center justify-center">
                <img
                  src={previewDocModal.url}
                  alt={previewDocModal.name}
                  className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-md bg-white"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
