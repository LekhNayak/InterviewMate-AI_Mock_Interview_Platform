import { useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import Sidebar from "@/components/Sidebar";

import DashboardHome from "@/components/DashboardContent/DashboardHome";
import Simulations from "@/components/DashboardContent/Simulations";
import ResumeBuilder from "@/components/DashboardContent/ResumeBuilder";
import ATSChecker from "@/components/DashboardContent/ATSChecker";
import TopNav from "@/components/DashboardContent/TopNav";
import JobFinder from "@/components/DashboardContent/Jobfinder";

export default function Dashboard() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeMenu, setActiveMenu] = useState(searchParams.get("tab") || "");
    const [search, setSearch] = useState("");

    const handleMenuChange = (menu: string) => {
        setActiveMenu(menu);
        setSearchParams({ tab: menu }, { replace: true });
    };

    // The area below TopNav. It scrolls; from lg, pages that fit the screen fill it with h-full.
    const scroll = (children: ReactNode) => (
        <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
    );

  const renderContent = () => {
    switch (activeMenu) {
        case "Dashboard":
            return scroll(<DashboardHome />);

        case "Simulations":
            return scroll(<Simulations search={search} setSearch={setSearch} />);

        case "Resume Building":
            return scroll(<ResumeBuilder />);

        case "Resume Analyzer":
        case "Resume ATS Checker": // the old name, for saved links
            return scroll(<ATSChecker />);

        case "Find Jobs":
            return scroll(<JobFinder />);

        default:
            return scroll(<DashboardHome />);
    }
};

    return (
        <div className="h-dvh flex overflow-hidden">
            <Sidebar activeMenu={activeMenu} setActiveMenu={handleMenuChange} />
            <main className="flex-1 min-w-0 overflow-hidden flex flex-col">
                <TopNav path={[activeMenu || "Dashboard"]} />
                {renderContent()}
            </main>
        </div>
    );
}
