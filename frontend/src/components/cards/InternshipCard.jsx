import { useNavigate } from "react-router-dom";
import { MapPin, IndianRupee, ArrowRight, Calendar, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { getInternshipMatch } from "../../services/internshipService";

function InternshipCard({ internship }) {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const isStudent = token && role === "STUDENT";

    const userId = token
        ? Number(localStorage.getItem("userId"))
        : null;
    const [matchScore, setMatchScore] = useState(null);

    useEffect(() => {
        if (token && userId && internship.id) {
            getInternshipMatch(internship.id, userId)
                .then((res) => {
                    setMatchScore(res.data.matchScore);
                })
                .catch(() => {
                    setMatchScore(null);
                });
        }
    }, [internship.id, userId, token]);

    const getStatusStyle = (status) => {
        if (status === "OPEN" || status === "ACTIVE") {
            return "bg-green-50 border-green-100 text-green-700";
        }
        return "bg-slate-100 border-slate-200 text-slate-500";
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-350 hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full group">
            <div>
                {/* Header Badge Row */}
                <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getStatusStyle(internship.status)}`}>
                        {internship.status || "OPEN"}
                    </span>
                    {matchScore !== null && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-50 border border-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex-shrink-0">
                            <Sparkles size={10} />
                            {matchScore}% Match
                        </span>
                    )}
                </div>

                {/* 1. Internship Title */}
                <h3 className="text-sm font-bold text-slate-900 mt-2.5 leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
                    {internship.title}
                </h3>

                {/* 2. Company Name */}
                <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
                    {internship.companyName}
                </p>

                {/* Details Meta: 3. Stipend, 4. Location, 5. Duration */}
                <div className="mt-3 space-y-1.5 text-xs border-t border-slate-100 pt-2.5">
                    {/* 3. Stipend */}
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <IndianRupee size={13} className="text-slate-400 shrink-0" />
                        <span>₹ {internship.stipend ? internship.stipend.toLocaleString() : "0"}/month</span>
                    </div>

                    {/* 4. Location */}
                    <div className="flex items-center gap-1.5 text-slate-600 min-w-0">
                        <MapPin size={13} className="text-slate-400 shrink-0" />
                        <span className="truncate">{internship.location} {internship.isRemote ? "(Remote)" : ""}</span>
                    </div>

                    {/* 5. Duration / Work Mode */}
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                        <Calendar size={13} className="text-slate-400 shrink-0" />
                        <span className="truncate">{internship.duration || internship.category || "3 Months"}</span>
                    </div>
                </div>

                {/* 6. Skills Chips */}
                {internship.skillsRequired && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {internship.skillsRequired.split(",").slice(0, 3).map((skill, idx) => (
                            <span
                                key={idx}
                                className="inline-flex items-center h-5 text-[10px] font-semibold bg-slate-50 border border-slate-200 text-slate-600 px-2 rounded-md"
                            >
                                {skill.trim()}
                            </span>
                        ))}
                        {internship.skillsRequired.split(",").length > 3 && (
                            <span className="inline-flex items-center h-5 text-[10px] font-semibold bg-slate-50 border border-slate-200 text-slate-400 px-2 rounded-md">
                                +{internship.skillsRequired.split(",").length - 3} more
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Card Action */}
            <button
                onClick={() => navigate(isStudent ? `/dashboard/internships/${internship.id}` : `/internships/${internship.id}`)}
                className="btn-secondary w-full mt-4 py-1.5 px-3 text-xs justify-center font-semibold h-9 cursor-pointer"
            >
                <span>View Details</span>
                <ArrowRight size={13} className="flex-shrink-0" />
            </button>
        </div>
    );
}

export default InternshipCard;