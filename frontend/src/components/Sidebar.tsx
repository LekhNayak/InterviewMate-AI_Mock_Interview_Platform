import { useEffect, useState } from "react";
const API = import.meta.env.VITE_API_BASE_URL;
import {
    LayoutDashboard,
    PlayCircle,
    FileUser,
    ScanSearch,
    PanelLeft,
    PanelRight,
    LogOut,
    Briefcase,
    X,
    Sparkle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { clearServiceToken } from "@/lib/serviceToken";
import { clearCache, useProfile } from "@/lib/queries";
import { setNavOpen, useNavOpen } from "@/lib/navDrawer";
import type { User } from "@/types";

interface SidebarProps {
    activeMenu: string;
    setActiveMenu: (menu: string) => void;
}

const menu = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Simulations", icon: PlayCircle },
    { label: "Resume Building", icon: FileUser },
    { label: "Resume Analyzer", icon: ScanSearch },
    { label: "Find Jobs", icon: Briefcase },
];

/**
 * The app's navigation. From the lg breakpoint it is a column beside the page, which
 * starts collapsed below 1280px so the page keeps its room. Below lg it is a drawer
 * that the menu button in TopNav opens.
 */
export default function Sidebar({ activeMenu, setActiveMenu }: SidebarProps) {
    const [expanded, setExpanded] = useState(() => typeof window === "undefined" || window.innerWidth >= 1280);
    const [showLogout, setShowLogout] = useState(false);
    const drawerOpen = useNavOpen();
    const navigate = useNavigate();
    const { data: profile } = useProfile();
    // Until the profile loads (or if it fails), show the copy saved at the last load.
    const [storedUser] = useState<User | null>(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    });
    const mongoUser = profile ?? storedUser;

    // The drawer closes with Escape, and by itself when the window grows to the desktop layout.
    useEffect(() => {
        if (!drawerOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
        const wide = window.matchMedia("(min-width: 1024px)");
        const onWide = () => wide.matches && setNavOpen(false);
        document.addEventListener("keydown", onKey);
        wide.addEventListener("change", onWide);
        return () => {
            document.removeEventListener("keydown", onKey);
            wide.removeEventListener("change", onWide);
        };
    }, [drawerOpen]);

    // Leaving the page (for example to the interview) must not leave the drawer open.
    useEffect(() => () => setNavOpen(false), []);

    const handleLogout = async () => {
        try {
            // The session cookie is HTTP-only, so only the server can clear it.
            await fetch(`${API}/user/logout`, { method: "PUT", credentials: "include" });
        } catch (err) {
            console.error("Logout request failed:", err);
        }
        clearServiceToken();
        clearCache();
        localStorage.removeItem("user");
        setNavOpen(false);
        navigate("/auth");
    };

    // ✅ Unified user display
    const displayName =
        mongoUser?.name ||
        mongoUser?.email ||
        "Guest User";

    const displayEmail =
        mongoUser?.email || "guest@example.com";

    const initial = displayName.charAt(0).toUpperCase();

    const choose = (label: string) => {
        setActiveMenu(label);
        setNavOpen(false);
    };

    const panel = (wide: boolean, inDrawer: boolean) => (
        <aside
            className={`flex h-full flex-col justify-between bg-[#F9F9F9] border-[#E5E5E5] border rounded-2xl transition-all duration-300 ${inDrawer ? "w-full px-4" : wide ? "w-62 px-4" : "w-13 px-2"
                }`}
        >
            <div>
                <div
                    className={`flex items-center py-5 h-20 border-b border-gray-300 ${wide ? "justify-between" : "justify-center"
                        }`}
                >
                    {wide && (
                        <div className="flex items-center gap-2">
                            <Sparkle aria-hidden="true" className="h-6 w-6 shrink-0 rounded-full bg-[#252525] text-white" />
                            <div>
                                <h1 className="font-semibold text-base">InterviewMate</h1>
                                <p className="text-xs text-gray-500">AI Interview Prep</p>
                            </div>
                        </div>
                    )}
                    {inDrawer ? (
                        <button
                            onClick={() => setNavOpen(false)}
                            aria-label="Close the menu"
                            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    ) : (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            aria-label={expanded ? "Collapse the sidebar" : "Expand the sidebar"}
                            className="text-gray-500 hover:text-gray-700 transition"
                        >
                            {expanded ? (
                                <PanelLeft className="h-5 w-5" />
                            ) : (
                                <PanelRight className="h-5 w-5" />
                            )}
                        </button>
                    )}
                </div>

                <ul className="space-y-1 mt-4">
                    {menu.map((item) => (
                        <li key={item.label}>
                        <button
                            type="button"
                            onClick={() => choose(item.label)}
                            title={wide ? undefined : item.label}
                            aria-label={item.label}
                            aria-current={activeMenu === item.label ? "page" : undefined}
                            className={`flex w-full items-center gap-3 text-sm px-2 py-2 rounded-xl cursor-pointer transition-all ${activeMenu === item.label
                                ? "bg-[#EAEAEA] text-black"
                                : "text-gray-700 hover:bg-[#EAEAEA] hover:text-black"
                                }`}
                        >
                            <item.icon className="h-5 w-5 shrink-0 text-gray-500" />
                            {wide && <span>{item.label}</span>}
                        </button>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="relative border-t border-gray-300 pt-2 pb-2">
                <button
                    type="button"
                    onClick={() => setShowLogout((prev) => !prev)}
                    aria-label="Account menu"
                    aria-expanded={showLogout}
                    className={`flex w-full items-center text-left gap-3 cursor-pointer rounded-xl hover:bg-gray-100 transition ${wide ? "px-3 py-2" : "p-2 px-1 justify-center"
                        }`}
                >
                    <span
                        aria-hidden
                        className="w-6 h-6 shrink-0 rounded-full bg-gray-300 text-gray-700 text-xs font-semibold flex items-center justify-center"
                    >
                        {initial}
                    </span>
                    {wide && (
                        <div className="flex min-w-0 flex-col">
                            <p className="text-sm font-medium leading-tight truncate">
                                {displayName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                                {displayEmail}
                            </p>
                        </div>
                    )}
                </button>

                {showLogout && (
                    <div
                        className={`absolute bottom-16 ${wide ? "left-3 w-[90%]" : "left-14 w-48"
                            } z-10`}
                    >
                        <div className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-100"
                            >
                                <LogOut className="h-4 w-4" />
                                Log Out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );

    return (
        <>
            <div className="hidden lg:flex h-dvh shrink-0 bg-white items-stretch border-r border-gray-200">
                <div className="p-2 flex">{panel(expanded, false)}</div>
            </div>

            {drawerOpen && (
                <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" onClick={() => setNavOpen(false)} />
                    <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] p-2">{panel(true, true)}</div>
                </div>
            )}
        </>
    );
}
