
import stlCacheData from "../data/stlRealApiCache.json";
import { getAreaConfigs } from "./areaApiConfigStorage";

export const STL_ONLY_SUBSIDIARIES = [
  "Lucky Betplay Corporation",
  "Glowing Fortune",
  "5A Royal Gaming OPC",
  "Imperial Gaming OPC"
];

export const STL_ENTITY_CONFIGS = [
  {
    id: "lucky_betplay",
    companyName: "Lucky Betplay Corporation",
    shortName: "Lucky Betplay",
    code: "LBC",
    branch: "Mandaue City, Cebu",
    logoUrl: "/logos/LB.png",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    centerCoords: [10.3440, 123.9380],
    zoom: 13
  },
  {
    id: "glowing_fortune",
    companyName: "Glowing Fortune",
    shortName: "Glowing Fortune",
    code: "GFC",
    branch: "Iligan City & Lanao del Norte",
    logoUrl: "/logos/GLOW.png",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    centerCoords: [8.2280, 124.2452],
    zoom: 13
  },
  {
    id: "5a_royal",
    companyName: "5A Royal Gaming OPC",
    shortName: "5A Royal",
    code: "5ARG",
    branch: "Maguindanao del Norte",
    logoUrl: "/logos/5A.png",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-300",
    centerCoords: [7.1850, 124.2380],
    zoom: 12
  },
  {
    id: "imperial_gaming",
    companyName: "Imperial Gaming OPC",
    shortName: "Imperial Gaming",
    code: "IMP",
    branch: "Cotabato City",
    logoUrl: "/logos/IMP.png",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    centerCoords: [7.2236, 124.2464],
    zoom: 13
  }
];

export function isStlEntity(company) {
  if (!company) return false;
  const norm = String(company).toLowerCase().trim();
  return (
    norm.includes("lucky betplay") ||
    norm.includes("royal") ||
    norm.includes("5a") ||
    norm.includes("glowing") ||
    norm.includes("imperial")
  );
}

export function matchStlCanonicalName(company) {
  if (!company) return "Lucky Betplay Corporation";
  const norm = String(company).toLowerCase().trim();
  if (norm.includes("lucky") || norm.includes("betplay")) return "Lucky Betplay Corporation";
  if (norm.includes("5a") || norm.includes("royal")) return "5A Royal Gaming OPC";
  if (norm.includes("glow") || norm.includes("fortune")) return "Glowing Fortune";
  if (norm.includes("imperial")) return "Imperial Gaming OPC";
  return "Lucky Betplay Corporation";
}

let liveAgents = (stlCacheData && stlCacheData.agents) || [];
let liveSupervisors = (stlCacheData && stlCacheData.supervisors) || [];

export function getStlAgents() {
  return liveAgents;
}

export function getStlSupervisors() {
  return liveSupervisors;
}

