import { ArrowRight, LogIn, Store, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";

const choices = [
    { to: "/login", icon: LogIn, eyebrow: "Already enrolled", title: "Student Login", copy: "Open your internship dashboard", tone: "blue" },
    { to: "/register", icon: UserPlus, eyebrow: "Start here", title: "Student Registration", copy: "Choose one topic and register", tone: "teal" },
    { to: "/register?source=cafe", icon: Store, eyebrow: "Assisted registration", title: "Cafe Login", copy: "Register students on behalf of your cafe", tone: "amber" },
];

function Home() {
    return (
        <main className="min-h-screen bg-white px-5 py-8 text-slate-900 sm:px-10 sm:py-12">
            <section className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col justify-center">
                <div className="mb-10 flex flex-col items-center gap-5 text-center">
                    <div className="flex items-center justify-center gap-5 sm:gap-8">
                        <img src="/mva-trust-logo.png" alt="Manglam Vidya Aham Public Charitable Trust" className="h-14 w-auto max-w-[15rem] object-contain sm:h-20" />
                        <span className="h-14 w-px bg-slate-200" aria-hidden="true" />
                        <img src="/ncpl-logo.png" alt="Nexcellent Consultancy Private Limited" className="h-14 w-auto max-w-[16rem] object-contain sm:h-20" />
                    </div>
                    <div className="max-w-2xl">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">NCPL · MVA Trust internship programme</p>
                        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">Your internship journey starts here.</h1>
                        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">Choose the way you want to access the portal. The registration process is simple, secure and payment verified.</p>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {choices.map(({ to, icon: Icon, eyebrow, title, copy, tone }) => (
                        <Link key={to} to={to} className={`group relative overflow-hidden rounded-3xl border bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.07)] transition hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(15,23,42,0.13)] ${tone === "teal" ? "border-teal-200" : tone === "amber" ? "border-amber-200" : "border-blue-200"}`}>
                            <div className={`mb-9 grid h-14 w-14 place-items-center rounded-2xl ${tone === "teal" ? "bg-teal-50 text-teal-700" : tone === "amber" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"}`}><Icon size={25} /></div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{eyebrow}</p>
                            <h2 className="mt-2 text-xl font-extrabold text-slate-950">{title}</h2>
                            <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{copy}</p>
                            <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-slate-900">Continue <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
                        </Link>
                    ))}
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs font-semibold text-slate-400">
                    <span>Payment verified</span><span>QR-verifiable documents</span><span>Three-month document validity</span>
                </div>
            </section>
        </main>
    );
}

export default Home;
