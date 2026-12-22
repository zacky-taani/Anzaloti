"use client";

import { useState, useEffect } from "react";
import {
  Building2,
  Plus,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Pencil,
  Power,
  ShieldCheck,
  Star,
  ExternalLink,
} from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

interface Branch {
  id: string;
  name: string;
  branchCode: string;
  address: string;
  city?: string;
  district?: string;
  phone: string;
  openingHours?: string;
  gpsLat: number;
  gpsLng: number;
  managerId?: string;
  isMain: boolean;
  isActive: boolean;
  createdAt: string;
}

const SOMALI_PRESET_LOCATIONS = [
  { name: "Bakaara Market (Hodan, Mogadishu)", lat: 2.0469, lng: 45.3182, city: "Mogadishu", district: "Hodan" },
  { name: "Hamar Weyne Old City (Mogadishu)", lat: 2.0336, lng: 45.3425, city: "Mogadishu", district: "Hamar Weyne" },
  { name: "Suuq Bacaad (Yaqshid, Mogadishu)", lat: 2.0621, lng: 45.3364, city: "Mogadishu", district: "Yaqshid" },
  { name: "KM4 Commercial District (Mogadishu)", lat: 2.0418, lng: 45.3155, city: "Mogadishu", district: "Wadajir" },
  { name: "Hargeisa Central Commercial Hub", lat: 9.5624, lng: 44.0770, city: "Hargeisa", district: "Central" },
  { name: "Garowe Commercial Avenue", lat: 8.4064, lng: 48.4845, city: "Garowe", district: "Central" },
];

