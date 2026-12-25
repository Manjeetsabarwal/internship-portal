import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, CreditCard, LockKeyhole, Store, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { createEnrollmentOrder, createGoogleEnrollmentOrder, getColleges, getPrograms, getUniversities, reconcileEnrollmentPayment, verifyEnrollmentPayment } from "../../services/enrollmentService";

const initialForm = { fullName: "", email: "", password: "", phone: "", universityName: "", collegeName: "", academicCourse: "", department: "", semester: "", academicSession: "2026-27", rollNumber: "", universityRollNumber: "", consentLetterData: "", workMode: "HYBRID", programId: "", cafeName: "" };
const fallbackPrograms = [{ id: 1, provider: "MVA Trust", title: "Social Welfare Volunteer Internship Program" }, { id: 2, provider: "MVA Trust", title: "Bilingual Communication" }, { id: 3, provider: "NCPL", title: "NGO & Institutional Management" }, { id: 4, provider: "NCPL", title: "Corporate Administration / HR" }, { id: 5, provider: "NCPL", title: "Applied Digital Transformation, AI & Emerging Technology" }];
const fallbackUniversities = [{ id: 1, name: "Lalit Narayan Mithila University" }];
const PAYMENT_WAIT_MS = 5 * 60 * 1000;
const PAYMENT_POLL_INTERVAL_MS = 4000;
const formatCountdown = milliseconds => {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    return `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
};
const loadSavedPayment = () => {
    try {
        const saved = JSON.parse(localStorage.getItem("pendingEnrollmentPayment") || "null");
        if (!saved || (saved.savedAt && Date.now() - saved.savedAt >= 86400000)) return null;
        return { ...saved, deadlineAt: saved.deadlineAt || (saved.savedAt || Date.now()) + PAYMENT_WAIT_MS };
    } catch {
        return null;
    }
};

function Register() {
    const [params] = useSearchParams();
    const cafeMode = params.get("source") === "cafe";
    const navigate = useNavigate();
    const [form, setForm] = useState(initialForm);
    const [programs, setPrograms] = useState([]); const [universities, setUniversities] = useState([]); const [colleges, setColleges] = useState([]);
    const [otherUniversity, setOtherUniversity] = useState(false); const [otherCollege, setOtherCollege] = useState(false);
 const [loading, setLoading] = useState(true); const [paying, setPaying] = useState(false); const [error, setError] = useState(""); const [pendingPayment, setPendingPayment] = useState(loadSavedPayment); const [paymentRemainingMs, setPaymentRemainingMs] = useState(() => { const saved = loadSavedPayment(); return saved?.deadlineAt ? Math.max(0, saved.deadlineAt - Date.now()) : 0; }); const [paymentTimedOut, setPaymentTimedOut] = useState(() => { const saved = loadSavedPayment(); return Boolean(saved?.deadlineAt && Date.now() >= saved.deadlineAt); });
    useEffect(() => { Promise.allSettled([getPrograms(), getUniversities()]).then(([programResult, universityResult]) => { const programsOk = programResult.status === "fulfilled" && Array.isArray(programResult.value.data); const universitiesOk = universityResult.status === "fulfilled" && Array.isArray(universityResult.value.data); setPrograms(programsOk ? programResult.value.data : fallbackPrograms); setUniversities(universitiesOk ? universityResult.value.data : fallbackUniversities); if (!programsOk || !universitiesOk) setError("Some catalogue data is temporarily unavailable; fallback options are shown."); }).finally(() => setLoading(false)); }, []);
    useEffect(() => { if (!form.universityName || otherUniversity) { setColleges([]); return; } getColleges(form.universityName).then(r => setColleges(Array.isArray(r.data) ? r.data : [])).catch(() => setColleges([])); }, [form.universityName, otherUniversity]);
    const groupedPrograms = useMemo(() => programs.reduce((group, program) => { (group[program.provider] ||= []).push(program); return group; }, {}), [programs]);
    const change = e => { setForm(current => ({ ...current, [e.target.name]: e.target.value })); setError(""); };
    const savePendingPayment = payment => { const saved = { ...payment, deadlineAt: payment.deadlineAt || Date.now() + PAYMENT_WAIT_MS, savedAt: Date.now() }; localStorage.setItem("pendingEnrollmentPayment", JSON.stringify(saved)); setPendingPayment(saved); setPaymentTimedOut(saved.deadlineAt <= Date.now()); setPaymentRemainingMs(Math.max(0, saved.deadlineAt - Date.now())); };
    const clearPendingPayment = () => { localStorage.removeItem("pendingEnrollmentPayment"); setPendingPayment(null); };
    const activate = data => { clearPendingPayment(); localStorage.setItem("token", data.token); localStorage.setItem("userId", data.userId); localStorage.setItem("fullName", data.fullName); localStorage.setItem("role", data.role); toast.success("Payment verified. Your account is active."); navigate("/dashboard"); };
    const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
    const loadRazorpay = () => new Promise((resolve, reject) => { if (window.Razorpay) { resolve(); return; } const existing = document.querySelector('script[src*="checkout.razorpay.com"]'); if (existing) { existing.addEventListener("load", resolve, { once: true }); existing.addEventListener("error", () => reject(new Error("Razorpay checkout could not load on this device.")), { once: true }); return; } const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.async = true; script.onload = resolve; script.onerror = () => reject(new Error("Razorpay checkout could not load on this device.")); document.body.appendChild(script); });
    const reconcileWithRetry = async payment => { let lastError; for (const delay of [0, 1500, 3500, 7000]) { if (delay) await wait(delay); try { const result = await reconcileEnrollmentPayment({ registrationId: payment.registrationId, razorpayOrderId: payment.razorpayOrderId }); activate(result.data); return result.data; } catch (e) { lastError = e; } } throw lastError || new Error("Payment is still being captured. Please tap Verify payment again."); };
    const verifyOrReconcile = async payment => { try { const result = await verifyEnrollmentPayment(payment); activate(result.data); } catch (e) { await reconcileWithRetry(payment); } };
    useEffect(() => {
        if (!pendingPayment?.deadlineAt || paymentTimedOut) return undefined;
        const updateCountdown = () => {
            const remaining = Math.max(0, pendingPayment.deadlineAt - Date.now());
            setPaymentRemainingMs(remaining);
            if (remaining === 0) setPaymentTimedOut(true);
        };
        updateCountdown();
        const interval = window.setInterval(updateCountdown, 1000);
        const onVisibilityChange = () => { if (document.visibilityState === "visible") updateCountdown(); };
        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => { window.clearInterval(interval); document.removeEventListener("visibilitychange", onVisibilityChange); };
    }, [pendingPayment?.deadlineAt, paymentTimedOut]);
    useEffect(() => {
        if (!pendingPayment?.registrationId || !pendingPayment?.razorpayOrderId || paymentTimedOut) return undefined;
        let cancelled = false; let requestInFlight = false;
        const pollPayment = async () => {
            if (Date.now() >= pendingPayment.deadlineAt) { setPaymentRemainingMs(0); setPaymentTimedOut(true); return; }
            if (requestInFlight) return;
            requestInFlight = true;
            try {
                const result = await reconcileEnrollmentPayment({ registrationId: pendingPayment.registrationId, razorpayOrderId: pendingPayment.razorpayOrderId });
                if (!cancelled) activate(result.data);
            } catch {
                // A not-yet-captured payment is expected while the five-minute window is open.
            } finally {
                requestInFlight = false;
            }
        };
        pollPayment();
        const interval = window.setInterval(pollPayment, PAYMENT_POLL_INTERVAL_MS);
        const onVisibilityChange = () => { if (document.visibilityState === "visible") pollPayment(); };
        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => { cancelled = true; window.clearInterval(interval); document.removeEventListener("visibilitychange", onVisibilityChange); };
    }, [pendingPayment?.registrationId, pendingPayment?.razorpayOrderId, pendingPayment?.deadlineAt, paymentTimedOut]);
    const openCheckout = async order => { await loadRazorpay(); const paymentBase = { registrationId: order.data.registrationId, razorpayOrderId: order.data.orderId, deadlineAt: Date.now() + PAYMENT_WAIT_MS }; savePendingPayment(paymentBase); new window.Razorpay({ key: order.data.keyId, amount: order.data.amount, currency: order.data.currency, name: "NCPL - MVA Trust", description: cafeMode ? "Assisted internship registration" : "Internship programme registration", order_id: order.data.orderId, prefill: { name: form.fullName, email: form.email, contact: form.phone.replace(/\D/g, "").slice(-10) }, theme: { color: "#0f766e" }, retry: { enabled: true, max_count: 4 }, handler: async response => { const payment = { ...paymentBase, razorpayOrderId: response.razorpay_order_id || paymentBase.razorpayOrderId, razorpayPaymentId: response.razorpay_payment_id || "", razorpaySignature: response.razorpay_signature || "" }; savePendingPayment(payment); try { await verifyOrReconcile(payment); } catch (e) { setError(e.response?.data?.message || "Payment was successful but verification is still pending. We will keep checking for up to five minutes."); } finally { setPaying(false); } }, modal: { ondismiss: () => { setPaying(false); setError("Payment window closed. Your registration details are saved; payment confirmation will continue for up to five minutes."); } } }).open(); };
    const orderRequest = () => ({ ...form, programId: Number(form.programId), registrationSource: cafeMode ? "CAFE" : "STUDENT" });
    const retryTimedOutPayment = async () => {
        if (!pendingPayment) return;
        setError(""); setPaying(true);
        try {
            const result = await reconcileEnrollmentPayment({ registrationId: pendingPayment.registrationId, razorpayOrderId: pendingPayment.razorpayOrderId });
            activate(result.data);
        } catch {
            try {
                await openCheckout(await createEnrollmentOrder(orderRequest()));
            } catch (e) {
                setError(e.response?.data?.message || e.message || "Unable to restart payment. Your saved registration is still safe; please try again.");
                setPaying(false);
            }
        }
    };
    const submit = async e => { e.preventDefault(); setError(""); if (!form.programId || form.password.length < 8) { setError("Choose one internship topic and use a password of at least 8 characters."); return; } if (cafeMode && !form.cafeName.trim()) { setError("Enter the cafe name for assisted registration."); return; } setPaying(true); try { await openCheckout(await createEnrollmentOrder(orderRequest())); } catch (e) { clearPendingPayment(); setError(e.response?.data?.message || e.message || "Unable to start payment."); setPaying(false); } };
    const googleSignup = () => setError("Google sign-up is not configured for this deployment yet. Use email and password.");
    if (loading) return <div className="grid min-h-screen place-items-center bg-white text-sm text-slate-500">Loading registration form...</div>;
    const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-50";
    return <div className="min-h-screen w-full min-w-0 overflow-x-hidden bg-slate-50 px-4 py-8 sm:px-6"><div className="mx-auto max-w-4xl min-w-0"><div className="mb-7 text-center"><div className="mb-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4"><img src="/mva-trust-logo.png" alt="MVA Trust" className="h-10 w-auto max-w-[9rem] object-contain" /><img src="/ncpl-logo.png" alt="NCPL" className="h-10 w-auto max-w-[9rem] object-contain sm:max-w-[10rem]" /></div><div className={`mx-auto grid h-11 w-11 place-items-center rounded-2xl ${cafeMode ? "bg-amber-50 text-amber-700" : "bg-teal-50 text-teal-700"}`}>{cafeMode ? <Store size={22} /> : <UserRound size={22} />}</div><h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950">{cafeMode ? "Cafe-assisted registration" : "Student registration"}</h1><p className="mt-2 text-sm text-slate-500">{cafeMode ? "Complete the same student form and add your cafe name for commission tracking." : "Complete your academic profile, choose one topic, then pay securely."}</p></div>
        <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_16px_50px_rgba(15,23,42,0.06)] sm:p-8"><div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-teal-50 p-3 text-xs font-bold text-teal-800"><CheckCircle2 size={16} className="mb-1" />1. Student details</div><div className="rounded-2xl bg-slate-50 p-3 text-xs font-bold text-slate-600"><CheckCircle2 size={16} className="mb-1" />2. Academic details</div><div className="rounded-2xl bg-slate-50 p-3 text-xs font-bold text-slate-600"><CreditCard size={16} className="mb-1" />3. Secure payment</div></div>{error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}{pendingPayment && (paymentTimedOut ? <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><p className="font-bold">Payment time expired — your registration is saved</p><p className="mt-1 text-amber-900">Nothing was deleted. Your pending registration details remain safely stored, and you can retry payment without creating a duplicate student record.</p><button type="button" onClick={retryTimedOutPayment} disabled={paying} className="mt-3 w-full rounded-xl bg-amber-700 px-4 py-3 font-bold text-white disabled:opacity-50">{paying ? "Checking payment..." : "Retry payment"}</button></div> : <div className="mb-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950"><div className="flex items-center gap-4"><div className="relative grid h-28 w-28 shrink-0 place-items-center rounded-full p-2" style={{ background: `conic-gradient(#0f766e ${(paymentRemainingMs / PAYMENT_WAIT_MS) * 360}deg, #ccfbf1 0deg)` }}><div className="grid h-full w-full place-items-center rounded-full bg-teal-50 text-center"><span className="text-xl font-black tabular-nums text-teal-900">{formatCountdown(paymentRemainingMs)}</span><span className="text-[10px] font-bold uppercase tracking-wide text-teal-700">remaining</span></div></div><div><p className="font-bold">Confirming payment</p><p className="mt-1 text-teal-800">We are checking Razorpay continuously. Your account will be created only after the server confirms payment.</p><p className="mt-2 text-xs font-semibold text-teal-700">This confirmation window ends in five minutes.</p></div></div></div>)}
            <section><h2 className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">Student details</h2><div className="grid gap-4 md:grid-cols-2">{[["fullName","Full name","text"],["email","Email address","email"],["phone","Phone number","tel"],["password","Password (8+ characters)","password"]].map(([name,label,type]) => <label key={name} className="text-xs font-bold text-slate-600">{label}<input name={name} type={type} value={form[name]} onChange={change} required className={inputClass} /></label>)}{cafeMode && <label className="text-xs font-bold text-slate-600 md:col-span-2">Cafe name<input name="cafeName" value={form.cafeName} onChange={change} required placeholder="Enter the cafe that assisted this registration" className={inputClass} /></label>}</div></section>
            <section className="mt-8 border-t border-slate-100 pt-7"><h2 className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">Academic information</h2><div className="grid gap-4 md:grid-cols-2"><label className="text-xs font-bold text-slate-600">University<select value={otherUniversity ? "Other" : form.universityName} onChange={e => { if (e.target.value === "Other") { setOtherUniversity(true); setForm({ ...form, universityName: "" }); } else { setOtherUniversity(false); change({ target: { name: "universityName", value: e.target.value } }); } }} className={inputClass}><option value="">Select university</option>{universities.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}<option value="Other">Other</option></select>{otherUniversity && <input name="universityName" value={form.universityName} onChange={change} required placeholder="Enter university name" className={inputClass} />}</label><label className="text-xs font-bold text-slate-600">College{otherCollege || otherUniversity ? <input name="collegeName" value={form.collegeName} onChange={change} required placeholder="Enter college name" className={inputClass} /> : <select name="collegeName" value={form.collegeName} onChange={e => { if (e.target.value === "Other") { setOtherCollege(true); setForm({ ...form, collegeName: "" }); } else change(e); }} required className={inputClass}><option value="">Select college</option>{colleges.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}<option value="Other">Other</option></select>}</label><label className="text-xs font-bold text-slate-600">Academic course (what you study)<select name="academicCourse" value={form.academicCourse} onChange={change} required className={inputClass}><option value="">Select academic course</option><option>Bachelor of Science (B.Sc.)</option><option>Bachelor of Commerce (B.Com)</option><option>Bachelor of Arts (B.A.)</option></select></label>{[["department","Department / stream"],["semester","Current semester"],["academicSession","Academic session"],["rollNumber","College roll number"],["universityRollNumber","University roll number"]].map(([name,label]) => <label key={name} className="text-xs font-bold text-slate-600">{label}<input name={name} value={form[name]} onChange={change} required className={inputClass} /></label>)}</div></section>
            <section className="mt-8 border-t border-slate-100 pt-7"><h2 className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">Internship selection</h2><div className="grid gap-4 md:grid-cols-2"><label className="text-xs font-bold text-slate-600">Work mode<select name="workMode" value={form.workMode} onChange={change} className={inputClass}><option value="HYBRID">Hybrid</option><option value="REMOTE">Remote</option><option value="ONSITE">Onsite</option></select></label><label className="text-xs font-bold text-slate-600">One internship topic<select name="programId" value={form.programId} onChange={change} required className={inputClass}><option value="">Select one topic</option>{Object.entries(groupedPrograms).map(([provider,list]) => <optgroup key={provider} label={provider}>{list.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</optgroup>)}</select></label></div></section>
            <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row"><p className="flex items-center gap-2 text-xs text-slate-500"><LockKeyhole size={14} />Payment is verified server-side before activation.</p><button disabled={paying} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-50 sm:w-auto">{paying ? "Verifying payment..." : "Continue to payment"}<ArrowRight size={16} /></button></div><button type="button" onClick={googleSignup} className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Continue with Google</button>
        </form><p className="mt-5 text-center text-sm text-slate-500">Already enrolled? <Link className="font-bold text-teal-700" to="/login">Sign in</Link></p></div></div>;
}
export default Register;
