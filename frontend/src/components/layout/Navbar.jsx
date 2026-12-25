import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";

function Navbar() {
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { label: "Home", path: "/" },
        { label: "Browse Internships", path: "/internships" },
        { label: "About Portal", path: "/about" },
        { label: "Contact Support", path: "/contact" },
        { label: "Help", path: "/support" }
    ];

    return (
        <nav className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 transition-all">
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-y-2">

                {/* Brand Logo */}
                <Link
                    to="/"
                    className="flex min-w-0 shrink items-center gap-2.5 group cursor-pointer"
                >
                    <img
                        src="/ncpl-logo.png"
                        alt="Nexcellent Consultancy Private Limited"
                        className="h-9 w-auto max-w-[8rem] object-contain group-hover:scale-105 transition-transform sm:max-w-[10rem]"
                    />

                    <span className="text-base font-extrabold tracking-tight text-slate-900">
                    </span>
                </Link>


                {/* Navigation Links - Desktop */}
                <ul className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <li key={item.path}>
                                <Link
                                    to={item.path}
                                    className={`transition-colors py-1 px-0.5 border-b-2 ${
                                        isActive
                                            ? "text-blue-600 border-blue-600 font-bold"
                                            : "border-transparent text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>


                {/* Authentication Actions */}
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">

                    <Link
                        to="/login"
                        className="btn-secondary py-1.5 px-2 text-xs sm:px-3"
                    >
                        Sign in
                    </Link>

                    <Link
                        to="/register"
                        className="btn-primary py-1.5 px-2 text-xs sm:px-3"
                    >
                        Create Account
                    </Link>

                    <Link to="/admin/login" className="hidden lg:inline text-[11px] font-semibold text-slate-500 hover:text-slate-900 px-1">
                        Admin
                    </Link>

                    <Link to="/instructor/login" className="hidden lg:inline text-[11px] font-semibold text-slate-500 hover:text-slate-900 px-1">
                        Instructor
                    </Link>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 md:hidden ml-1 cursor-pointer"
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>

                </div>

            </div>

            {/* Mobile Navigation Drawer */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-slate-100 bg-white px-6 py-3 space-y-2 shadow-lg">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`block text-xs font-semibold py-1.5 ${
                                    isActive ? "text-blue-600 font-bold" : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </div>
            )}
        </nav>
    );
}

export default Navbar;
