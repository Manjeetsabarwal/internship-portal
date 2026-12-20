import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";

import {
    getInternshipById,
    getInternshipMatch
} from "../../services/internshipService";

import {
    saveInternship,
    removeSavedInternship,
    checkSavedInternship
} from "../../services/savedService";

import { applyInternship, getStudentApplications } from "../../services/applicationService";
import { getProfile } from "../../services/profileService";

import {
    MapPin,
    IndianRupee,
    Calendar,
    Bookmark,
    Send,
    Sparkles,
    CheckCircle2,
    ChevronLeft,
    Building2,
    CalendarDays
} from "lucide-react";

import toast from "react-hot-toast";

function StudentInternshipDetails() {
    const navigate = useNavigate();
    const { id } = useParams();

    const userId = Number(localStorage.getItem("userId"));

    // State
    const [internship, setInternship] = useState(null);
    const [match, setMatch] = useState(null);
    const [profile, setProfile] = useState(null);
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [applying, setApplying] = useState(false);
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAllData();
    }, [id]);

    async function loadAllData() {
        try {
            setLoading(true);
            
            // 1. Fetch Internship Details
            const intResponse = await getInternshipById(id);
            setInternship(intResponse.data);

            // 2. Fetch Match Compatibility Rating
            try {
                const matchResponse = await getInternshipMatch(id, userId);
                setMatch(matchResponse.data);
            } catch (err) {
                console.warn("Failed to load matching rating details", err);
            }

            // 3. Check Saved/Bookmark status
            try {
                const savedResponse = await checkSavedInternship(userId, id);
                setSaved(savedResponse.data);
            } catch (err) {
                console.warn("Failed to check saved status", err);
            }

            // 4. Load Profile (needed for resume check during apply)
            try {
                const profileResponse = await getProfile(userId);
                setProfile(profileResponse.data);
            } catch (err) {
                console.warn("Failed to load profile details", err);
            }

            // 5. Check if already applied and retrieve status
            try {
                const appResponse = await getStudentApplications(userId);
                const found = appResponse.data.find(app => app.internship.id === Number(id));
                setApplication(found || null);
            } catch (err) {
                console.warn("Failed to fetch student application status", err);
            }

        } catch (error) {
            console.error("Failed to load data for internship page", error);
            toast.error("Unable to load internship details.");
        } finally {
            setLoading(false);
        }
    }

    async function handleSaveToggle() {
        setSaving(true);
        if (saved) {
            try {
                await removeSavedInternship(userId, id);
                setSaved(false);
                toast.success("Internship removed from saved list.");
            } catch (error) {
                console.error(error);
                toast.error("Unable to unsave internship.");
            } finally {
                setSaving(false);
            }
        } else {
            try {
                await saveInternship({
                    userId: userId,
                    internshipId: internship.id
                });
                setSaved(true);
                toast.success("Internship saved successfully!");
            } catch (error) {
                console.error(error);
                toast.error("Unable to save internship.");
            } finally {
                setSaving(false);
            }
        }
    }

    async function handleApply() {
        if (!profile?.resumeUrl) {
            toast.error("Please upload your resume in your profile before applying.");
            navigate("/profile");
            return;
        }

        try {
            setApplying(true);
            await applyInternship({
                userId: userId,
                internshipId: internship.id,
                coverLetter: "",
                resumeUrl: profile.resumeUrl
            });
            toast.success("Application submitted successfully!");
            
            // Reload application status
            const appResponse = await getStudentApplications(userId);
            const found = appResponse.data.find(app => app.internship.id === Number(id));
            setApplication(found || null);
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error("You have already applied for this internship.");
            } else {
                toast.error("Something went wrong. Please try again.");
                console.error(error);
            }
        } finally {
            setApplying(false);
        }
    }

    function getStatusBadgeStyle(status) {
        switch (status) {
            case "PENDING":
                return "bg-amber-50 border-amber-100 text-amber-700";
            case "SHORTLISTED":
                return "bg-indigo-50 border-indigo-100 text-indigo-700";
            case "ACCEPTED":
                return "bg-green-50 border-green-100 text-green-700 font-semibold";
            case "REJECTED":
                return "bg-slate-100 border-slate-200 text-slate-500";
            default:
                return "bg-slate-55 border-slate-200 text-slate-600";
        }
    }

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-sm font-semibold text-slate-500 animate-pulse">
                        Loading internship details...
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (!internship) {
        return (
            <DashboardLayout>
                <div className="py-12 text-center border border-dashed border-slate-200 bg-white rounded-xl shadow-sm">
                    <p className="text-sm text-slate-500 font-semibold">Internship not found.</p>
                    <button
                        onClick={() => navigate("/internships")}
                        className="btn-primary mt-3.5 py-1.5 px-3.5 text-xs"
                    >
                        Back to Listings
                    </button>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-5">
                {/* Back Button */}
                <div>
                    <button
                        onClick={() => navigate("/internships")}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                        <ChevronLeft size={14} />
                        <span>Back to Listings</span>
                    </button>
                </div>

                {/* Application Status Banner (if already applied) */}
                {application && (
                    <div className={`p-4 border rounded-xl flex items-center justify-between gap-3 text-xs md:text-sm ${getStatusBadgeStyle(application.status)}`}>
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="h-2 w-2 rounded-full bg-current shrink-0"></span>
                            <span className="truncate">
                                You applied for this position on{" "}
                                <span className="font-bold">
                                    {application.appliedAt ? application.appliedAt.substring(0, 10) : "Just now"}
                                </span>
                            </span>
                        </div>
                        <div className="font-extrabold uppercase tracking-wider text-[10px] bg-white border border-current px-2.5 py-0.5 rounded-full shrink-0">
                            Status: {application.status}
                        </div>
                    </div>
                )}

                {/* Internship Header Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-green-50 border border-green-100 text-green-700">
                                {internship.status || "OPEN"}
                            </span>

                            <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                                {internship.title}
                            </h1>

                            <p className="text-xs md:text-sm font-semibold text-slate-500 flex items-center gap-1.5">
                                <Building2 size={14} className="text-slate-400 shrink-0" />
                                <span>{internship.companyName}</span>
                            </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
                            {/* Save/Unsave Toggle Button */}
                            <button
                                onClick={handleSaveToggle}
                                disabled={saving}
                                title={saved ? "Unsave Position" : "Save Position"}
                                className={`inline-flex items-center justify-center p-2.5 rounded-lg border shadow-sm transition-all duration-150 cursor-pointer h-10 w-10 ${
                                    saved
                                        ? "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100/50"
                                        : "bg-white border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
                                }`}
                            >
                                <Bookmark size={16} className={saved ? "fill-rose-600 text-rose-600" : ""} />
                            </button>

                            {/* Apply Button */}
                            <button
                                onClick={handleApply}
                                disabled={applying || !!application}
                                className="btn-primary py-2.5 px-6 text-xs font-bold h-10 shadow-sm justify-center"
                            >
                                <Send size={13} />
                                <span>
                                    {applying ? "Applying..." : application ? "Applied" : "Apply Now"}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Internship Summary Quick Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Location & Mode
                        </span>
                        <div className="flex items-center gap-1.5 mt-1 font-bold text-xs text-slate-900">
                            <MapPin size={14} className="text-blue-600 shrink-0" />
                            <span className="truncate">{internship.location} {internship.isRemote ? "(Remote)" : "(On-site)"}</span>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Stipend
                        </span>
                        <div className="flex items-center gap-1.5 mt-1 font-bold text-xs text-slate-900">
                            <IndianRupee size={14} className="text-emerald-600 shrink-0" />
                            <span>₹ {internship.stipend ? internship.stipend.toLocaleString() : "0"}/mo</span>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Duration
                        </span>
                        <div className="flex items-center gap-1.5 mt-1 font-bold text-xs text-slate-900">
                            <Calendar size={14} className="text-indigo-600 shrink-0" />
                            <span>{internship.durationMonths || 3} Months Term</span>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Application Deadline
                        </span>
                        <div className="flex items-center gap-1.5 mt-1 font-bold text-xs text-slate-900">
                            <CalendarDays size={14} className="text-amber-600 shrink-0" />
                            <span className="truncate">{internship.deadline || "Open Until Filled"}</span>
                        </div>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Main Column: Description & Skills & Company */}
                    <div className="lg:col-span-7 space-y-5">
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
                            {/* Role Description */}
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 tracking-tight border-b border-slate-100 pb-2.5">
                                    Role Description
                                </h2>
                                <div className="mt-3 text-xs text-slate-655 leading-relaxed whitespace-pre-wrap">
                                    {internship.description || "No full description details provided."}
                                </div>
                            </div>

                            {/* Required Skills & Qualifications */}
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 tracking-tight border-b border-slate-100 pb-2.5">
                                    Qualifications & Required Skills
                                </h2>
                                <div className="mt-3">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                                        REQUIRED SKILLS CHIPS
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {internship.skillsRequired ? (
                                            internship.skillsRequired.split(",").map((skill, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex items-center h-6 text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 px-2.5 rounded-md"
                                                >
                                                    {skill.trim()}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-slate-400">None specified.</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* About Company */}
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 tracking-tight border-b border-slate-100 pb-2.5">
                                    About {internship.companyName}
                                </h2>
                                <div className="mt-3 text-xs text-slate-600 leading-relaxed">
                                    <p className="font-medium text-slate-700">
                                        Verified Recruiting Partner
                                    </p>
                                    <p className="mt-1 text-slate-500">
                                        Location: {internship.location} • Work Mode: {internship.isRemote ? "Remote" : "On-site"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Compatibility Analysis & Listing Specs */}
                    <div className="lg:col-span-5 space-y-5">
                        {/* Match Analysis */}
                        {match && (
                            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={16} className="text-blue-600 shrink-0" />
                                    <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">
                                        Compatibility Analysis
                                    </h2>
                                </div>

                                <div className="border-t border-slate-100 pt-3">
                                    <div className="flex justify-between text-[11px] font-bold text-slate-800 mb-1">
                                        <span>Skills Match Rating</span>
                                        <span className="text-blue-600">{match.matchPercentage}%</span>
                                    </div>

                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                            style={{ width: `${match.matchPercentage}%` }}
                                        />
                                    </div>

                                    <p className="text-[10px] text-slate-500 mt-2 font-medium">
                                        Matched {match.matchedSkillCount} of {match.totalRequiredSkills} required skills from your profile.
                                    </p>
                                </div>

                                {/* Matched & Missing Skills lists */}
                                <div className="space-y-3 pt-1 border-t border-slate-100">
                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-green-600 mb-1.5">
                                            Matched Skills
                                        </h4>
                                        {match.matchedSkills?.length === 0 ? (
                                            <p className="text-[10px] text-slate-400 italic">
                                                None of your skills matched this posting.
                                            </p>
                                        ) : (
                                            <div className="space-y-1">
                                                {match.matchedSkills?.map(skill => (
                                                    <div key={skill} className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                                                        <CheckCircle2 size={13} className="text-green-500 shrink-0" />
                                                        <span>{skill}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-450 mb-1.5">
                                            Missing Skills
                                        </h4>
                                        {match.missingSkills?.length === 0 ? (
                                            <p className="text-[10px] text-green-650 font-bold">
                                                Excellent! You possess all required skills.
                                            </p>
                                        ) : (
                                            <div className="space-y-1">
                                                {match.missingSkills?.map(skill => (
                                                    <div key={skill} className="flex items-center gap-1.5 text-xs text-slate-500">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-slate-350 shrink-0" />
                                                        <span>{skill}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Listing Metadata Specs */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5">
                            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                                <Building2 size={14} className="text-slate-400 shrink-0" />
                                <span>Listing Metadata Specs</span>
                            </h3>

                            <div className="space-y-2.5 text-xs text-slate-600">
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Position Status</span>
                                    <span className="font-semibold text-slate-900 uppercase">
                                        {internship.status || "OPEN"}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Application Deadline</span>
                                    <span className="font-semibold text-slate-900">
                                        {internship.deadline || "Open"}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Office Location</span>
                                    <span className="font-semibold text-slate-900 text-right">
                                        {internship.location}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Openings Count</span>
                                    <span className="font-semibold text-slate-900">
                                        {internship.openings || 1} Positions
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Stipend Amount</span>
                                    <span className="font-semibold text-slate-900">
                                        ₹ {internship.stipend ? internship.stipend.toLocaleString() : "0"} /mo
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

export default StudentInternshipDetails;