export async function fetchLiveStlData(targetEntityOrTerritory = null) {
  try {
    const areas = getAreaConfigs();
    let stlAreas = areas.filter((a) => isStlEntity(a.companyName));

    if (targetEntityOrTerritory && targetEntityOrTerritory !== "all") {
      const targetNorm = String(targetEntityOrTerritory).toLowerCase().trim();
      stlAreas = stlAreas.filter((a) => {
        const cName = String(a.companyName || "").toLowerCase();
        const aName = String(a.areaName || "").toLowerCase();
        const aId = String(a.id || "").toLowerCase();

        if (targetNorm === "lucky_betplay" || targetNorm.includes("lucky") || targetNorm.includes("betplay") || targetNorm.includes("mandaue")) {
          return cName.includes("lucky") || cName.includes("betplay") || aName.includes("mandaue") || aId.includes("mandaue");
        }
        if (targetNorm === "five_a" || targetNorm.includes("5a") || targetNorm.includes("royal") || targetNorm.includes("maguindanao")) {
          return cName.includes("5a") || cName.includes("royal") || aName.includes("maguindanao") || aId.includes("maguindanao");
        }
        if (targetNorm === "glowing" || targetNorm.includes("glowing") || targetNorm.includes("fortune") || targetNorm.includes("iligan") || targetNorm.includes("lanao")) {
          return cName.includes("glowing") || cName.includes("fortune") || aName.includes("iligan") || aName.includes("lanao");
        }
        if (targetNorm === "imperial" || targetNorm.includes("imperial") || targetNorm.includes("cotabato")) {
          return cName.includes("imperial") || aName.includes("cotabato") || aId.includes("cotabato");
        }

        return cName.includes(targetNorm) || aName.includes(targetNorm);
      });
    }

    const updatedAgents = [];
    const updatedSupervisors = [];

    await Promise.all(
      stlAreas.map(async (area) => {
        const canonicalComp = matchStlCanonicalName(area.companyName);

        if (area.supervisorUrl && area.supervisorToken) {
          try {
            const res = await fetch(area.supervisorUrl, {
              headers: {
                Authorization: `Bearer ${area.supervisorToken}`,
                Accept: "application/json"
              }
            });
            if (res.ok) {
              const data = await res.json();
              const list = Array.isArray(data) ? data : data?.data || [];
              list.forEach((s) => {
                updatedSupervisors.push({
                  id: s.id,
                  fullName: s.fullName || s.username || `Supervisor #${s.id}`,
                  username: s.username || "",
                  area: s.area || area.areaName,
                  company: canonicalComp,
                  companyShort: area.companyName,
                  areaId: area.id,
                  isActive: s.isActive !== undefined ? Number(s.isActive) : 1,
                  cashierId: s.cashierId || "",
                  contactNumber: s.contactNumber || ""
                });
              });
            }
          } catch (e) {
            console.warn(`Could not live-fetch supervisors for ${area.areaName}:`, e);
          }
        }

        const tellerUrl = area.backupTellersUrl || area.activeTellersUrl;
        const tellerToken = area.backupTellersToken || area.activeTellersToken;
        if (tellerUrl && tellerToken) {
          try {
            const res = await fetch(tellerUrl, {
              headers: {
                Authorization: `Bearer ${tellerToken}`,
                Accept: "application/json"
              }
            });
            if (res.ok) {
              const data = await res.json();
              const list = Array.isArray(data) ? data : data?.data || data?.tellers || [];
              list.forEach((t, idx) => {
                const displayName =
                  t.fullName && t.fullName !== "0" && t.fullName !== "REPLACEMENT"
                    ? t.fullName
                    : t.outlet && t.outlet !== "0"
                    ? t.outlet
                    : t.name || t.username;

                updatedAgents.push({
                  id: t.id || `${area.id}_${idx}`,
                  brgyId: t.brgyId || "1",
                  username: t.username || `teller_${t.id}`,
                  fullName: displayName,
                  address: t.address || area.areaName,
                  location: t.location || area.areaName,
                  outlet: t.outlet || t.name || t.username,
                  contactNumber: t.contactNumber || "09",
                  isActive: t.isActive !== undefined ? Number(t.isActive) : 1,
                  supervisor: t.supervisor || null,
                  company: canonicalComp,
                  companyShort: area.companyName,
                  areaId: area.id,
                  areaName: area.areaName,
                  deviceId: t.deviceId || "",
                  created_at: t.created_at || new Date().toISOString()
                });
              });
            }
          } catch (e) {
            console.warn(`Could not live-fetch tellers for ${area.areaName}:`, e);
          }
        }
      })
    );

    if (updatedAgents.length > 0) {
      if (targetEntityOrTerritory && targetEntityOrTerritory !== "all") {
        const canonicalComp = matchStlCanonicalName(targetEntityOrTerritory);
        liveAgents = [
          ...liveAgents.filter((a) => matchStlCanonicalName(a.company) !== canonicalComp),
          ...updatedAgents
        ];
      } else {
        liveAgents = updatedAgents;
      }
    }
    if (updatedSupervisors.length > 0) {
      if (targetEntityOrTerritory && targetEntityOrTerritory !== "all") {
        const canonicalComp = matchStlCanonicalName(targetEntityOrTerritory);
        liveSupervisors = [
          ...liveSupervisors.filter((s) => matchStlCanonicalName(s.company) !== canonicalComp),
          ...updatedSupervisors
        ];
      } else {
        liveSupervisors = updatedSupervisors;
      }
    }

    return {
      agents: (targetEntityOrTerritory && targetEntityOrTerritory !== "all") ? updatedAgents : liveAgents,
      supervisors: (targetEntityOrTerritory && targetEntityOrTerritory !== "all") ? updatedSupervisors : liveSupervisors,
      success: true
    };
  } catch (err) {
    console.warn("Live STL fetch fallback to cache:", err);
    let fallbackAgents = liveAgents;
    let fallbackSupervisors = liveSupervisors;
    if (targetEntityOrTerritory && targetEntityOrTerritory !== "all") {
      const canonicalComp = matchStlCanonicalName(targetEntityOrTerritory);
      fallbackAgents = liveAgents.filter((a) => matchStlCanonicalName(a.company) === canonicalComp);
      fallbackSupervisors = liveSupervisors.filter((s) => matchStlCanonicalName(s.company) === canonicalComp);
    }
    return {
      agents: fallbackAgents,
      supervisors: fallbackSupervisors,
      success: false,
      error: err.message
    };
  }
}
