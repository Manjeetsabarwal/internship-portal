import { useEffect, useState } from "react";
import { Download, FileCheck2, Loader2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../services/api";
import { generateAcceptanceLetter, getMyDocuments } from "../../services/enrollmentService";

function AcceptanceLetterCTA() {
    const userId = localStorage.getItem("userId");
    const navigate = useNavigate();
    const [document, setDocument] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    useEffect(() => { getMyDocuments(userId).then(r => setDocument(r.data.find(item => item.type === "ACCEPTANCE_LETTER"))).catch(() => {}).finally(() => setLoading(false)); }, [userId]);
    const download = path => window.open(`${API_BASE_URL}${path.replace(/^\/api/, "")}`, "_blank", "noopener,noreferrer");
    const handleDownload = () => {
        if (document?.downloadUrl) return download(document.downloadUrl);
        setGenerating(true);
        generateAcceptanceLetter(userId).then(r => { toast.success("Acceptance letter PDF downloaded"); if (r.data?.downloadUrl) { setDocument(r.data); download(r.data.downloadUrl); } }).catch(e => toast.error(e.response?.data?.message || "Could not download acceptance letter")).finally(() => setGenerating(false));
    };
    return <section className="relative overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-700 to-cyan-700 p-5 text-white shadow-sm sm:p-6"><div className="absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/10" /><div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-100">Your first step</p><h2 className="mt-1 text-xl font-extrabold">Download your acceptance letter</h2><p className="mt-1 max-w-xl text-sm text-teal-50">Keep your official internship acceptance letter handy. It includes your programme details and QR verification.</p></div><button onClick={handleDownload} disabled={loading || generating} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-teal-800 shadow-sm transition hover:bg-teal-50 disabled:opacity-70">{generating ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}{generating ? "Preparing PDF..." : "Download acceptance letter"}<ArrowRight size={16} /></button></div><div className="relative mt-4 flex items-center gap-2 text-xs font-semibold text-teal-100"><FileCheck2 size={15} />{loading ? "Checking your document..." : document ? "Ready to download" : "We will prepare it now"}</div></section>;
}

export default AcceptanceLetterCTA;
