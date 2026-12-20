import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

function Hero() {
    const navigate = useNavigate();

    return (
        <section className="bg-slate-50 border-b border-slate-200 py-10 md:py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
                {/* Text Content */}
                <div className="lg:col-span-6 space-y-5">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold">
                        <Sparkles size={12} />
                        <span>Empowering Student Careers</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                        Launch Your Career <br className="hidden sm:inline" />
                        <span className="text-blue-600">with Right Roles</span>
                    </h1>

                    <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-lg">
                        Explore thousands of internships, connect with verified recruiters, and manage your full application progress in a single unified dashboard.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                            onClick={() => navigate("/internships")}
                            className="btn-primary py-2.5 px-5 text-xs sm:text-sm font-semibold shadow-sm"
                        >
                            <span>Browse Internships</span>
                            <ArrowRight size={15} />
                        </button>
                        <button
                            onClick={() => navigate("/login")}
                            className="btn-secondary py-2.5 px-5 text-xs sm:text-sm font-semibold"
                        >
                            <span>Dashboard Access</span>
                        </button>
                    </div>
                </div>

                {/* Hero Graphic Focal Point */}
                <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                    {/* Background glow decorator */}
                    <div className="absolute inset-0 bg-blue-600/8 rounded-3xl blur-2xl -z-10 transform scale-95"></div>
                    <div className="relative w-full max-w-xl animate-float-slow">
                        <img
                            src="/hero_dashboard_mockup.png"
                            className="w-full h-auto rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-200/60 object-cover"
                            alt="InternSphere SaaS Dashboard UI Mockup"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;