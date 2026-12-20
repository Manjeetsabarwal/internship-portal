function FeatureCard({ icon, title, description }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-350 hover:shadow-md transition-all duration-200 flex flex-col h-full group">
            <div className="text-xl h-10 w-10 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-150 flex-shrink-0 group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors">
                {icon}
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-4 tracking-tight">
                {title}
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed flex-1">
                {description}
            </p>
        </div>
    );
}

export default FeatureCard;