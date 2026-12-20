import { Link } from "react-router-dom";
import { Mail, ExternalLink } from "lucide-react";

function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
                {/* 4-Column Layout (Desktop), 2-Column (Tablet), 1-Column (Mobile) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                    {/* Column 1: Brand Section */}
                    <div className="space-y-3">
                        <Link to="/" className="flex items-center gap-2.5 w-fit group">
                            <img
                                src="/ncpl-logo.png"
                                alt="Nexcellent Consultancy Private Limited"
                                className="h-8 w-auto max-w-[10rem] object-contain group-hover:scale-105 transition-transform"
                            />
                            <span className="text-base font-extrabold text-white tracking-tight">
                            </span>
                        </Link>
                        <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                            Connecting students with meaningful internship opportunities and simplifying recruitment for hiring teams.
                        </p>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h3 className="text-white font-bold uppercase tracking-wider text-[11px] mb-3.5">
                            Quick Links
                        </h3>
                        <ul className="space-y-2 text-xs">
                            <li>
                                <Link to="/" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/internships" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Browse Internships
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    About
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Resources */}
                    <div>
                        <h3 className="text-white font-bold uppercase tracking-wider text-[11px] mb-3.5">
                            Resources
                        </h3>
                        <ul className="space-y-2 text-xs">
                            <li>
                                <Link to="/login" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Student Login
                                </Link>
                            </li>
                            <li>
                                <Link to="/register" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Student Registration
                                </Link>
                            </li>
                            <li>
                                <Link to="/admin/login" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Admin Login
                                </Link>
                            </li>
                            <li>
                                <Link to="/support" className="hover:text-blue-400 transition-colors inline-block py-0.5">
                                    Help & Support
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Connect */}
                    <div>
                        <h3 className="text-white font-bold uppercase tracking-wider text-[11px] mb-3.5">
                            Connect
                        </h3>
                        <p className="text-slate-400 text-xs leading-relaxed mb-3">
                            Get in touch or follow development updates:
                        </p>
                        <div className="flex items-center gap-2">
                            {/* GitHub SVG Icon */}
                            <a
                                href="https://github.com/shriyakushte28"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/50 transition-colors cursor-pointer"
                                title="GitHub Profile"
                            >
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                                </svg>
                            </a>

                            {/* LinkedIn SVG Icon */}
                            <a
                                href="https://linkedin.com/in/shriya-kushte"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/50 transition-colors cursor-pointer"
                                title="LinkedIn Profile"
                            >
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                                </svg>
                            </a>

                            {/* Mail Icon */}
                            <a
                                href="mailto:support@internsphere.com"
                                className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/50 transition-colors cursor-pointer"
                                title="Email Support"
                            >
                                <Mail size={15} />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar: Copyright & Developer Credit */}
                <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
                    <p>© {currentYear} InternSphere. All Rights Reserved.</p>

                    <div className="flex items-center gap-1.5 font-medium text-slate-400">
                        <span>Designed & Developed by</span>
                        <a
                            href="https://github.com/shriyakushte28"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-slate-200 hover:text-blue-400 transition-colors underline decoration-blue-500/40 underline-offset-4"
                        >
                            Shriya Kushte
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
