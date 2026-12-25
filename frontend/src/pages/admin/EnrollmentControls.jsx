import { useEffect, useState } from "react";
import { CalendarDays, CreditCard, Download, KeyRound, Plus, Save, Trash2, Zap } from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";
import { getColleges } from "../../services/enrollmentService";

function EnrollmentControls() {
    const [settings, setSettings] = useState({ applicationFeePaise: 0, razorpayMode: "SANDBOX", razorpayKeyId: "", razorpayKeySecret: "", sessionName: "2026-27", completionDate: "" });
    const [colleges, setColleges] = useState([]);
    const [collegeRules, setCollegeRules] = useState([]);
    const [masked, setMasked] = useState("");
    const [saving, setSaving] = useState(false);
    const [batch, setBatch] = useState(null);
    const [downloading, setDownloading] = useState("");

    useEffect(() => {
        Promise.all([api.get("/admin/enrollment-settings"), getColleges()])
            .then(([settingsResponse, collegesResponse]) => {
                const data = settingsResponse.data;
                setSettings(s => ({ ...s, ...data, applicationFeePaise: Number(data.applicationFeePaise || 0) / 100, razorpayKeyId: "", razorpayKeySecret: "" }));
                setMasked(data.razorpayKeyIdMasked || "");
                setColleges(Array.isArray(collegesResponse.data) ? collegesResponse.data : []);
                setCollegeRules(Object.entries(data.collegeFeeRules || {}).map(([college, feePaise]) => ({ college, fee: Number(feePaise || 0) / 100 })));
            })
            .catch(() => toast.error("Unable to load enrollment controls"));
    }, []);

    const change = e => setSettings({ ...settings, [e.target.name]: e.target.value });
    const addRule = () => setCollegeRules(rows => [...rows, { college: "", fee: "" }]);
    const updateRule = (index, field, value) => setCollegeRules(rows => rows.map((row, i) => i === index ? { ...row, [field]: value } : row));
    const removeRule = index => setCollegeRules(rows => rows.filter((_, i) => i !== index));

    const save = async () => {
        setSaving(true);
        try {
            const collegeFeeRules = {};
            collegeRules.forEach(row => {
                if (row.college && Number(row.fee) > 0) collegeFeeRules[row.college] = Math.round(Number(row.fee) * 100);
            });
            const response = await api.put("/admin/enrollment-settings", {
                ...settings,
                applicationFeePaise: Math.round(Number(settings.applicationFeePaise) * 100),
                collegeFeeRules
            });
            const saved = response.data || {};
            setSettings(current => ({
                ...current,
                ...saved,
                applicationFeePaise: Number(saved.applicationFeePaise || 0) / 100,
                razorpayKeyId: "",
                razorpayKeySecret: ""
            }));
            setCollegeRules(Object.entries(saved.collegeFeeRules || {}).map(([college, feePaise]) => ({
                college,
                fee: Number(feePaise || 0) / 100
            })));
            toast.success("Enrollment controls saved");
        } catch (e) {
            toast.error(e.response?.data?.message || "Could not save controls");
        } finally {
            setSaving(false);
        }
    };

    const generate = async () => {
        try {
            const r = await api.post("/admin/documents/certificates/generate");
            setBatch(r.data);
            toast.success("Certificate batch started");
            const timer = setInterval(async () => {
                const next = await api.get("/admin/documents/batches/" + r.data.batchId);
                setBatch(next.data);
                if (["COMPLETED", "FAILED"].includes(next.data.status)) clearInterval(timer);
            }, 1500);
        } catch (e) {
            toast.error(e.response?.data?.message || "Could not start batch");
        }
    };

    const downloadExcel = async (path, filename, label) => {
        setDownloading(label);
        try {
            const response = await api.get(path, { responseType: "blob" });
            const blob = new Blob([response.data], { type: response.headers["content-type"] || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            toast.success("Excel export downloaded");
        } catch (e) {
            toast.error(e.response?.data?.message || "Could not download Excel export");
        } finally {
            setDownloading("");
        }
    };

    return <AdminLayout>
        <div className="space-y-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-teal-700">Programme operations</p>
                <h1 className="mt-2 text-2xl font-black text-slate-950">Enrollment controls</h1>
                <p className="mt-2 text-sm text-slate-500">Configure the default fee, college-specific concessions, Razorpay mode and the common completion date.</p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="flex items-center gap-2 font-black text-slate-950"><CreditCard size={17} />Payment configuration</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <Field label="Default internship fee (INR)" name="applicationFeePaise" value={settings.applicationFeePaise} onChange={e => setSettings({ ...settings, applicationFeePaise: e.target.value })} />
                        <label className="text-xs font-bold text-slate-600">Mode<select name="razorpayMode" value={settings.razorpayMode} onChange={change} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"><option>SANDBOX</option><option>LIVE</option></select></label>
                        <Field label="Razorpay key ID" name="razorpayKeyId" value={settings.razorpayKeyId} onChange={change} placeholder={masked || "rzp_test_..."} />
                        <Field label="Razorpay key secret" name="razorpayKeySecret" type="password" value={settings.razorpayKeySecret} onChange={change} placeholder="Leave blank to keep saved secret" />
                    </div>
                    <button onClick={save} disabled={saving} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"><Save size={15} />{saving ? "Saving..." : "Save payment settings"}</button>
                    <p className="mt-3 text-xs text-slate-500"><KeyRound size={13} className="mr-1 inline" />Leave Razorpay fields blank to keep saved encrypted credentials unchanged.</p>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="flex items-center gap-2 font-black text-slate-950"><CalendarDays size={17} />Session lifecycle</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <Field label="Session name" name="sessionName" value={settings.sessionName} onChange={change} />
                        <Field label="Common internship completion date" name="completionDate" type="date" value={settings.completionDate || ""} onChange={change} />
                    </div>
                    <div className="mt-5 rounded-xl bg-teal-50 p-4 text-xs leading-5 text-teal-900">Certificates become available after the common completion date. Student records are retained for verification; access/document validity expires after three months.</div>
                </section>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div><h2 className="font-black text-slate-950">College-specific fees</h2><p className="mt-1 text-xs text-slate-500">Students from colleges listed here pay the custom amount; all other colleges use the default fee.</p></div>
                    <button type="button" onClick={addRule} className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-700 px-4 py-2.5 text-sm font-bold text-teal-800"><Plus size={15} />Add college price</button>
                </div>
                <div className="mt-4 space-y-3">
                    {collegeRules.map((row, index) => <div key={index + "-" + row.college} className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
                        <select value={row.college} onChange={e => updateRule(index, "college", e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm">
                            <option value="">Select college</option>
                            {colleges.map(college => <option key={college.id} value={college.name}>{college.name}</option>)}
                        </select>
                        <Field label="Custom fee (INR)" name={"college-fee-" + index} value={row.fee} onChange={e => updateRule(index, "fee", e.target.value)} />
                        <button type="button" onClick={() => removeRule(index)} className="self-end rounded-xl border border-red-200 p-3 text-red-600" title="Remove college price"><Trash2 size={16} /></button>
                    </div>)}
                    {collegeRules.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No college-specific fee configured yet.</p>}
                </div>
                <button onClick={save} disabled={saving} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"><Save size={15} />Save college fees</button>
            </section>

            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="flex items-center gap-2 font-black text-amber-950"><Zap size={17} />Registration exports and certificates</h2><p className="mt-1 text-xs text-amber-900">Cafe/seller tracking includes only paid, active registrations and is generated from the database on demand.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => downloadExcel("/admin/archive/students.xlsx", "student-archive.xlsx", "students")} disabled={Boolean(downloading)} className="inline-flex items-center gap-2 rounded-xl border border-amber-700 px-4 py-3 text-sm font-bold text-amber-950 disabled:opacity-50"><Download size={15} />{downloading === "students" ? "Preparing..." : "All students Excel"}</button><button type="button" onClick={() => downloadExcel("/admin/archive/cafe-registrations.xlsx", "cafe-registration-tracking.xlsx", "cafe")} disabled={Boolean(downloading)} className="inline-flex items-center gap-2 rounded-xl border border-amber-700 px-4 py-3 text-sm font-bold text-amber-950 disabled:opacity-50"><Download size={15} />{downloading === "cafe" ? "Preparing..." : "Cafe/seller Excel"}</button><button onClick={generate} className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-3 text-sm font-bold text-white"><Zap size={15} />Start certificate batch</button></div></div>
                {batch && <div className="mt-4 rounded-xl bg-white/70 p-3 text-xs font-bold text-amber-950">Batch #{batch.batchId}: {batch.status} · {batch.processed}/{batch.total} processed · {batch.succeeded} generated · {batch.failed} failed</div>}
            </section>
        </div>
    </AdminLayout>;
}

function Field({ label, name, value, onChange, type = "text", placeholder }) {
    return <label className="text-xs font-bold text-slate-600">{label}<input name={name} type={type} value={value ?? ""} onChange={onChange} placeholder={placeholder} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-50" /></label>;
}

export default EnrollmentControls;
