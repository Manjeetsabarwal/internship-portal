import { useState, useEffect } from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminTopNavbar from "../components/admin/AdminTopNavbar";

function AdminLayout({ children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Prevent body scrolling while the mobile navigation drawer is open
    useEffect(() => {
        if (isSidebarOpen) {
            document.body.classList.add("overflow-hidden");
        } else {
            document.body.classList.remove("overflow-hidden");
        }
        return () => {
            document.body.classList.remove("overflow-hidden");
        };
    }, [isSidebarOpen]);

    return (
        <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-slate-50 text-slate-600">
            {/* Left admin navigation sidebar */}
            <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Backdrop overlay for mobile drawer */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Main console viewport */}
            <div className="flex-1 flex min-w-0 flex-col overflow-x-hidden overflow-y-auto">
                <AdminTopNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
                <main className="flex-1 min-w-0 p-4 md:p-6 max-w-7xl w-full mx-auto space-y-4">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
