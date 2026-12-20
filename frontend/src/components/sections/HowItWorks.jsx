import { UserPlus, UserCheck, Send, CheckCircle } from "lucide-react";

function HowItWorks() {
    const steps = [
        { title: "Register Profile", desc: "Create your student dashboard credentials", icon: UserPlus },
        { title: "Attach Resume", desc: "List your skill sets and academic credentials", icon: UserCheck },
        { title: "Apply Roles", desc: "Send applications with compatibility audits", icon: Send },
        { title: "Get Placed", desc: "Change status directly in the applications tracker", icon: CheckCircle }
    ];

    return (
        <section className="py-10 md:py-14 bg-slate-50 border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-xl mx-auto mb-8">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                        Streamlined Workflow
                    </h2>
                    <p className="text-xs md:text-sm text-slate-500 mt-2">
                        Landing your dream role is simple. Follow these four portal stages.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <div key={index} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-slate-350 transition-all duration-200 text-center relative group flex flex-col justify-between h-full">
                                {/* Step number tag */}
                                <div className="absolute top-3 right-3 text-[10px] font-extrabold text-slate-400 bg-slate-50 border border-slate-150 px-2 py-0.5 rounded-full">
                                    0{index + 1}
                                </div>
                                <div>
                                    <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto text-lg font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        <Icon size={18} />
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-900 mt-3.5 tracking-tight">
                                        {step.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                                        {step.desc}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default HowItWorks;