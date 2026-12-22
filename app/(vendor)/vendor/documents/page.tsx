"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText, AlertTriangle, CheckCircle2, Clock, Upload, RefreshCw, X, Eye,
  CalendarDays,
  CircleCheck,
  ClipboardList,
} from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

interface ExtraDocRequest {
  id: string;
  reason: string;
  deadline: string;
  submittedAt: string | null;
  status: string; // "Pending" | "Fulfilled" | "Overdue"
  createdAt: string;
}

function DeadlineCountdown({ deadline, status, lang }: { deadline: string; status: string; lang: "en" | "so" }) {
  const [remaining, setRemaining] = useState("");

  useEffect(() => {
    if (status !== "Pending") return;
    const update = () => {
      const diff = new Date(deadline).getTime() - Date.now();
      if (diff <= 0) {
        setRemaining(lang === "so" ? "Waqtigii wuu dhacay" : "Expired");
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      if (days > 0) setRemaining(lang === "so" ? `${days}b ${hours}s ayaa haray` : `${days}d ${hours}h remaining`);
      else if (hours > 0) setRemaining(lang === "so" ? `${hours}s ${mins}d ayaa haray` : `${hours}h ${mins}m remaining`);
      else setRemaining(lang === "so" ? `${mins}d ayaa haray` : `${mins}m remaining`);
    };
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, [deadline, status, lang]);

  if (status !== "Pending") return null;
  const isUrgent = new Date(deadline).getTime() - Date.now() < 24 * 60 * 60 * 1000;

  return (
    <span className={`text-xs font-bold flex items-center gap-1 ${isUrgent ? "text-[#FF4747]" : "text-[#FE974A]"}`}>
      <Clock aria-hidden="true" className="w-[16px] h-[16px]" />
      {remaining}
    </span>
  );
}

export default function VendorDocumentsPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [requests, setRequests] = useState<ExtraDocRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ExtraDocRequest | null>(null);
  const [uploadFiles, setUploadFiles] = useState<{
    type: string;
    fileUrl: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/vendor/documents");
      const data = await res.json();
      if (data.success) {
        setRequests(data.requests);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const addFileEntry = () => {
    setUploadFiles((prev) => [...prev, { type: "TradeLicense", fileUrl: "", fileName: "", fileSize: 0, mimeType: "" }]);
  };

  const removeFileEntry = (idx: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const uploadDocument = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setSubmitMsg(null);
    const body = new FormData();
    body.append("file", file);
    body.append("documentType", uploadFiles[idx].type);
    try {
      const response = await fetch("/api/uploads/kyc", { method: "POST", body });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setSubmitMsg({ type: "error", text: result.error || (lang === "so" ? "Soo gelinta dukumentigu way fashilantay." : "Document upload failed.") });
        return;
      }
      setUploadFiles((prev) => prev.map((entry, index) => index === idx
        ? { ...entry, fileUrl: result.fileUrl, fileName: result.fileName, fileSize: result.fileSize, mimeType: result.mimeType }
        : entry));
    } catch {
      setSubmitMsg({ type: "error", text: lang === "so" ? "Khalad shabakadeed intii dukumentiga la soo gelinayay." : "Network error while uploading the document." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitDocs = async () => {
    if (!selectedRequest) return;
    if (uploading || uploadFiles.length === 0 || uploadFiles.some((file) => !file.fileUrl)) {
      setSubmitMsg({ type: "error", text: lang === "so" ? "Fadlan soo geli dukumenti kasta ka hor inta aadan gudbin." : "Upload every document before submitting." });
      return;
    }

    setSubmitting(true);
    setSubmitMsg(null);

    try {
      const res = await fetch("/api/vendor/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          extraDocRequestId: selectedRequest.id,
          documents: uploadFiles.map((f) => ({
            documentType: f.type,
            fileUrl: f.fileUrl,
            fileName: f.fileName,
            fileSize: f.fileSize,
            mimeType: f.mimeType,
          })),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSubmitMsg({ type: "success", text: data.message });
        setTimeout(() => {
          setSelectedRequest(null);
          setUploadFiles([]);
          fetchRequests();
        }, 1500);
      } else {
        setSubmitMsg({ type: "error", text: data.error });
      }
    } catch {
      setSubmitMsg({ type: "error", text: lang === "so" ? "Khalad shabakadeed. Fadlan mar kale isku day." : "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = requests.filter((r) => r.status === "Pending").length;
  const overdueCount = requests.filter((r) => r.status === "Overdue").length;

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
            {lang === "so" ? "Codsiyada Dukumentiyada KYC" : "KYC Document Requests"}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
            {lang === "so"
              ? "Soo gudbi dukumentiyada maamulku codsaday si loo xaqiijiyo dukaankaaga."
              : "Submit requested compliance documents to support your shop verification."}
          </p>
        </div>
        <button
          onClick={fetchRequests}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#171717] dark:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#242424] transition shadow-sm self-start"
        >
          <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          {lang === "so" ? "Cusbooneysii" : "Refresh"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase mb-2">
            {lang === "so" ? "Wadarta Codsiyada" : "Total Requests"}
          </div>
          <div className="text-3xl font-black text-[#171717] dark:text-white">{requests.length}</div>
        </div>
        <div className="p-5 bg-[rgba(254,151,74,0.12)] dark:bg-[#2A2219] border border-[#FE974A]/30 dark:border-[#FE974A]/40 rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#FE974A] uppercase mb-2">
            {lang === "so" ? "Sugaya Ficil" : "Pending Action"}
          </div>
          <div className="text-3xl font-black text-[#FE974A]">{pendingCount}</div>
        </div>
        <div className="p-5 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 rounded-[18px] shadow-sm">
          <div className="text-xs font-bold text-[#FF4747] uppercase mb-2">
            {lang === "so" ? "Waqtigu Dhaafay" : "Overdue"}
          </div>
          <div className="text-3xl font-black text-[#FF4747]">{overdueCount}</div>
        </div>
      </div>

      {/* Document Requests List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <RefreshCw aria-hidden="true" className="w-[24px] h-[24px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-[18px] p-12 text-center">
          <CheckCircle2 aria-hidden="true" className="w-[32px] h-[32px] text-[#34BF87] mx-auto mb-4" />
          <h3 className="font-bold text-[#171717] dark:text-white">
            {lang === "so" ? "Ma jiraan codsiyo dukumentiyo ah" : "No document requests"}
          </h3>
          <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
            {lang === "so" ? "Koontadaadu ma laha wax codsiyo shuruuc ah oo furan." : "Your account has no pending compliance requests."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const deadlineDate = new Date(req.deadline);
            const isOverdue = req.status === "Overdue" || (req.status === "Pending" && deadlineDate < new Date());

            return (
              <div
                key={req.id}
                className={`bg-white dark:bg-[#1E1E1E] border rounded-[18px] p-6 shadow-sm transition ${
                  req.status === "Fulfilled"
                    ? "border-[#34BF87]"
                    : isOverdue
                    ? "border-[#FF4747]"
                    : "border-[#FE974A]"
                }`}
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {req.status === "Fulfilled" ? (
                        <CheckCircle2 aria-hidden="true" className="w-[20px] h-[20px] text-[#34BF87] shrink-0" />
                      ) : isOverdue ? (
                        <AlertTriangle aria-hidden="true" className="w-[20px] h-[20px] text-[#FF4747] shrink-0" />
                      ) : (
                        <FileText aria-hidden="true" className="w-[20px] h-[20px] text-[#FE974A] shrink-0" />
                      )}
                      <span
                        className={`text-xs font-black uppercase px-2 py-0.5 rounded-full ${
                          req.status === "Fulfilled"
                            ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]"
                            : isOverdue
                            ? "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
                            : "bg-[rgba(254,151,74,0.12)] text-[#FE974A]"
                        }`}
                      >
                        {req.status === "Overdue" || isOverdue
                          ? (lang === "so" ? "Waqtigu Dhaafay" : "Overdue")
                          : (req.status === "Fulfilled"
                            ? (lang === "so" ? "La Fuliyey" : "Fulfilled")
                            : (lang === "so" ? "Sugaya" : "Pending"))}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#171717] dark:text-white mb-1">
                      {lang === "so" ? "Sababta: " : "Reason: "}{req.reason}
                    </p>
                    <div className="text-xs text-[#6B7280] dark:text-[#9A9FA5] flex flex-wrap gap-4 mt-2">
                      <span>
                        <CalendarDays size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {lang === "so" ? "Waqtiga kama dambaysta ah: " : "Deadline: "}
                        <strong>
                          {deadlineDate.toLocaleDateString(lang === "so" ? "so-SO" : "en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </strong>
                      </span>
                      {req.submittedAt && (
                        <span>
                          <CircleCheck size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {lang === "so" ? "La gudbiyey: " : "Submitted: "}
                          {new Date(req.submittedAt).toLocaleDateString(lang === "so" ? "so-SO" : "en-GB")}
                        </span>
                      )}
                    </div>
                    <div className="mt-2">
                      <DeadlineCountdown deadline={req.deadline} status={req.status} lang={lang} />
                    </div>
                  </div>

                  {req.status === "Pending" && (
                    <button
                      onClick={() => {
                        setSelectedRequest(req);
                        setUploadFiles([{ type: "TradeLicense", fileUrl: "", fileName: "", fileSize: 0, mimeType: "" }]);
                        setSubmitMsg(null);
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition shrink-0"
                    >
                      <Upload aria-hidden="true" className="w-[16px] h-[16px]" />
                      {lang === "so" ? "Soo Geli Dukumentiyo" : "Upload Documents"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-[#171717]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-[24px] max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#CCCBD0] dark:border-[#3D3D3D]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-[#171717] dark:text-white">
                {lang === "so" ? "Soo Geli Dukumentiyada Loo Baahan Yahay" : "Upload Required Documents"}
              </h3>
              <button aria-label="Close upload dialog"
                onClick={() => { setSelectedRequest(null); setUploadFiles([]); }}
                className="p-1.5 rounded-lg hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D]"
              >
                <X aria-hidden="true" className="w-[16px] h-[16px] text-[var(--text-muted)]" />
              </button>
            </div>

            <div className="p-3 bg-[rgba(254,151,74,0.12)] dark:bg-[#2A2219] border border-[#FE974A]/30 dark:border-[#FE974A]/40 rounded-xl mb-5 text-xs text-[#FE974A] font-semibold">
              <ClipboardList size={16} aria-hidden="true" className="inline-block align-text-bottom" /> {selectedRequest.reason}
            </div>

            <div className="space-y-3 mb-5">
              {uploadFiles.map((file, idx) => (
                <div key={idx} className="p-3 bg-[#F4F5F7] dark:bg-[#242424] rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#171717] dark:text-white">
                      {lang === "so" ? `Dukumenti ${idx + 1}` : `Document ${idx + 1}`}
                    </label>
                    {uploadFiles.length > 1 && (
                      <button aria-label="Remove file"
                        onClick={() => removeFileEntry(idx)}
                        className="p-1 rounded hover:bg-[rgba(255,71,71,0.12)] dark:hover:bg-[rgba(255,71,71,0.12)]"
                      >
                        <X aria-hidden="true" className="w-[16px] h-[16px] text-[#FF4747]" />
                      </button>
                    )}
                  </div>
                  <select
                    value={file.type}
                    onChange={(e) => setUploadFiles((prev) => prev.map((entry, index) => index === idx ? { ...entry, type: e.target.value } : entry))}
                    className="w-full h-9 px-3 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-lg outline-none"
                  >
                    <option value="TradeLicense">{lang === "so" ? "Shatiga Ganacsiga" : "Trade License"}</option>
                    <option value="NationalId">{lang === "so" ? "Aqoonsiga Qaranka" : "National ID"}</option>
                    <option value="Passport">{lang === "so" ? "Baasaboor" : "Passport"}</option>
                    <option value="ProofOfAddress">{lang === "so" ? "Caddeynta Goobta / Cinwaanka" : "Proof of Address"}</option>
                    <option value="Other">{lang === "so" ? "Kale" : "Other"}</option>
                  </select>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                    onChange={(e) => uploadDocument(idx, e.target.files?.[0])}
                    disabled={uploading}
                    className="w-full text-xs text-[#171717] dark:text-white"
                  />
                  {file.fileName && <p className="text-xs text-[#34BF87]">{file.fileName} {lang === "so" ? "waa la soo geliyey" : "uploaded"}</p>}
                </div>
              ))}
            </div>

            <button
              onClick={addFileEntry}
              className="w-full py-2 border border-dashed border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:border-[#03045E] hover:text-[#03045E] transition mb-4"
            >
              {lang === "so" ? "+ Ku Dar Dukumenti Kale" : "+ Add Another Document"}
            </button>

            {submitMsg && (
              <div className={`p-3 rounded-xl text-xs mb-4 ${
                submitMsg.type === "success" ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
              }`}>
                {submitMsg.text}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setSelectedRequest(null); setUploadFiles([]); }}
                className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5]"
              >
                {lang === "so" ? "Jooji" : "Cancel"}
              </button>
              <button
                onClick={handleSubmitDocs}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold hover:bg-[#020344] transition disabled:opacity-60"
              >
                {submitting ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <Upload aria-hidden="true" className="w-[16px] h-[16px]" />}
                {lang === "so" ? "Gudbi Dukumentiyada" : "Submit Documents"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
