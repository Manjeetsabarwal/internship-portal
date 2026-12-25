import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function PublicLayout({ children }) {
    return (
        <div className="min-h-screen w-full min-w-0 overflow-x-hidden bg-slate-50 flex flex-col">
            <Navbar />

            <main className="flex-1 min-w-0">
                {children}
            </main>

            <Footer />
        </div>
    );
}

export default PublicLayout;
