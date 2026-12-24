import { useEffect, useState } from "react";
import { FileCheck2, Download, QrCode, ShieldCheck, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import { resolveApiUrl } from "../../services/api";
import { generateAcceptanceLetter, regenerateAcceptanceLetter, getMyDocuments } from "../../services/enrollmentService";

function Documents() {
  const userId = localStorage.getItem("userId");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const load = () => getMyDocuments(userId).then(r => setDocuments(r.data)).catch(e => toast.error(e.response?.data?.message || "Could not load documents")).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const download = (path) => window.open(resolveApiUrl(path), "_blank", "noopener,noreferrer");
  const acceptanceDoc = documents.find(d => d.type === "ACCEPTANCE_LETTER");
  const certificateDoc = documents.find(d => d.type === "CERTIFICATE");
  const acceptance = () => { setGenerating(true); generateAcceptanceLetter(userId).then(r => { toast.success("Acceptance letter PDF downloaded"); if (r.data?.downloadUrl) download(r.data.downloadUrl); load(); }).catch(e => toast.error(e.response?.data?.message || "Could not download acceptance letter")).finally(() => setGenerating(false)); };
  const regenerate = () => { setRegenerating(true); regenerateAcceptanceLetter(userId).then(r => { toast.success("Acceptance letter regenerated"); if (r.data?.downloadUrl) download(r.data.downloadUrl); load(); }).catch(e => toast.error(e.response?.data?.message || "Could not regenerate acceptance letter")).finally(() => setRegenerating(false)); };
  return <DashboardLayout><div className="space-y-5"><div className="rounded-2xl bg-slate-900 p-6 text-white"><p className="text-xs font-bold uppercase tracking-wider text-teal-300">Student documents</p><h1 className="mt-2 text-2xl font-bold">Acceptance letter & certificate</h1><p className="mt-2 max-w-2xl text-sm text-slate-300">Your QR verification records remain available for three months after the common internship completion date.</p></div>{loading ? <div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div> : <div className="grid gap-4 md:grid-cols-2"><div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><FileCheck2 className="text-teal-700" /><h2 className="mt-3 font-bold text-slate-900">Acceptance letter</h2><p className="mt-1 text-sm text-slate-500">Download the PDF with admin content and QR verification. A letterhead is optional.</p>{acceptanceDoc?.downloadUrl ? <DocActions doc={acceptanceDoc} download={download} label="Download acceptance letter" onRegenerate={regenerate} regenerating={regenerating} /> : <button onClick={acceptance} disabled={generating} className="mt-5 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{generating ? "Preparing PDF..." : "Download acceptance letter"}</button>}</div><div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><ShieldCheck className="text-indigo-700" /><h2 className="mt-3 font-bold text-slate-900">Completion certificate</h2><p className="mt-1 text-sm text-slate-500">This unlocks when admin starts the batch certificate generation after completion.</p>{certificateDoc ? <DocActions doc={certificateDoc} download={download} label="Download certificate" /> : <div className="mt-5 rounded-lg bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-500">Locked until the admin generates certificates</div>}</div></div>}</div></DashboardLayout>;
}
function DocActions({ doc, download, label = "Download PDF", onRegenerate, regenerating }) { return <div className="mt-5 flex flex-wrap gap-2"><button onClick={() => download(doc.downloadUrl)} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white"><Download size={14} />{label}</button>{onRegenerate && <button onClick={onRegenerate} disabled={regenerating} className="inline-flex items-center gap-2 rounded-lg border border-teal-200 px-3 py-2 text-xs font-bold text-teal-800 disabled:opacity-50">{regenerating ? "Regenerating..." : "Regenerate Acceptance letter"}</button>}<a href={doc.verificationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"><QrCode size={14} />Verify QR page</a></div>; }
export default Documents;
