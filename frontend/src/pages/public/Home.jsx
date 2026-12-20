import { LogIn, UserPlus, Store } from "lucide-react";
import { Link } from "react-router-dom";

function EntryOption({ to, icon: Icon, title, description, tone }) {
    const styles = tone === "teal"
        ? "border-teal-200 bg-teal-50 text-teal-800 hover:border-teal-400 hover:bg-teal-100"
        : tone === "blue"
            ? "border-blue-200 bg-blue-50 text-blue-800 hover:border-blue-400 hover:bg-blue-100"
            : "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400 hover:bg-amber-100";
    return <Link to={to} className={`group flex min-h-40 flex-col items-center justify-center rounded-3xl border-2 px-6 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl ${styles}`}>
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white shadow-sm"><Icon size={27} /></span>
        <span className="text-xl font-black tracking-tight">{title}</span>
        <span className="mt-1 text-xs font-semibold opacity-70">{description}</span>
    </Link>;
}

function Home() {
    return <main className="flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top_left,_#dff7f1,_transparent_38%),radial-gradient(circle_at_bottom_right,_#e6efff,_transparent_42%),_#f8fafc] px-5 py-10">
        <section className="w-full max-w-5xl">
            <div className="mb-12 text-center"><div className="flex items-center justify-center gap-6"><img src="/mva-trust-logo.png" alt="MVA Trust" className="h-14 w-auto object-contain sm:h-16" /><span className="h-12 w-px bg-slate-300" aria-hidden="true" /><img src="/ncpl-logo.png" alt="Nexcellent Consultancy Private Limited" className="h-14 w-auto max-w-[16rem] object-contain sm:h-16" /></div></div>
            <div className="grid gap-5 md:grid-cols-3">
                <EntryOption to="/login" icon={LogIn} title="Student Login" description="Already registered? Sign in" tone="teal" />
                <EntryOption to="/register" icon={UserPlus} title="Student Registration" description="Start your internship journey" tone="blue" />
                <EntryOption to="/cafe/login" icon={Store} title="Cafe Login" description="Assisted student registration" tone="amber" />
            </div>
        </section>
    </main>;
}

export default Home;
