import { useEffect, useState } from "react";
import { Check, X, Plus, Info, Briefcase, FileText, Sparkles, Tag } from "lucide-react";

function InternshipForm({ internship, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        title: "",
        companyName: "",
        description: "",
        location: "",
        isRemote: false,
        stipend: "",
        durationMonths: "",
        skillsRequired: "",
        openings: "",
        deadline: "",
        status: "OPEN"
    });

    const [skillInput, setSkillInput] = useState("");

    useEffect(() => {
        if (internship) {
            setFormData({
                title: internship.title || "",
                companyName: internship.companyName || "",
                description: internship.description || "",
                location: internship.location || "",
                isRemote: internship.isRemote || false,
                stipend: internship.stipend || "",
                durationMonths: internship.durationMonths || "",
                skillsRequired: internship.skillsRequired || "",
                openings: internship.openings || "",
                deadline: internship.deadline || "",
                status: internship.status || "OPEN"
            });
        }
    }, [internship]);

    // Parse comma-separated skills into array
    const skillsList = formData.skillsRequired
        ? formData.skillsRequired.split(",").map(s => s.trim()).filter(Boolean)
        : [];

    function handleSkillAdd() {
        if (!skillInput.trim()) return;
        const newSkill = skillInput.trim();
        if (!skillsList.includes(newSkill)) {
            const updated = [...skillsList, newSkill].join(", ");
            setFormData(prev => ({ ...prev, skillsRequired: updated }));
        }
        setSkillInput("");
    }

    function handleSkillRemove(skillToRemove) {
        const updated = skillsList.filter(s => s !== skillToRemove).join(", ");
        setFormData(prev => ({ ...prev, skillsRequired: updated }));
    }

    function handleKeyDownSkill(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSkillAdd();
        }
    }

    function handleChange(e) {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        onSave(formData);
    }

    return (
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 md:p-6 shadow-sm mb-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-2">
                    <Briefcase size={16} className="text-blue-600" />
                    <span>{internship ? "Edit Internship Posting" : "Create New Internship Posting"}</span>
                </h3>
                <button
                    type="button"
                    onClick={onCancel}
                    className="text-slate-400 hover:text-slate-600 transition-colors p-1"
                >
                    <X size={16} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* SECTION 1: Basic Information */}
                <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                        <Info size={13} className="text-slate-500" />
                        <span>Basic Information</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Internship Title <span className="text-rose-500">*</span>
                            </label>
                            <input
                                name="title"
                                required
                                placeholder="e.g. Frontend Engineering Intern"
                                value={formData.title}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Company Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                name="companyName"
                                required
                                placeholder="e.g. Acme Tech Solutions"
                                value={formData.companyName}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Office Location <span className="text-rose-500">*</span>
                            </label>
                            <input
                                name="location"
                                required
                                placeholder="e.g. Bangalore, KA"
                                value={formData.location}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                        <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700">
                                <input
                                    type="checkbox"
                                    name="isRemote"
                                    checked={formData.isRemote}
                                    onChange={handleChange}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                                />
                                <span>Remote Working Available</span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* SECTION 2: Internship Details */}
                <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                        <Briefcase size={13} className="text-slate-500" />
                        <span>Internship Details</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Monthly Stipend (INR) <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="stipend"
                                required
                                placeholder="e.g. 25000"
                                value={formData.stipend}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Duration (Months) <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="durationMonths"
                                required
                                placeholder="e.g. 6"
                                value={formData.durationMonths}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Openings Count <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="openings"
                                required
                                placeholder="e.g. 3"
                                value={formData.openings}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Application Deadline <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="deadline"
                                required
                                value={formData.deadline}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Posting Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all cursor-pointer"
                            >
                                <option value="OPEN">OPEN (Active for applicants)</option>
                                <option value="CLOSED">CLOSED (Archived)</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* SECTION 3: Requirements & Skill Chips */}
                <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                        <Tag size={13} className="text-slate-500" />
                        <span>Required Skills (Removable Skill Chips)</span>
                    </div>

                    {/* Skill Chips Container */}
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg min-h-[44px]">
                            {skillsList.length === 0 ? (
                                <span className="text-xs text-slate-400 font-normal">No skill chips added yet. Type below and press Enter.</span>
                            ) : (
                                skillsList.map((skill, index) => (
                                    <span
                                        key={index}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white border border-slate-200 text-slate-800 shadow-2xs"
                                    >
                                        <span>{skill}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleSkillRemove(skill)}
                                            className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 rounded cursor-pointer"
                                            title={`Remove ${skill}`}
                                        >
                                            <X size={12} />
                                        </button>
                                    </span>
                                ))
                            )}
                        </div>

                        {/* Add Skill Input */}
                        <div className="flex items-center gap-2">
                            <input
                                value={skillInput}
                                onChange={(e) => setSkillInput(e.target.value)}
                                onKeyDown={handleKeyDownSkill}
                                placeholder="Type a skill (e.g. React, Spring Boot) and press Enter"
                                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
                            />
                            <button
                                type="button"
                                onClick={handleSkillAdd}
                                className="btn-secondary py-1.5 px-3 text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                                <Plus size={13} />
                                <span>Add Skill</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* SECTION 4: Description */}
                <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                        <FileText size={13} className="text-slate-500" />
                        <span>Full Role Description</span>
                    </div>

                    <div>
                        <textarea
                            name="description"
                            required
                            placeholder="Provide comprehensive details about role expectations, daily responsibilities, and learning outcomes..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-xs font-medium transition-all"
                        />
                    </div>
                </div>

                {/* Form Action Controls */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn-secondary py-2 px-4 text-xs font-semibold cursor-pointer"
                    >
                        <span>Cancel</span>
                    </button>
                    <button
                        type="submit"
                        className="btn-primary py-2 px-5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                        <Check size={14} />
                        <span>{internship ? "Update Posting" : "Save Posting"}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}

export default InternshipForm;