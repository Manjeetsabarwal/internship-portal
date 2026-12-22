import DashboardLayout from "../../layouts/DashboardLayout";
import WelcomeBanner from "../../components/dashboard/WelcomeBanner";
import SummaryCards from "../../components/dashboard/SummaryCards";
import RecommendedInternships from "../../components/dashboard/RecommendedInternships";
import LatestInternships from "../../components/dashboard/LatestInternships";
import RecentApplications from "../../components/dashboard/RecentApplications";
import ProfileCompletion from "../../components/dashboard/ProfileCompletion";
import QuickActions from "../../components/dashboard/QuickActions";
import AcceptanceLetterCTA from "../../components/dashboard/AcceptanceLetterCTA";

function Dashboard() {
    return (
        <DashboardLayout>
            <div className="space-y-4">
                <AcceptanceLetterCTA />
                {/* Header Welcome Banner */}
                <WelcomeBanner />

                {/* KPI Metrics Dashboard Grid */}
                <SummaryCards />

                {/* Primary Dashboard Content Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Left Column: Recommendations & Recent Applications */}
                    <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
                        <div className="space-y-5">
                            <RecommendedInternships />
                            <RecentApplications />
                        </div>
                    </div>

                    {/* Right Column: Profile Audit, Quick Shortcuts & Latest Openings */}
                    <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
                        <div className="space-y-5">
                            <ProfileCompletion />
                            <QuickActions />
                            <LatestInternships />
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

export default Dashboard;