export default function VendorBranchesPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [plan, setPlan] = useState<string>("Standard");
  const [limit, setLimit] = useState<number>(3);
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [canAddMore, setCanAddMore] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Mogadishu");
  const [district, setDistrict] = useState("");
  const [phone, setPhone] = useState("");
  const [openingHours, setOpeningHours] = useState("Sat - Thu: 08:00 - 21:00");
  const [gpsLat, setGpsLat] = useState<number>(2.0469);
  const [gpsLng, setGpsLng] = useState<number>(45.3182);
  const [isMain, setIsMain] = useState(false);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/vendor/branches");
      const data = await res.json();
      if (data.success) {
        setBranches(data.branches || []);
        setPlan(data.plan || "Standard");
        setLimit(data.limit || 3);
        setCurrentCount(data.currentCount || 0);
        setCanAddMore(data.canAddMore ?? true);
      }
    } catch (err) {
      console.error("Failed to load branches:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingBranch(null);
    setName("");
    setBranchCode("");
    setAddress("");
    setCity("Mogadishu");
    setDistrict("Hodan");
    setPhone("+252 61 ");
    setOpeningHours("Sat - Thu: 08:00 - 21:00");
    setGpsLat(2.0469);
    setGpsLng(45.3182);
    setIsMain(branches.length === 0);
    setFormError(null);
    setFormSuccess(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (b: Branch) => {
    setEditingBranch(b);
    setName(b.name);
    setBranchCode(b.branchCode);
    setAddress(b.address);
    setCity(b.city || "Mogadishu");
    setDistrict(b.district || "");
    setPhone(b.phone);
    setOpeningHours(b.openingHours || "Sat - Thu: 08:00 - 21:00");
    setGpsLat(b.gpsLat);
    setGpsLng(b.gpsLng);
    setIsMain(b.isMain);
    setFormError(null);
    setFormSuccess(null);
    setIsModalOpen(true);
  };

  const applyPreset = (preset: typeof SOMALI_PRESET_LOCATIONS[number]) => {
    setGpsLat(preset.lat);
    setGpsLng(preset.lng);
    setCity(preset.city);
    setDistrict(preset.district);
    if (!address) {
      setAddress(preset.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      const payload = {
        name,
        branchCode: branchCode || undefined,
        address,
        city,
        district,
        phone,
        openingHours,
        gpsLat: Number(gpsLat),
        gpsLng: Number(gpsLng),
        isMain,
      };

      const url = editingBranch
        ? `/api/vendor/branches/${editingBranch.id}`
        : "/api/vendor/branches";
      const method = editingBranch ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        setFormError(data.error || "Failed to save branch");
        return;
      }

      setFormSuccess(data.message);
      await fetchBranches();
      setTimeout(() => {
        setIsModalOpen(false);
      }, 900);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving branch";
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (branch: Branch) => {
    const action = branch.isActive ? "deactivate" : "reactivate";
    try {
      const res = await fetch(`/api/vendor/branches/${branch.id}/${action}`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        await fetchBranches();
      } else {
        alert(data.error || `Failed to ${action} branch`);
      }
    } catch (err) {
      console.error(`Failed to ${action} branch:`, err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Top Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
            {lang === "so" ? "Maamulka Laamaha & Xarumaha Gaarsiinta" : "Branch Management & Logistics Hubs"}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
            {lang === "so"
              ? "Habeey laamo badan oo dukaanka ah, maamul calaamadaha GPS ee gaarsiinta, lana soco xaaladda laan kasta."
              : "Setup multi-location stores, manage GPS pins for Anzaloti-Delivery, and control branch status."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchBranches}
            className="p-2.5 rounded-xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white transition shadow-xs"
            title={lang === "so" ? "Cusbooneysii" : "Refresh"}
          >
            <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </button>
          <button
            onClick={handleOpenAddModal}
            disabled={!canAddMore}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-sm transition ${
              canAddMore
                ? "bg-[#03045E] text-white hover:bg-[#020344]"
                : "bg-[#CCCBD0] dark:bg-[#242424] text-[#6B7280] dark:text-[#6B7280] cursor-not-allowed"
            }`}
          >
            <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
            <span>{lang === "so" ? "Ku Dar Laan Cusub" : "Add New Branch"}</span>
          </button>
        </div>
      </div>

      {/* Plan Usage Metric Banner */}
      <div className="p-5 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/20 flex items-center justify-center text-[#03045E] dark:text-[#E1EAFF]">
            <Building2 aria-hidden="true" className="w-[24px] h-[24px]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase tracking-wider">
                {lang === "so" ? "Qorshaha Dukaanka:" : "Store Subscription Tier:"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E1EAFF] dark:bg-[#03045E]/30 text-[#03045E] dark:text-[#E1EAFF] text-xs font-extrabold uppercase">
                {plan} {lang === "so" ? "Qorshaha" : "Plan"}
              </span>
            </div>
            <div className="text-lg font-black text-[#171717] dark:text-white mt-1">
              {lang === "so"
                ? `${currentCount} ka mid ah ${limit} Laamood ayaa Shaqaynaya`
                : `${currentCount} of ${limit} Branches Activated`}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex-1 max-w-xs">
          <div className="flex justify-between text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] mb-1.5">
            <span>{lang === "so" ? "Xaddiga La Isticmaalay" : "Quota Used"}</span>
            <span>{Math.round((currentCount / limit) * 100)}%</span>
          </div>
          <div className="w-full bg-[#F4F5F7] dark:bg-[#1E1E1E] h-2.5 rounded-full overflow-hidden border border-[#CCCBD0] dark:border-[#3D3D3D]">
            <div
              className={`h-full transition-all duration-500 ${
                currentCount >= limit ? "bg-[#FF4747]" : "bg-[#03045E]"
              }`}
              style={{ width: `${Math.min((currentCount / limit) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Branch List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {branches.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-2xl">
            <Building2 aria-hidden="true" className="w-[32px] h-[32px] text-[var(--text-muted)] mx-auto mb-3 opacity-40" />
            <h3 className="text-base font-bold text-[#171717] dark:text-white">
              {lang === "so" ? "Weli Ma Jirto Laan La Sameeyey" : "No Branches Configured Yet"}
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-1 max-w-sm mx-auto">
              {lang === "so"
                ? "Samee laantaada koowaad adoo gelinaya GPS-ka saxda ah si aad awood ugu yeelato qaybinta alaabta iyo gaarsiinta."
                : "Create your primary branch with GPS coordinates to unlock catalog stock allocation and customer dispatch."}
            </p>
            <button
              onClick={handleOpenAddModal}
              className="mt-4 px-5 py-2.5 bg-[#03045E] text-white rounded-xl text-xs font-bold shadow-xs hover:bg-[#020344] transition"
            >
              {lang === "so" ? "Ku Dar Laanta Koowaad" : "Add First Branch"}
            </button>
          </div>
        ) : (
          branches.map((b) => (
            <div
              key={b.id}
              className={`p-5 bg-white dark:bg-[#242424] border rounded-2xl shadow-xs transition flex flex-col justify-between ${
                b.isActive ? "border-[#CCCBD0] dark:border-[#3D3D3D]" : "border-[#CCCBD0] dark:border-[#3D3D3D] opacity-75 bg-[#F4F5F7] dark:bg-[#242424]"
              }`}
            >
              <div>
                {/* Branch Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-[#171717] dark:text-white">{b.name}</h3>
                      {b.isMain && (
                        <span className="px-2 py-0.5 rounded-md bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF] text-[10px] font-extrabold border border-[#E1EAFF] dark:border-[#03045E]/30 flex items-center gap-1">
                          <Star aria-hidden="true" className="w-[16px] h-[16px] fill-[#03045E]" />
                          {lang === "so" ? "Ugu Weyn" : "Main"}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#6B7280] dark:text-[#9A9FA5]">
                      {b.branchCode}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      b.isActive
                        ? "bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] text-[#34BF87]"
                        : "bg-[#F4F5F7] dark:bg-[#242424] text-[#6B7280] dark:text-[#6B7280]"
                    }`}
                  >
                    {b.isActive
                      ? (lang === "so" ? "Furan" : "Active")
                      : (lang === "so" ? "Xiran" : "Deactivated")}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-2 text-xs text-[#6B7280] dark:text-[#9A9FA5] my-3">
                  <div className="flex items-center gap-2">
                    <MapPin aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)] shrink-0" />
                    <span className="truncate">{b.address}, {b.city || "Mogadishu"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] shrink-0" />
                    <span>{b.phone}</span>
                  </div>
                  {b.openingHours && (
                    <div className="flex items-center gap-2">
                      <Clock aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)] shrink-0" />
                      <span>{b.openingHours}</span>
                    </div>
                  )}
                  <div className="p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-[#1E1E1E] text-[11px] font-mono flex items-center justify-between text-[#171717] dark:text-white">
                    <span>GPS: {b.gpsLat.toFixed(4)}, {b.gpsLng.toFixed(4)}</span>
                    <a
                      href={`https://www.google.com/maps?q=${b.gpsLat},${b.gpsLng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#03045E] font-bold flex items-center gap-0.5 hover:underline"
                    >
                      {lang === "so" ? "Khariidada" : "Map"} <ExternalLink aria-hidden="true" className="w-[16px] h-[16px]" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-[#CCCBD0] dark:border-[#3D3D3D] flex items-center justify-between mt-2">
                <button
                  onClick={() => handleOpenEditModal(b)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] transition"
                >
                  <Pencil aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>{lang === "so" ? "Wax Ka Beddel" : "Edit"}</span>
                </button>

                <button
                  onClick={() => handleToggleActive(b)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    b.isActive
                      ? "text-[#FF4747] hover:bg-[rgba(255,71,71,0.12)] dark:hover:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40"
                      : "text-[#34BF87] hover:bg-[rgba(52,191,135,0.12)] dark:hover:bg-[#152A20] border border-[#34BF87]/30 dark:border-[#34BF87]/40"
                  }`}
                  title={b.isActive ? (lang === "so" ? "Xir laantan" : "Deactivate branch checkouts") : (lang === "so" ? "Fur laantan" : "Reactivate branch")}
                >
                  <Power aria-hidden="true" className="w-[16px] h-[16px]" />
                  <span>
                    {b.isActive
                      ? (lang === "so" ? "Xir Laanta" : "Deactivate")
                      : (lang === "so" ? "Dib u Fur" : "Reactivate")}
                  </span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Branch Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#242424] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#CCCBD0] dark:border-[#3D3D3D] max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-[#171717] dark:text-white">
              {editingBranch
                ? (lang === "so" ? `Wax Ka Beddel Laanta: ${editingBranch.name}` : `Edit Branch: ${editingBranch.name}`)
                : (lang === "so" ? "Samee Laan Cusub" : "Create New Branch")}
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-1">
              {lang === "so"
                ? "Barta GPS-ka ee saxda ah ayaa muhiim u ah xisaabinta gaarsiinta Anzaloti-Delivery."
                : "Accurate GPS coordinates are required for Anzaloti-Delivery pickup calculations."}
            </p>

            {formError && (
              <div className="p-3 my-3 rounded-xl bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747] text-xs flex items-center gap-2">
                <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 my-3 rounded-xl bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] border border-[#34BF87]/30 dark:border-[#34BF87]/40 text-[#34BF87] text-xs flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                  {lang === "so" ? "Magaca Laanta *" : "Branch Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === "so" ? "Tusaale: Bakhaar Weyne Bakaaro" : "e.g. Bakaara Central Store"}
                  className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                    {lang === "so" ? "Magaalada *" : "City *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mogadishu"
                    className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                    {lang === "so" ? "Degmada" : "District"}
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Hodan"
                    className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                  {lang === "so" ? "Cinwaanka & Goobta Caan Ka ah *" : "Street Address & Landmarks *"}
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={lang === "so" ? "Tusaale: Wadada Wadnaha, Kasoo horjeedka Masjidka" : "e.g. Wadada Wadnaha, Kasoo horjeedka Masjidka"}
                  className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                    {lang === "so" ? "Taleefanka Laanta *" : "Branch Phone *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+252 61 500 1122"
                    className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                    {lang === "so" ? "Koodhka Gaarka ah (Ikhtiyaari)" : "Custom Code (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={branchCode}
                    onChange={(e) => setBranchCode(e.target.value)}
                    placeholder="e.g. BKR-01"
                    className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  />
                </div>
              </div>

              {/* GPS Presets & Coordinates */}
              <div className="p-4 bg-[#F4F5F7] dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#171717] dark:text-white uppercase flex items-center gap-1.5">
                    <MapPin aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                    {lang === "so" ? "Barta GPS-ka (Qasab ah)" : "Mandatory GPS Coordinates"}
                  </span>
                  <span className="text-[10px] font-bold text-[#03045E]">
                    {lang === "so" ? "Goobaha Diyaarka ah" : "Quick Pin Presets"}
                  </span>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {SOMALI_PRESET_LOCATIONS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="text-[10px] px-2 py-1 rounded-md bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white font-semibold hover:border-[#03045E] hover:text-[#03045E] transition"
                    >
                      {preset.name.split(" ")[0]}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5] mb-1">
                      {lang === "so" ? "Loolka Latitude (°N) *" : "Latitude (°N) *"}
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={gpsLat}
                      onChange={(e) => setGpsLat(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 px-3 text-xs bg-white dark:bg-[#242424] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-lg outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5] mb-1">
                      {lang === "so" ? "Dhiggaha Longitude (°E) *" : "Longitude (°E) *"}
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={gpsLng}
                      onChange={(e) => setGpsLng(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 px-3 text-xs bg-white dark:bg-[#242424] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-lg outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                  {lang === "so" ? "Saacadaha Shaqada" : "Opening Hours"}
                </label>
                <input
                  type="text"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  placeholder="Sat - Thu: 08:00 - 21:00"
                  className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isMainCheck"
                  checked={isMain}
                  onChange={(e) => setIsMain(e.target.checked)}
                  className="w-4 h-4 rounded text-[#03045E] focus:ring-[#03045E]"
                />
                <label htmlFor="isMainCheck" className="text-xs font-semibold text-[#171717] dark:text-white">
                  {lang === "so" ? "U qoondee laanta koowaad (Xarunta Weyn)" : "Designate as primary/main branch"}
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#CCCBD0] dark:border-[#3D3D3D]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white"
                >
                  {lang === "so" ? "Jooji" : "Cancel"}
                </button>
                <button aria-label={editingBranch ? (lang === "so" ? "Keydi Isbeddelka" : "Save Changes") : (lang === "so" ? "Samee Laanta" : "Create Branch")}
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold shadow-sm hover:bg-[#020344] transition flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" />
                  ) : (
                    <span>
                      {editingBranch
                        ? (lang === "so" ? "Keydi Isbeddelka" : "Save Changes")
                        : (lang === "so" ? "Samee Laanta" : "Create Branch")}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
