import { useState } from "react";
import { ArrowLeft, KeyRound, Mail, Phone, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function RecoverPassword() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", phone: "", rollNumber: "", universityRollNumber: "", newPassword: "", confirmPassword: "" });
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    const submit = async event => {
        event.preventDefault(); setMessage(""); setError("");
        if (!form.email && !form.phone) return setError("Enter your registered email or phone number.");
        if (!form.rollNumber && !form.universityRollNumber) return setError("Enter your college roll number or university roll number.");
        if (form.newPassword.length < 8) return setError("New password must be at least 8 characters.");
        if (form.newPassword !== form.confirmPassword) return setError("Passwords do not match.");
        setLoading(true);
        try {
            const { data } = await api.post("/auth/reset-password", form);
            setMessage(data.message); setTimeout(() => navigate("/login"), 1200);
        } catch (e) { setError(e.response?.data?.message || "Unable to reset password. Please check your details."); }
        finally { setLoading(false); }
    };
    const field = (name, label, placeholder, icon, type = "text") => { const Icon = icon; return <label className="block text-sm font-semibold text-zinc-700">{label}<div className="relative mt-1.5"><Icon className="absolute left-3 top-3 text-zinc-400" size={18} /><input name={name} type={type} value={form[name]} onChange={update} placeholder={placeholder} className="w-full rounded-lg border border-zinc-300 py-2.5 pl-10 pr-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-200" /></div></label>; };
    return <div className="min-h-screen bg-zinc-50/50 px-4 py-12 text-zinc-900"><div className="mx-auto max-w-xl"><div className="text-center"><div className="flex items-center justify-center gap-2"><img src="/mva-trust-logo.png" alt="MVA Trust" className="h-8 w-auto" /><img src="/ncpl-logo.png" alt="NCPL" className="h-10 w-auto max-w-[12rem]" /></div><h1 className="mt-7 text-3xl font-extrabold tracking-tight">Recover student password</h1><p className="mt-2 text-sm text-zinc-600">Use your registered email or phone, plus your college or university roll number.</p></div><div className="mt-8 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm sm:p-10">{error && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}{message && <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}<form onSubmit={submit} className="space-y-5">{field("email", "Email address", "you@example.com", Mail, "email")}{field("phone", "Phone number", "9876543210", Phone)}<div className="grid gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2">{field("rollNumber", "College roll number", "Your college roll number", ShieldCheck)}{field("universityRollNumber", "University roll number", "Your university roll number", ShieldCheck)}</div><div className="border-t border-zinc-100 pt-5">{field("newPassword", "New password", "At least 8 characters", KeyRound, "password")}</div>{field("confirmPassword", "Confirm new password", "Re-enter your new password", KeyRound, "password")}<button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:opacity-50">{loading ? "Resetting password..." : "Reset password"}</button></form><Link to="/login" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-zinc-700 hover:text-zinc-950"><ArrowLeft size={16} />Back to student login</Link></div></div></div>;
}

export default RecoverPassword;
