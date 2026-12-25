import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { generateStudentAcceptanceLetter, getStudents, reconcileStudentRecords } from "../../services/studentAdminService";
import { resolveApiUrl } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { Users, Search, GraduationCap, ArrowUpRight, ClipboardList, RefreshCw, ChevronLeft, ChevronRight, FileCheck2, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

function ManageStudents() {
    const PAGE_SIZE = 25;
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [repairing, setRepairing] = useState(false);
    const [page, setPage] = useState(0);
    const [generatingFor, setGeneratingFor] = useState(null);
    const [loadError, setLoadError] = useState(null);

    async function loadStudents() {
        try {
            setLoading(true);
            const response = await getStudents();
            setStudents(response.data);
            setLoadError(null);
        } catch (error) {
            console.error("Failed to load students list", error);
            const status = error.response?.status;
            setLoadError({
                auth: status === 401 || status === 403,
                message: status === 401 || status === 403
                    ? "Your admin session is no longer valid. Sign in again to load the student directory."
                    : "The student directory could not be loaded. Existing student records have not been deleted."
            });
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadStudents();
    }, []);

    function signInAgain() {
        localStorage.clear();
        navigate("/admin/login");
    }

    async function repairRecords() {
        try {
            setRepairing(true);
            const response = await reconcileStudentRecords();
            const data = response.data || {};
            toast.success(`${data.linked || 0} linked, ${data.createdProfiles || 0} profiles repaired, ${data.registrationNumbersIssued || 0} registration numbers issued`);
            await loadStudents();
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not repair student records");
        } finally {
            setRepairing(false);
        }
    }

    async function generateAcceptanceLetter(student) {
        if (!student.registrationId) {
            toast.error("This student has no internship enrollment record yet.");
            return;
        }
        const downloadWindow = window.open("about:blank", "_blank");
        try {
            setGeneratingFor(student.directoryKey);
            const response = await generateStudentAcceptanceLetter(student.directoryKey);
            const downloadUrl = resolveApiUrl(response.data?.downloadUrl);
            if (!downloadUrl) throw new Error("The acceptance letter was generated without a download URL.");
            if (downloadWindow) downloadWindow.location.replace(downloadUrl);
            else window.location.assign(downloadUrl);
            toast.success("Acceptance letter generated.");
        } catch (error) {
            if (downloadWindow) downloadWindow.close();
            toast.error(error.response?.data?.message || "Could not generate acceptance letter for this student.");
        } finally {
            setGeneratingFor(null);
        }
    }

    const filteredStudents = students.filter(student =>
        (student.fullName || "").toLowerCase().includes(search.toLowerCase()) ||
        (student.email || "").toLowerCase().includes(search.toLowerCase()) ||
        (student.college && student.college.toLowerCase().includes(search.toLowerCase())) ||
        (student.degree && student.degree.toLowerCase().includes(search.toLowerCase()))
    );
    const pageCount = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
    const activePage = Math.min(page, pageCount - 1);
    const visibleStudents = filteredStudents.slice(activePage * PAGE_SIZE, (activePage + 1) * PAGE_SIZE);

    return (
        <AdminLayout>
            <div className="space-y-4">
                {/* Header Title */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                    <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                        <Users size={18} className="text-slate-700" />
                        <span>Manage Students</span>
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Unified student, registration, and account records with admin recovery tools
                    </p>
                    </div>
                    <button
                        onClick={repairRecords}
                        disabled={repairing}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-50"
                    >
                        <RefreshCw size={13} className={repairing ? "animate-spin" : ""} />
                        {repairing ? "Repairing records..." : "Repair & map records"}
                    </button>
                </div>

                {/* Filter and Search Bar */}
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
                    <div className="relative max-w-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Search size={13} />
                        </div>
                        <input
                            placeholder="Search by name, university, major..."
                            className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all font-medium"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(0);
                            }}
                        />
                    </div>
                </div>

                {/* Data Directory Table */}
                {loading ? (
                    <div className="space-y-2.5">
                        <div className="h-14 bg-slate-50 animate-pulse rounded-lg"></div>
                        <div className="h-14 bg-slate-50 animate-pulse rounded-lg"></div>
                    </div>
                ) : loadError ? (
                    <div className="py-12 text-center border border-dashed border-amber-200 bg-amber-50/40 rounded-xl shadow-sm">
                        <div className="text-amber-500 mb-2.5 flex justify-center">
                            <AlertTriangle size={36} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">Student directory unavailable</h3>
                        <p className="text-xs text-slate-500 mt-1 mx-auto max-w-md">{loadError.message}</p>
                        <div className="mt-4 flex justify-center gap-2">
                            <button onClick={loadStudents} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                Try again
                            </button>
                            {loadError.auth && (
                                <button onClick={signInAgain} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800">
                                    Sign in again
                                </button>
                            )}
                        </div>
                    </div>
                ) : filteredStudents.length === 0 ? (
                    <div className="py-12 text-center border border-dashed border-slate-200 bg-white rounded-xl shadow-sm">
                        <div className="text-slate-350 mb-2.5 flex justify-center">
                            <Users size={36} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">No students registered</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            No student profiles match your search criteria.
                        </p>
                    </div>
                ) : (
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 text-xs text-slate-500">
                            <span className="min-w-0 font-semibold">Showing {activePage * PAGE_SIZE + 1}–{Math.min((activePage + 1) * PAGE_SIZE, filteredStudents.length)} of {filteredStudents.length} students</span>
                            <div className="flex items-center gap-1">
                                <button onClick={() => setPage(current => Math.max(0, current - 1))} disabled={activePage === 0} className="rounded-md p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30" aria-label="Newer students"><ChevronLeft size={15} /></button>
                                <button onClick={() => setPage(current => Math.min(pageCount - 1, current + 1))} disabled={activePage >= pageCount - 1} className="rounded-md p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30" aria-label="Older students"><ChevronRight size={15} /></button>
                            </div>
                        </div>
                        <div className="overflow-x-auto max-h-[450px]">
                            <table className="min-w-full divide-y divide-slate-200 text-left">
                                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                                    <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        <th className="px-4 py-2 font-semibold">Student candidate</th>
                                        <th className="px-4 py-2 font-semibold">College / University</th>
                                        <th className="px-4 py-2 font-semibold">Degree & Major</th>
                                        <th className="px-4 py-2 text-center font-semibold">Applications</th>
                                        <th className="px-4 py-2 text-right font-semibold">Admin actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {visibleStudents.map((student) => (
                                        <tr key={student.directoryKey || student.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-4 py-2.5 font-bold text-slate-900 pr-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-7 w-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold uppercase shadow-sm">
                                                        {(student.fullName || "CN").substring(0, 2)}
                                                    </div>
                                                    <span>{student.fullName}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 text-slate-650 pr-2">
                                                <div className="flex items-center gap-1.5">
                                                    <GraduationCap size={13} className="text-slate-400 shrink-0" />
                                                    <span className="truncate max-w-[150px]">{student.college || "Not set"}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 text-slate-500 pr-2 truncate max-w-[150px]">
                                                {student.degree || "Not set"}
                                            </td>
                                            <td className="px-4 py-2.5 text-center">
                                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 border border-slate-200 text-slate-650">
                                                    <ClipboardList size={11} className="text-slate-400" />
                                                    <span>{student.applicationCount || 0}</span>
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => generateAcceptanceLetter(student)}
                                                        disabled={generatingFor === student.directoryKey || !student.registrationId}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                                                        title="Generate acceptance letter for this student"
                                                    >
                                                        <FileCheck2 size={12} />
                                                        <span>{generatingFor === student.directoryKey ? "Generating..." : student.registrationId ? "Acceptance letter" : "Enrollment required"}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/admin/students/${student.directoryKey || student.id}`)}
                                                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                                                    >
                                                        <span>Inspect</span>
                                                        <ArrowUpRight size={12} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

export default ManageStudents;
