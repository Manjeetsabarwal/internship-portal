import StatusBadge from "./StatusBadge";
import { Edit2, Trash2, MapPin, Building2, Calendar, Briefcase, Plus } from "lucide-react";

function InternshipTable({ internships, onEdit, onDelete, onCreate }) {
    if (!internships || internships.length === 0) {
        return (
            <div className="bg-white border border-slate-200/80 rounded-xl p-8 text-center shadow-sm space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                    <Briefcase size={22} />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                    No internships created yet
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Create your first internship opportunity to start accepting student applications.
                </p>
                {onCreate && (
                    <button
                        onClick={onCreate}
                        className="btn-primary inline-flex items-center gap-1.5 py-2 px-4 text-xs font-semibold mt-2 cursor-pointer"
                    >
                        <Plus size={14} />
                        <span>Create Internship</span>
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200/80 text-left">
                    <thead className="bg-slate-50/80">
                        <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-3">Position Title</th>
                            <th className="px-4 py-3">Company</th>
                            <th className="px-4 py-3">Location & Mode</th>
                            <th className="px-4 py-3">Stipend</th>
                            <th className="px-4 py-3 text-center">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                        {internships.map((internship) => (
                            <tr key={internship.id} className="hover:bg-slate-50/60 transition-colors">
                                <td className="px-4 py-3.5 font-bold text-slate-900 max-w-xs truncate">
                                    {internship.title}
                                </td>
                                <td className="px-4 py-3.5 text-slate-600">
                                    <div className="flex items-center gap-1.5">
                                        <Building2 size={13} className="text-slate-400 shrink-0" />
                                        <span className="font-semibold text-slate-800">{internship.companyName}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3.5 text-slate-600">
                                    <div className="flex items-center gap-1.5">
                                        <MapPin size={13} className="text-slate-400 shrink-0" />
                                        <span>{internship.location || "N/A"}</span>
                                        {internship.isRemote && (
                                            <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-1.5 py-0.2 rounded border border-blue-100">
                                                Remote
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3.5 font-bold text-slate-900">
                                    ₹{internship.stipend ? Number(internship.stipend).toLocaleString("en-IN") : "0"} /mo
                                </td>
                                <td className="px-4 py-3.5 text-center">
                                    <StatusBadge status={internship.status} />
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <button
                                            onClick={() => onEdit(internship)}
                                            className="p-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 rounded-lg text-slate-600 hover:text-slate-900 shadow-sm transition-all cursor-pointer"
                                            title="Edit Internship"
                                        >
                                            <Edit2 size={14} />
                                        </button>
                                        <button
                                            onClick={() => onDelete(internship.id)}
                                            className="p-1.5 border border-slate-200 hover:border-rose-200 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 shadow-sm transition-all cursor-pointer"
                                            title="Delete Internship"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default InternshipTable;