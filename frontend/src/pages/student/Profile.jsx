import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getProfile, createProfile, updateProfile, getProfileCompletion } from "../../services/profileService";
import { uploadResume } from "../../services/resumeService";
import { getUser } from "../../services/userService";
import {
    User,
    Phone,
    GraduationCap,
    FileText,
    Upload,
    Check,
    Edit2,
    CheckCircle2,
    Mail,
    Compass,
    Award,
    Plus,
    Trash2,
    ExternalLink,
    Briefcase,
    FolderGit2,
    Camera,
    X,
    BookOpen
} from "lucide-react";
import toast from "react-hot-toast";
import SkeletonProfile from "../../components/skeletons/SkeletonProfile";

function Profile() {
    const userId = Number(localStorage.getItem("userId"));
    const [isNewProfile, setIsNewProfile] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [resumeFile, setResumeFile] = useState(null);
    const [completion, setCompletion] = useState(0);
    const [email, setEmail] = useState("");

    // Core profile form state
    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        college: "",
        degree: "",
        graduationYear: "",
        skills: "",
        resumeUrl: "",
        bio: "",
        consentLetterData: ""
    });

    // Profile Photo State
    const [avatarUrl, setAvatarUrl] = useState(() => {
        return localStorage.getItem(`student_avatar_${userId}`) || "";
    });

    // Extended Section Lists (Persisted in localStorage per user)
    const [educationList, setEducationList] = useState(() => {
        const saved = localStorage.getItem(`student_education_${userId}`);
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return [
            {
                id: 1,
                level: "Bachelor's",
                institution: "Indian Institute of Technology",
                board: "Autonomous University",
                score: "8.8 CGPA",
                passingYear: "2026"
            }
        ];
    });

    const [projectsList, setProjectsList] = useState(() => {
        const saved = localStorage.getItem(`student_projects_${userId}`);
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return [];
    });

    const [certificationsList, setCertificationsList] = useState(() => {
        const saved = localStorage.getItem(`student_certifications_${userId}`);
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return [];
    });

    const [experienceList, setExperienceList] = useState(() => {
        const saved = localStorage.getItem(`student_experience_${userId}`);
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return [];
    });

    // Modal States
    const [eduModalOpen, setEduModalOpen] = useState(false);
    const [editingEdu, setEditingEdu] = useState(null);
    const [eduForm, setEduForm] = useState({ level: "Bachelor's", institution: "", board: "", score: "", passingYear: "" });

    const [projModalOpen, setProjModalOpen] = useState(false);
    const [editingProj, setEditingProj] = useState(null);
    const [projForm, setProjForm] = useState({ title: "", description: "", technologies: "", githubLink: "", liveDemoLink: "" });

    const [certModalOpen, setCertModalOpen] = useState(false);
    const [editingCert, setEditingCert] = useState(null);
    const [certForm, setCertForm] = useState({ name: "", issuingOrganization: "", issueDate: "", credentialLink: "" });

    const [expModalOpen, setExpModalOpen] = useState(false);
    const [editingExp, setEditingExp] = useState(null);
    const [expForm, setExpForm] = useState({ company: "", role: "", duration: "", description: "" });

    useEffect(() => {
        loadProfileData();
    }, []);

    async function loadProfileData() {
        try {
            setLoading(true);
            try {
                const userRes = await getUser(userId);
                if (userRes.data) {
                    setEmail(userRes.data.email);
                }
            } catch (err) {
                console.error("Failed to load user email address", err);
            }

            try {
                const profileRes = await getProfile(userId);
                if (profileRes.data) {
                    setFormData(profileRes.data);
                    setIsNewProfile(false);
                }
            } catch (error) {
                console.warn("No profile record found. Creating a new one.", error);
                setIsNewProfile(true);
                setEditMode(true);
            }

            try {
                const compRes = await getProfileCompletion(userId);
                setCompletion(compRes.data.completion);
            } catch (err) {
                console.error("Failed to load completeness metrics", err);
            }
        } finally {
            setLoading(false);
        }
    }

    function handleChange(e) {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            setSaving(true);
            if (isNewProfile) {
                await createProfile(userId, formData);
                setIsNewProfile(false);
                toast.success("Profile created successfully!");
            } else {
                await updateProfile(userId, formData);
                toast.success("Profile updated successfully!");
            }

            localStorage.setItem("profileLastUpdated", new Date().toLocaleDateString("en-US", {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            }));

            setEditMode(false);
            await loadProfileData();
        } catch (error) {
            console.error("Failed to save profile details", error);
            toast.error("Failed to save profile.");
        } finally {
            setSaving(false);
        }
    }

    async function handleResumeUpload(e) {
        e.preventDefault();
        if (!resumeFile) {
            toast.error("Please select a PDF resume file.");
            return;
        }

        try {
            setUploading(true);
            const response = await uploadResume(userId, resumeFile);
            toast.success("Resume uploaded successfully!");
            setFormData({ ...formData, resumeUrl: response.data.resumeUrl });
            await loadProfileData();
        } catch (error) {
            console.error("Failed to upload resume file", error);
            toast.error("Resume upload failed.");
        } finally {
            setUploading(false);
        }
    }

    async function handleConsentUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            toast.error("Please select a PDF or image consent letter.");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            toast.error("Consent letter must be smaller than 10MB.");
            return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
            const next = { ...formData, consentLetterData: reader.result };
            setFormData(next);
            try {
                setSaving(true);
                if (isNewProfile) {
                    await createProfile(userId, next);
                    setIsNewProfile(false);
                } else {
                    await updateProfile(userId, next);
                }
                toast.success("College consent letter saved to your profile.");
                await loadProfileData();
            } catch (error) {
                console.error("Failed to save consent letter", error);
                toast.error("Consent letter upload failed.");
            } finally {
                setSaving(false);
            }
        };
        reader.readAsDataURL(file);
    }
    // Avatar Upload & Remove Handlers
    function handleAvatarUpload(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error("Image file size should be less than 5MB");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarUrl(reader.result);
                localStorage.setItem(`student_avatar_${userId}`, reader.result);
                toast.success("Profile photo updated!");
            };
            reader.readAsDataURL(file);
        }
    }

    function handleRemoveAvatar() {
        setAvatarUrl("");
        localStorage.removeItem(`student_avatar_${userId}`);
        toast.success("Profile photo removed.");
    }

    // Education Handlers
    function openEducationModal(item = null) {
        if (item) {
            setEditingEdu(item);
            setEduForm(item);
        } else {
            setEditingEdu(null);
            setEduForm({ level: "Bachelor's", institution: "", board: "", score: "", passingYear: "" });
        }
        setEduModalOpen(true);
    }

    function handleSaveEducation(e) {
        e.preventDefault();
        let updated;
        if (editingEdu) {
            updated = educationList.map(item => item.id === editingEdu.id ? { ...eduForm, id: editingEdu.id } : item);
        } else {
            updated = [...educationList, { ...eduForm, id: Date.now() }];
        }
        setEducationList(updated);
        localStorage.setItem(`student_education_${userId}`, JSON.stringify(updated));
        setEduModalOpen(false);
        toast.success(editingEdu ? "Education record updated!" : "Education record added!");
    }

    function handleDeleteEducation(id) {
        const updated = educationList.filter(item => item.id !== id);
        setEducationList(updated);
        localStorage.setItem(`student_education_${userId}`, JSON.stringify(updated));
        toast.success("Education record removed.");
    }

    // Project Handlers
    function openProjectModal(item = null) {
        if (item) {
            setEditingProj(item);
            setProjForm(item);
        } else {
            setEditingProj(null);
            setProjForm({ title: "", description: "", technologies: "", githubLink: "", liveDemoLink: "" });
        }
        setProjModalOpen(true);
    }

    function handleSaveProject(e) {
        e.preventDefault();
        let updated;
        if (editingProj) {
            updated = projectsList.map(item => item.id === editingProj.id ? { ...projForm, id: editingProj.id } : item);
        } else {
            updated = [...projectsList, { ...projForm, id: Date.now() }];
        }
        setProjectsList(updated);
        localStorage.setItem(`student_projects_${userId}`, JSON.stringify(updated));
        setProjModalOpen(false);
        toast.success(editingProj ? "Project updated!" : "Project added!");
    }

    function handleDeleteProject(id) {
        const updated = projectsList.filter(item => item.id !== id);
        setProjectsList(updated);
        localStorage.setItem(`student_projects_${userId}`, JSON.stringify(updated));
        toast.success("Project removed.");
    }

    // Certification Handlers
    function openCertModal(item = null) {
        if (item) {
            setEditingCert(item);
            setCertForm(item);
        } else {
            setEditingCert(null);
            setCertForm({ name: "", issuingOrganization: "", issueDate: "", credentialLink: "" });
        }
        setCertModalOpen(true);
    }

    function handleSaveCertification(e) {
        e.preventDefault();
        let updated;
        if (editingCert) {
            updated = certificationsList.map(item => item.id === editingCert.id ? { ...certForm, id: editingCert.id } : item);
        } else {
            updated = [...certificationsList, { ...certForm, id: Date.now() }];
        }
        setCertificationsList(updated);
        localStorage.setItem(`student_certifications_${userId}`, JSON.stringify(updated));
        setCertModalOpen(false);
        toast.success(editingCert ? "Certification updated!" : "Certification added!");
    }

    function handleDeleteCertification(id) {
        const updated = certificationsList.filter(item => item.id !== id);
        setCertificationsList(updated);
        localStorage.setItem(`student_certifications_${userId}`, JSON.stringify(updated));
        toast.success("Certification removed.");
    }

    // Experience Handlers
    function openExpModal(item = null) {
        if (item) {
            setEditingExp(item);
            setExpForm(item);
        } else {
            setEditingExp(null);
            setExpForm({ company: "", role: "", duration: "", description: "" });
        }
        setExpModalOpen(true);
    }

    function handleSaveExperience(e) {
        e.preventDefault();
        let updated;
        if (editingExp) {
            updated = experienceList.map(item => item.id === editingExp.id ? { ...expForm, id: editingExp.id } : item);
        } else {
            updated = [...experienceList, { ...expForm, id: Date.now() }];
        }
        setExperienceList(updated);
        localStorage.setItem(`student_experience_${userId}`, JSON.stringify(updated));
        setExpModalOpen(false);
        toast.success(editingExp ? "Experience updated!" : "Experience added!");
    }

    function handleDeleteExperience(id) {
        const updated = experienceList.filter(item => item.id !== id);
        setExperienceList(updated);
        localStorage.setItem(`student_experience_${userId}`, JSON.stringify(updated));
        toast.success("Experience record removed.");
    }

    if (loading) {
        return (
            <DashboardLayout>
                <SkeletonProfile />
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-5">
                {/* Title Bar */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                            <User size={18} className="text-slate-700" />
                            <span>My Profile</span>
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Manage your professional portfolio, education history, projects, and career documents
                        </p>
                    </div>
                    {!editMode && (
                        <button
                            onClick={() => setEditMode(true)}
                            className="btn-secondary py-1.5 px-3 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <Edit2 size={13} />
                            <span>Edit Core Info</span>
                        </button>
                    )}
                </div>

                {/* Profile Header & Completeness Bar */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            {/* Avatar Display & Upload */}
                            <div className="relative group shrink-0">
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt={formData.fullName || "Student Avatar"}
                                        className="h-16 w-16 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                                    />
                                ) : (
                                    <div className="h-16 w-16 rounded-full bg-blue-600 text-white border-2 border-blue-500 shadow-sm flex items-center justify-center text-xl font-bold uppercase shrink-0">
                                        {formData.fullName ? formData.fullName.substring(0, 2) : "ST"}
                                    </div>
                                )}

                                {/* Overlay Camera Icon */}
                                <label className="absolute bottom-0 right-0 p-1 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full cursor-pointer shadow-md transition-all">
                                    <Camera size={12} />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleAvatarUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>

                            <div className="text-left space-y-0.5">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-lg font-bold text-slate-900 leading-tight">
                                        {formData.fullName || "Student Candidate"}
                                    </h2>
                                    {avatarUrl && (
                                        <button
                                            onClick={handleRemoveAvatar}
                                            className="text-[10px] text-rose-500 hover:text-rose-700 underline cursor-pointer"
                                            title="Remove profile photo"
                                        >
                                            Remove photo
                                        </button>
                                    )}
                                </div>
                                <p className="text-xs font-semibold text-slate-500">
                                    {formData.degree || "Student Candidate"} {formData.college ? `• ${formData.college}` : ""}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-0.5">
                                    <span className="inline-flex items-center gap-1">
                                        <Mail size={13} className="text-slate-400" />
                                        {email || "Not set"}
                                    </span>
                                    {formData.phone && (
                                        <span className="inline-flex items-center gap-1">
                                            <Phone size={13} className="text-slate-400" />
                                            {formData.phone}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Completeness Badge */}
                        <div className="self-start sm:self-auto shrink-0 text-right">
                            <span className="inline-flex items-center gap-1 text-xs font-bold bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1 rounded-full">
                                <CheckCircle2 size={13} />
                                {completion}% Completed
                            </span>
                        </div>
                    </div>

                    {/* Completeness Progress Bar */}
                    <div className="space-y-1 pt-1 border-t border-slate-100">
                        <div className="w-full bg-slate-100 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${completion}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Main Grid Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left & Middle Column: Core Info & Extended Sections */}
                    <div className="lg:col-span-8 space-y-5">
                        {editMode ? (
                            /* Edit Mode Form Card */
                            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
                                    Modify Core Profile Details
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            Full Name
                                        </label>
                                        <input
                                            name="fullName"
                                            required
                                            value={formData.fullName || ""}
                                            onChange={handleChange}
                                            placeholder="John Doe"
                                            className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium h-9.5"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            Phone Number
                                        </label>
                                        <input
                                            name="phone"
                                            required
                                            value={formData.phone || ""}
                                            onChange={handleChange}
                                            placeholder="+91 99999 99999"
                                            className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium h-9.5"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            College / University
                                        </label>
                                        <input
                                            name="college"
                                            required
                                            value={formData.college || ""}
                                            onChange={handleChange}
                                            placeholder="Indian Institute of Technology"
                                            className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium h-9.5"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            Graduation Year
                                        </label>
                                        <input
                                            name="graduationYear"
                                            type="number"
                                            required
                                            value={formData.graduationYear || ""}
                                            onChange={handleChange}
                                            placeholder="2026"
                                            className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium h-9.5"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            Degree & Major
                                        </label>
                                        <input
                                            name="degree"
                                            required
                                            value={formData.degree || ""}
                                            onChange={handleChange}
                                            placeholder="B.Tech Computer Science"
                                            className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium h-9.5"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            Skills (comma separated)
                                        </label>
                                        <input
                                            name="skills"
                                            value={formData.skills || ""}
                                            onChange={handleChange}
                                            placeholder="React, Spring Boot, MySQL, Java"
                                            className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium h-9.5"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                        Biography / Career Summary
                                    </label>
                                    <textarea
                                        name="bio"
                                        value={formData.bio || ""}
                                        onChange={handleChange}
                                        placeholder="Tell recruiters about your background, career aspirations, and technical focus..."
                                        rows="3"
                                        className="block w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white text-xs transition-all font-medium"
                                    />
                                </div>

                                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                    {!isNewProfile && (
                                        <button
                                            type="button"
                                            onClick={() => setEditMode(false)}
                                            className="btn-secondary py-2 px-4 text-xs cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="btn-primary py-2 px-4 text-xs cursor-pointer"
                                    >
                                        <Check size={14} />
                                        <span>{saving ? "Saving..." : "Save Profile Details"}</span>
                                    </button>
                                </div>
                            </form>
                        ) : null}

                        {/* Biography / Career Summary */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                                <Compass size={14} className="text-slate-500" />
                                <span>Career Summary</span>
                            </h3>
                            <p className="text-xs text-slate-655 leading-relaxed whitespace-pre-wrap">
                                {formData.bio || "No biography/career summary provided yet. Click 'Edit Core Info' to write one."}
                            </p>
                        </div>

                        {/* Skills Section */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <Award size={14} className="text-slate-500" />
                                    <span>Skills & Competencies</span>
                                </h3>
                                <button
                                    onClick={() => setEditMode(true)}
                                    className="text-[10px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                                >
                                    Edit Skills
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                                {formData.skills ? (
                                    formData.skills.split(",").map((skill, index) => (
                                        <span
                                            key={index}
                                            className="inline-flex items-center h-6 text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 px-2.5 rounded-md"
                                        >
                                            {skill.trim()}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs text-slate-400 italic">No skills added yet.</span>
                                )}
                            </div>
                        </div>

                        {/* Dynamic Education History */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <GraduationCap size={15} className="text-slate-500" />
                                    <span>Education History</span>
                                </h3>
                                <button
                                    onClick={() => openEducationModal()}
                                    className="btn-secondary py-1 px-2.5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <Plus size={12} />
                                    <span>Add Education</span>
                                </button>
                            </div>

                            {educationList.length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-2">No education records added yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {educationList.map((edu) => (
                                        <div key={edu.id} className="p-3.5 border border-slate-150 bg-slate-50/40 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:border-slate-300 transition-all">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-900">{edu.institution}</span>
                                                    <span className="text-[10px] font-bold bg-blue-50 border border-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                                        {edu.level}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-600">
                                                    {edu.board ? `${edu.board} • ` : ""}Score: <span className="font-semibold text-slate-800">{edu.score}</span>
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    Passing Year: {edu.passingYear}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                                <button
                                                    onClick={() => openEducationModal(edu)}
                                                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded transition-colors cursor-pointer"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={13} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteEducation(edu.id)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Projects Section */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <FolderGit2 size={15} className="text-slate-500" />
                                    <span>Projects & Portfolio</span>
                                </h3>
                                <button
                                    onClick={() => openProjectModal()}
                                    className="btn-secondary py-1 px-2.5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <Plus size={12} />
                                    <span>Add Project</span>
                                </button>
                            </div>

                            {projectsList.length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-2">No projects added yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {projectsList.map((proj) => (
                                        <div key={proj.id} className="p-4 border border-slate-150 bg-slate-50/40 rounded-lg space-y-2 group hover:border-slate-300 transition-all">
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className="text-xs font-bold text-slate-900">{proj.title}</h4>
                                                <div className="flex items-center gap-1.5">
                                                    {proj.githubLink && (
                                                        <a href={proj.githubLink} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-900 p-1">
                                                            <ExternalLink size={12} />
                                                        </a>
                                                    )}
                                                    <button onClick={() => openProjectModal(proj)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                                                        <Edit2 size={12} />
                                                    </button>
                                                    <button onClick={() => handleDeleteProject(proj.id)} className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer">
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>

                                            <p className="text-xs text-slate-655 leading-relaxed">{proj.description}</p>

                                            {proj.technologies && (
                                                <div className="flex flex-wrap gap-1 pt-1">
                                                    {proj.technologies.split(",").map((tech, idx) => (
                                                        <span key={idx} className="text-[10px] font-semibold bg-slate-200/60 text-slate-700 px-2 py-0.5 rounded">
                                                            {tech.trim()}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Certifications Section */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <BookOpen size={15} className="text-slate-500" />
                                    <span>Certifications & Credentials</span>
                                </h3>
                                <button
                                    onClick={() => openCertModal()}
                                    className="btn-secondary py-1 px-2.5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <Plus size={12} />
                                    <span>Add Certification</span>
                                </button>
                            </div>

                            {certificationsList.length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-2">No certifications added yet.</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {certificationsList.map((cert) => (
                                        <div key={cert.id} className="p-3.5 border border-slate-150 bg-slate-50/40 rounded-lg space-y-1.5 flex flex-col justify-between group hover:border-slate-300 transition-all">
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <h4 className="text-xs font-bold text-slate-900">{cert.name}</h4>
                                                    <div className="flex items-center gap-1">
                                                        <button onClick={() => openCertModal(cert)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                                                            <Edit2 size={12} />
                                                        </button>
                                                        <button onClick={() => handleDeleteCertification(cert.id)} className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer">
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-slate-600 font-medium">{cert.issuingOrganization}</p>
                                                <p className="text-[10px] text-slate-400">Issued: {cert.issueDate}</p>
                                            </div>
                                            {cert.credentialLink && (
                                                <a href={cert.credentialLink} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 pt-1">
                                                    <span>View Credential</span>
                                                    <ExternalLink size={10} />
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Experience Section (Optional) */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <Briefcase size={15} className="text-slate-500" />
                                    <span>Experience (Optional)</span>
                                </h3>
                                <button
                                    onClick={() => openExpModal()}
                                    className="btn-secondary py-1 px-2.5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <Plus size={12} />
                                    <span>Add Experience</span>
                                </button>
                            </div>

                            {experienceList.length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-2">No experience added yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {experienceList.map((exp) => (
                                        <div key={exp.id} className="p-4 border border-slate-150 bg-slate-50/40 rounded-lg space-y-1.5 group hover:border-slate-300 transition-all">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-900">{exp.role}</h4>
                                                    <p className="text-xs font-semibold text-slate-600">{exp.company} • <span className="text-slate-400 font-normal">{exp.duration}</span></p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button onClick={() => openExpModal(exp)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                                                        <Edit2 size={12} />
                                                    </button>
                                                    <button onClick={() => handleDeleteExperience(exp.id)} className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer">
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-xs text-slate-655 leading-relaxed">{exp.description}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Resume Control Desk */}
                    <div className="lg:col-span-4 space-y-5">
                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                                <FileText size={16} className="text-slate-700" />
                                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                                    Resume Control Desk
                                </h2>
                            </div>

                            {/* Resume Status & Actions */}
                            <div className="space-y-3">
                                {formData.resumeUrl ? (
                                    <div className="space-y-3">
                                        <div className="p-3.5 bg-green-50 border border-green-100 text-green-800 rounded-lg flex items-center gap-2.5 text-xs">
                                            <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                                            <div>
                                                <p className="font-bold">Resume Active</p>
                                                <p className="text-[10px] text-green-650 mt-0.5">Uploaded and active for applications.</p>
                                            </div>
                                        </div>
                                        <a
                                            href={formData.resumeUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn-secondary w-full py-2 px-3 text-xs justify-center font-semibold cursor-pointer"
                                        >
                                            <span>View Resume (PDF)</span>
                                        </a>
                                    </div>
                                ) : (
                                    <div className="p-3.5 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg text-xs flex items-center gap-2">
                                        <Upload size={15} className="text-slate-400 shrink-0" />
                                        <span>No resume uploaded yet. Attach your PDF resume below.</span>
                                    </div>
                                )}
                            </div>

                            {/* College consent letter */}
                            <div className="border-t border-slate-100 pt-3.5 space-y-3">
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">College consent letter</label>
                                    <p className="mt-1 text-xs text-slate-500">{formData.consentLetterData ? "Consent letter is saved in your profile. You can replace it below." : "Upload the consent letter issued by your college to complete your profile."}</p>
                                </div>
                                <input type="file" accept="application/pdf,image/*" onChange={handleConsentUpload} className="block w-full text-xs text-slate-500 file:mr-2.5 file:rounded-md file:border file:border-slate-200 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-50 file:cursor-pointer" />
                            </div>
                            {/* Upload / Replace Form */}
                            <div className="border-t border-slate-100 pt-3.5 space-y-3">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    {formData.resumeUrl ? "Replace Resume (PDF)" : "Upload Resume (PDF)"}
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => setResumeFile(e.target.files[0])}
                                    className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-md file:border file:border-slate-200 file:text-xs file:font-semibold file:bg-white file:text-slate-700 hover:file:bg-slate-50 file:cursor-pointer"
                                />
                                <button
                                    type="button"
                                    onClick={handleResumeUpload}
                                    disabled={uploading}
                                    className="btn-primary w-full py-2 px-3 text-xs font-semibold justify-center cursor-pointer"
                                >
                                    <Upload size={13} />
                                    <span>{uploading ? "Uploading..." : formData.resumeUrl ? "Replace Resume" : "Upload Resume"}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals for Adding / Editing Extended Sections */}

            {/* Education Modal */}
            {eduModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleSaveEducation} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xl max-w-md w-full space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h3 className="text-sm font-bold text-slate-900">{editingEdu ? "Edit Education" : "Add Education"}</h3>
                            <button type="button" onClick={() => setEduModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700"><X size={16} /></button>
                        </div>
                        <div className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Education Level</label>
                                <select value={eduForm.level} onChange={(e) => setEduForm({ ...eduForm, level: e.target.value })} className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50">
                                    <option value="10th">10th</option>
                                    <option value="12th">12th</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Bachelor's">Bachelor's</option>
                                    <option value="Master's">Master's</option>
                                    <option value="PhD">PhD</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Institution Name</label>
                                <input required value={eduForm.institution} onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })} placeholder="e.g. ABC College" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Board / University (Optional)</label>
                                <input value={eduForm.board} onChange={(e) => setEduForm({ ...eduForm, board: e.target.value })} placeholder="e.g. CBSE / State Board" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Score / CGPA</label>
                                    <input required value={eduForm.score} onChange={(e) => setEduForm({ ...eduForm, score: e.target.value })} placeholder="e.g. 8.5 CGPA or 85%" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Passing Year</label>
                                    <input required type="number" value={eduForm.passingYear} onChange={(e) => setEduForm({ ...eduForm, passingYear: e.target.value })} placeholder="e.g. 2026" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button type="button" onClick={() => setEduModalOpen(false)} className="btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                            <button type="submit" className="btn-primary py-1.5 px-3 text-xs">Save</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Project Modal */}
            {projModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleSaveProject} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xl max-w-md w-full space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h3 className="text-sm font-bold text-slate-900">{editingProj ? "Edit Project" : "Add Project"}</h3>
                            <button type="button" onClick={() => setProjModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700"><X size={16} /></button>
                        </div>
                        <div className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Project Title</label>
                                <input required value={projForm.title} onChange={(e) => setProjForm({ ...projForm, title: e.target.value })} placeholder="e.g. E-Commerce Web App" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Description</label>
                                <textarea required value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} placeholder="Brief summary of project features and accomplishments..." rows="3" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Technologies Used</label>
                                <input value={projForm.technologies} onChange={(e) => setProjForm({ ...projForm, technologies: e.target.value })} placeholder="React, Node.js, MongoDB" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">GitHub Link (Optional)</label>
                                <input value={projForm.githubLink} onChange={(e) => setProjForm({ ...projForm, githubLink: e.target.value })} placeholder="https://github.com/username/project" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button type="button" onClick={() => setProjModalOpen(false)} className="btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                            <button type="submit" className="btn-primary py-1.5 px-3 text-xs">Save</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Certification Modal */}
            {certModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleSaveCertification} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xl max-w-md w-full space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h3 className="text-sm font-bold text-slate-900">{editingCert ? "Edit Certification" : "Add Certification"}</h3>
                            <button type="button" onClick={() => setCertModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700"><X size={16} /></button>
                        </div>
                        <div className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Certification Name</label>
                                <input required value={certForm.name} onChange={(e) => setCertForm({ ...certForm, name: e.target.value })} placeholder="e.g. AWS Certified Cloud Practitioner" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Issuing Organization</label>
                                <input required value={certForm.issuingOrganization} onChange={(e) => setCertForm({ ...certForm, issuingOrganization: e.target.value })} placeholder="e.g. Amazon Web Services / Coursera" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Issue Date</label>
                                <input required value={certForm.issueDate} onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })} placeholder="e.g. Jan 2025" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Credential Link (Optional)</label>
                                <input value={certForm.credentialLink} onChange={(e) => setCertForm({ ...certForm, credentialLink: e.target.value })} placeholder="https://coursera.org/verify/..." className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button type="button" onClick={() => setCertModalOpen(false)} className="btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                            <button type="submit" className="btn-primary py-1.5 px-3 text-xs">Save</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Experience Modal */}
            {expModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleSaveExperience} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xl max-w-md w-full space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h3 className="text-sm font-bold text-slate-900">{editingExp ? "Edit Experience" : "Add Experience"}</h3>
                            <button type="button" onClick={() => setExpModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700"><X size={16} /></button>
                        </div>
                        <div className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Company</label>
                                <input required value={expForm.company} onChange={(e) => setExpForm({ ...expForm, company: e.target.value })} placeholder="e.g. Acme Tech Solutions" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Role</label>
                                <input required value={expForm.role} onChange={(e) => setExpForm({ ...expForm, role: e.target.value })} placeholder="e.g. Frontend Intern" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Duration</label>
                                <input required value={expForm.duration} onChange={(e) => setExpForm({ ...expForm, duration: e.target.value })} placeholder="e.g. Jun 2024 - Aug 2024 (3 mos)" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Description</label>
                                <textarea required value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} placeholder="Responsibilities and accomplishments during your internship..." rows="3" className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50/50" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button type="button" onClick={() => setExpModalOpen(false)} className="btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                            <button type="submit" className="btn-primary py-1.5 px-3 text-xs">Save</button>
                        </div>
                    </form>
                </div>
            )}
        </DashboardLayout>
    );
}

export default Profile;