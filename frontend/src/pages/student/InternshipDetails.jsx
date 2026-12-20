import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import PublicLayout from "../../layouts/PublicLayout";

import {
    getInternshipById,
    getInternshipMatch
} from "../../services/internshipService";

import {
    saveInternship,
    checkSavedInternship
} from "../../services/savedService";

import { applyInternship } from "../../services/applicationService";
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


function InternshipDetails() {

    const navigate = useNavigate();

    const { id } = useParams();


    // ============================================
    // AUTHENTICATION CHECK
    // ============================================

    const token = localStorage.getItem("token");
const userIdValue = localStorage.getItem("userId");
const role = localStorage.getItem("role");

const isLoggedIn =
    Boolean(token) &&
    Boolean(userIdValue) &&
    role === "STUDENT";

const userId = isLoggedIn
    ? Number(userIdValue)
    : null;


    // ============================================
    // STATE
    // ============================================

    const [internship, setInternship] = useState(null);

    const [match, setMatch] = useState(null);

    const [profile, setProfile] = useState(null);

    const [saved, setSaved] = useState(false);

    const [saving, setSaving] = useState(false);

    const [applying, setApplying] = useState(false);


    // ============================================
    // LOAD DATA
    // ============================================

    useEffect(() => {

        loadInternship();

        // Only logged-in students need these API calls
        if (isLoggedIn && userId) {

            loadMatch();

            checkSaved();

            loadProfile();

        }

    }, [id, isLoggedIn, userId]);


    // ============================================
    // LOAD INTERNSHIP
    // ============================================

    async function loadInternship() {

        try {

            const response =
                await getInternshipById(id);

            setInternship(response.data);

        } catch (error) {

            console.error(
                "Failed to load internship",
                error
            );

            toast.error(
                "Unable to load internship details."
            );

        }

    }


    // ============================================
    // LOAD MATCH SCORE
    // ============================================

    async function loadMatch() {

        try {

            const response =
                await getInternshipMatch(
                    id,
                    userId
                );

            setMatch(response.data);

        } catch (error) {

            console.error(
                "Failed to load match score",
                error
            );

        }

    }


    // ============================================
    // LOAD PROFILE
    // ============================================

    async function loadProfile() {

        try {

            const response =
                await getProfile(userId);

            setProfile(response.data);

        } catch (error) {

            console.error(
                "Failed to load student profile",
                error
            );

        }

    }


    // ============================================
    // CHECK SAVED INTERNSHIP
    // ============================================

    async function checkSaved() {

        try {

            const response =
                await checkSavedInternship(
                    userId,
                    id
                );

            setSaved(response.data);

        } catch (error) {

            console.error(
                "Failed to check bookmark status",
                error
            );

        }

    }


    // ============================================
    // APPLY
    // ============================================

    async function handleApply() {

    if (!isLoggedIn) {

        toast(
            "Please create an account or sign in to apply.",
            {
                icon: "👋"
            }
        );

        navigate("/register", {
            state: {
                redirectTo: `/internships/${id}`
            }
        });

        return;
    }


    if (!profile?.resumeUrl) {

        toast.error(
            "Please upload your resume before applying."
        );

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

        toast.success(
            "Application submitted successfully!"
        );

        navigate("/applications");

    } catch (error) {

        if (error.response?.status === 409) {

            toast.error(
                "You have already applied for this internship."
            );

        } else {

            toast.error(
                "Something went wrong. Please try again."
            );

            console.error(error);
        }

    } finally {

        setApplying(false);
    }
}


    // ============================================
    // SAVE INTERNSHIP
    // ============================================

    async function handleSave() {

        // Guest user
        if (!isLoggedIn) {

            toast(
                "Create an account to save internships.",
                {
                    icon: "🔖"
                }
            );

            navigate("/register", {
                state: {
                    redirectTo:
                        `/internships/${id}`
                }
            });

            return;

        }


        try {

            setSaving(true);


            await saveInternship({

                userId: userId,

                internshipId:
                    internship.id

            });


            setSaved(true);


            toast.success(
                "Internship saved successfully!"
            );


        } catch (error) {


            if (
                error.response?.status === 409
            ) {

                setSaved(true);

                toast.error(
                    "Internship is already saved."
                );

            } else {

                toast.error(
                    "Unable to save internship."
                );

                console.error(error);

            }


        } finally {

            setSaving(false);

        }

    }


    // ============================================
    // LOADING PAGE
    // ALWAYS PUBLIC LAYOUT
    // ============================================

    if (!internship) {

        return (

            <PublicLayout>

                <div className="flex items-center justify-center min-h-[400px]">

                    <div className="text-sm font-semibold text-slate-500 animate-pulse">

                        Loading posting details...

                    </div>

                </div>

            </PublicLayout>

        );

    }


    // ============================================
    // PAGE
    // ============================================

    return (
        <PublicLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
                {/* BACK BUTTON */}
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

                {/* INTERNSHIP HEADER */}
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

                        {/* ACTION BUTTONS */}
                        <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
                            {/* SAVE */}
                            <button
                                disabled={isLoggedIn && (saved || saving)}
                                onClick={handleSave}
                                title={saved ? "Internship Saved" : "Save Internship"}
                                className={`inline-flex items-center justify-center p-2.5 rounded-lg border shadow-sm transition-all duration-150 cursor-pointer h-10 w-10 ${
                                    saved
                                        ? "bg-rose-50 border-rose-200 text-rose-600 cursor-not-allowed"
                                        : "bg-white border-slate-200 text-slate-650 hover:text-slate-900 hover:bg-slate-50"
                                }`}
                            >
                                <Bookmark size={16} className={saved ? "fill-rose-600 text-rose-600" : ""} />
                            </button>

                            {/* APPLY */}
                            <button
                                onClick={handleApply}
                                disabled={applying}
                                className="btn-primary py-2.5 px-6 text-xs font-bold h-10 shadow-sm justify-center cursor-pointer"
                            >
                                <Send size={13} />
                                <span>{applying ? "Applying..." : "Apply Now"}</span>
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

                {/* CONTENT GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-7 space-y-5">
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
                            {/* DESCRIPTION */}
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 tracking-tight border-b border-slate-100 pb-2.5">
                                    Role Description
                                </h2>
                                <div className="mt-3 text-xs text-slate-655 leading-relaxed whitespace-pre-wrap">
                                    {internship.description || "No full description provided."}
                                </div>
                            </div>

                            {/* SKILLS */}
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
                                            internship.skillsRequired.split(",").map((skill, index) => (
                                                <span
                                                    key={index}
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

                            {/* ABOUT COMPANY */}
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 tracking-tight border-b border-slate-100 pb-2.5">
                                    About {internship.companyName}
                                </h2>
                                <div className="mt-3 text-xs text-slate-600 leading-relaxed">
                                    <p className="font-medium text-slate-700">Verified Recruiting Partner</p>
                                    <p className="mt-1 text-slate-500">Location: {internship.location} • Work Mode: {internship.isRemote ? "Remote" : "On-site"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="lg:col-span-5 space-y-5">
                        {/* MATCH SCORE (LOGGED-IN STUDENTS) */}
                        {isLoggedIn && match && (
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
                            </div>
                        )}

                        {/* LISTING METADATA */}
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
        </PublicLayout>
    );
}

export default InternshipDetails;