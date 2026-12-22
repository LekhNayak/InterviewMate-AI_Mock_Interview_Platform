import { lazy, Suspense, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/DashboardContent/TopNav";
import PageLoader from "@/components/PageLoader";

const DashboardHome = lazy(() => import("@/components/DashboardContent/DashboardHome"));
const Simulations = lazy(() => import("@/components/DashboardContent/Simulations"));
const ResumeBuilder = lazy(() => import("@/components/DashboardContent/ResumeBuilder"));
const ATSChecker = lazy(() => import("@/components/DashboardContent/ATSChecker"));
const JobFinder = lazy(() => import("@/components/DashboardContent/Jobfinder"));

export default function Dashboard() {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeMenu = searchParams.get("tab") || "Dashboard";
    const [search, setSearch] = useState("");

    const renderContent = () => {
        switch (activeMenu) {
            case "Simulations":
                return <Simulations search={search} setSearch={setSearch} />;

            case "Resume Building":
                return <ResumeBuilder />;

            case "Resume Analyzer":
            case "Resume ATS Checker": // the old name, for saved links
                return <ATSChecker />;

            case "Find Jobs":
                return <JobFinder />;

            default:
                return <DashboardHome />;
        }
    };

    return (
        <div className="h-dvh flex overflow-hidden">
            <Sidebar activeMenu={activeMenu} setActiveMenu={(tab) => setSearchParams({ tab })} />
            <main className="flex-1 min-w-0 overflow-hidden flex flex-col">
                <TopNav path={[activeMenu]} />
                {/* The area below TopNav. It scrolls; from lg, pages that fit the screen fill it with h-full. */}
                <div className="flex-1 min-h-0 overflow-y-auto">
                    <Suspense fallback={<PageLoader />}>{renderContent()}</Suspense>
                </div>
            </main>
        </div>
    );
}
