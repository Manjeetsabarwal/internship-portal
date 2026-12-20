import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, GraduationCap, Lock, Mail, ShieldAlert } from "lucide-react";
import api from "../../services/api";

function InstructorLogin() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    function handleChange(event) {
        setFormData({ ...formData, [event.target.name]: event.target.value });
        setErrorMsg("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setErrorMsg("");

        try {
            const response = await api.post("/auth/login", formData);
            if (response.data.role !== "INSTRUCTOR") {
                setErrorMsg("Access denied. This portal is only for instructors.");
                return;
            }

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("userId", response.data.id);
            localStorage.setItem("fullName", response.data.fullName);
            localStorage.setItem("role", response.data.role);
            navigate("/instructor/dashboard");
        } catch (error) {
            setErrorMsg(error?.response?.data?.message || "Invalid instructor credentials.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-950 text-white">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center items-center gap-2">
                    <img src="/mva-trust-logo.png" alt="MVA Trust" className="h-8 w-auto object-contain bg-white rounded px-1" />
                    <img src="/ncpl-icon.png" alt="NCPL" className="h-9 w-9 rounded-lg bg-white object-contain p-1 shadow-sm" />
                    <span className="text-xl font-bold tracking-tight">NCPL + MVA Trust</span>
                    <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-slate-800 text-teal-300 border border-slate-700">Instructor</span>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight">Instructor Portal</h2>
                <p className="mt-2 text-center text-sm text-slate-400">Sign in to review and guide internship participants</p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-slate-900 py-8 px-4 border border-slate-800 rounded-2xl shadow-2xl sm:px-10">
                    {errorMsg && <div className="mb-4 p-3 bg-red-950/50 border border-red-950 text-red-300 text-sm rounded-lg flex items-center gap-2"><ShieldAlert size={16} className="text-red-400 shrink-0" />{errorMsg}</div>}
                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Instructor email
                            <div className="relative mt-1.5"><Mail size={16} className="absolute left-3 top-3 text-slate-500" /><input name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="instructor@example.org" className="block w-full pl-10 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm" /></div>
                        </label>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Password
                            <div className="relative mt-1.5"><Lock size={16} className="absolute left-3 top-3 text-slate-500" /><input name="password" type="password" required value={formData.password} onChange={handleChange} placeholder="••••••••" className="block w-full pl-10 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm" /></div>
                        </label>
                        <button type="submit" disabled={loading} className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 disabled:opacity-50 transition-all">{loading ? "Verifying..." : "Open Instructor Portal"}{!loading && <ArrowRight size={16} />}</button>
                    </form>
                    <div className="mt-6 flex justify-between text-xs font-medium"><Link to="/admin/login" className="text-slate-400 hover:text-white">Admin login</Link><Link to="/login" className="text-slate-400 hover:text-white">Student login</Link></div>
                </div>
            </div>
        </div>
    );
}

export default InstructorLogin;
