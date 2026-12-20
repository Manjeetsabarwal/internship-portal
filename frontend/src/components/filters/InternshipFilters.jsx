import { useState } from "react";
import { Search, MapPin, Briefcase, IndianRupee, X } from "lucide-react";

function InternshipFilters({ onSearch }) {
    const initialFilters = {
        title: "",
        location: "",
        remote: "",
        minStipend: ""
    };

    const [filters, setFilters] = useState(initialFilters);

    function handleChange(e) {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    }

    function search() {
        const data = { ...filters };
        if (data.title === "") delete data.title;
        if (data.location === "") delete data.location;

        if (data.remote === "") {
            delete data.remote;
        } else {
            data.remote = data.remote === "true";
        }

        if (data.minStipend === "") {
            delete data.minStipend;
        }

        onSearch(data);
    }

    function clearFilters() {
        setFilters(initialFilters);
        onSearch({});
    }

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
                {/* Search Title */}
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Search size={14} />
                    </div>
                    <input
                        name="title"
                        value={filters.title}
                        onChange={handleChange}
                        placeholder="Search job title..."
                        className="block w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all font-medium h-9.5"
                    />
                </div>

                {/* Location Filter */}
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <MapPin size={14} />
                    </div>
                    <input
                        name="location"
                        value={filters.location}
                        onChange={handleChange}
                        placeholder="City or remote..."
                        className="block w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all font-medium h-9.5"
                    />
                </div>

                {/* Work Mode Filter */}
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Briefcase size={14} />
                    </div>
                    <select
                        name="remote"
                        value={filters.remote}
                        onChange={handleChange}
                        className="block w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all cursor-pointer font-medium h-9.5"
                    >
                        <option value="">Work Mode</option>
                        <option value="true">Remote only</option>
                        <option value="false">On Site only</option>
                    </select>
                </div>

                {/* Min Stipend Filter */}
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <IndianRupee size={14} />
                    </div>
                    <input
                        type="number"
                        name="minStipend"
                        value={filters.minStipend}
                        onChange={handleChange}
                        placeholder="Min stipend (₹)..."
                        className="block w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all font-medium h-9.5"
                    />
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 h-9.5">
                    <button
                        onClick={search}
                        className="btn-primary flex-1 py-2 px-3 text-xs font-semibold h-full shadow-sm justify-center cursor-pointer"
                    >
                        Apply Filters
                    </button>
                    {(filters.title || filters.location || filters.remote || filters.minStipend) && (
                        <button
                            onClick={clearFilters}
                            className="p-2 border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all cursor-pointer h-full flex items-center justify-center shrink-0"
                            title="Clear Filters"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default InternshipFilters;