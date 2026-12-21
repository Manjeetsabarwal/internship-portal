import { useEffect, useState } from "react";
import { FileText, Info, Save, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

const initial = {
    mvaAcceptanceContent: "",
    ncplAcceptanceContent: "",
    mvaCertificateContent: "",
    ncplCertificateContent: "",
    letterheadTopGapPoints: 150,
};
const templateTypes = [
    { value: "mva", label: "MVA Trust letterhead" },
    { value: "ncpl", label: "NCPL letterhead" },
    { value: "mva-certificate", label: "MVA Trust certificate" },
    { value: "ncpl-certificate", label: "NCPL certificate" },
];
const variables = ["${studentName}", "${registrationNumber}", "${college}", "${organization}", "${topic}", "${referenceNumber}", "${letterNumber}", "${issueDate}", "${verificationUrl}"];

function DocumentTemplates() {
    const [settings, setSettings] = useState(initial);
    const [type, setType] = useState("mva");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        api.get("/admin/document-settings")
            .then(r => setSettings({ ...initial, ...r.data, letterheadTopGapPoints: r.data.letterheadTopGapPoints || 150 }))
            .catch(() => toast.error("Unable to load document settings"))
            .finally(() => setLoading(false));
    }, []);

    const save = async () => {
        setSaving(true);
        try {
            await api.put("/admin/document-settings", { ...settings, letterheadTopGapPoints: Number(settings.letterheadTopGapPoints) || 150 });
            toast.success("Prescribed letter format saved");
        } catch (e) {
            toast.error(e.response?.data?.message || "Could not save document settings");
        } finally { setSaving(false); }
    };

    const upload = async () => {
        if (!file) return;
        setUploading(true);
        const data = new FormData();
        data.append("file", file);
        try {
            await api.post(`/admin/documents/templates/${type}`, data, { headers: { "Content-Type": "multipart/form-data" } });
            toast.success(`${templateTypes.find(t => t.value === type)?.label} uploaded`);
            setFile(null);
        } catch (e) { toast.error(e.response?.data?.message || "Could not upload template"); }
        finally { setUploading(false); }
    };

    const field = (name, label, placeholder) => <label className="grid gap-1.5 text-xs font-bold text-slate-700"><span>{label}</span><textarea rows={7} value={settings[name] || ""} onChange={e => setSettings({ ...settings, [name]: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal leading-6 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-50" placeholder={placeholder} /></label>;
    if (loading) return <AdminLayout><div className="p-10 text-sm text-slate-500">Loading document settings...</div></AdminLayout>;

    return <AdminLayout><div className="space-y-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-teal-700">Prescribed university format</p>
            <h1 className="mt-2 text-2xl font-black text-slate-950">Acceptance letter setup</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">The PDF renderer follows the blank format: Letter No., Reference No., Date, To block, Dear Candidate, body, Thank You, Supervisor / Head of IPO and QR verification. Do not paste headings or student details into the body box.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 font-black text-slate-950"><FileText size={17} />Letter wording</h2><p className="mt-1 text-xs text-slate-500">Only the paragraph after “Dear Candidate,” is editable.</p></div><button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"><Save size={14} />{saving ? "Saving..." : "Save format"}</button></div>
                <div className="grid gap-5">{field("mvaAcceptanceContent", "MVA Trust acceptance body", "We are pleased to accept your application...\nOur Organization Satisfy all the requirement...")} {field("ncplAcceptanceContent", "NCPL acceptance body", "We are pleased to accept your application...")} </div>
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><label className="grid gap-1.5 text-xs font-bold text-amber-950">Top gap below letterhead (points)<input type="number" min="48" max="300" value={settings.letterheadTopGapPoints} onChange={e => setSettings({ ...settings, letterheadTopGapPoints: e.target.value })} className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2.5 text-sm font-normal" /></label><p className="mt-2 text-xs leading-5 text-amber-800">Default 150 points. Increase this if the first title overlaps the uploaded letterhead.</p></div>
            </section>
            <section className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-1 font-black text-slate-950">Signed A4 artwork</h2><p className="mb-5 text-xs leading-5 text-slate-500">Upload the exact A4 letterhead/certificate artwork. The selected artwork is placed as the full-page background.</p><label className="grid gap-1.5 text-xs font-bold text-slate-700">What are you uploading?<select value={type} onChange={e => setType(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal">{templateTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}</select></label><label className="mt-4 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 p-5 text-center text-sm font-bold text-slate-600 hover:border-teal-500 hover:bg-teal-50"><UploadCloud size={22} className="mb-2 text-teal-700" />{file ? file.name : "Choose signed/stamped A4 image"}<input type="file" accept="image/*" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} /></label><button onClick={upload} disabled={!file || uploading} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white disabled:opacity-40">{uploading ? "Uploading..." : "Upload selected artwork"}</button></div>
                <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><h2 className="flex items-center gap-2 font-black text-blue-950"><Info size={17} />Variables available in body</h2><p className="mt-2 text-xs leading-5 text-blue-900">Use only these where needed. Letter number and reference number are generated automatically in the prescribed format.</p><div className="mt-3 flex flex-wrap gap-2">{variables.map(v => <code key={v} className="rounded bg-white px-2 py-1 text-[11px] text-blue-800 shadow-sm">{v}</code>)}</div></div>
            </section>
        </div>
    </div></AdminLayout>;
}
export default DocumentTemplates;