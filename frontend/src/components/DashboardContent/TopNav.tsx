import { Menu } from "lucide-react";
import { setNavOpen } from "@/lib/navDrawer";

interface TopNavProps {
    /** Breadcrumb after the app name, for example ["Simulations", "Reviews"]. */
    path: string[];
}

export default function TopNav({ path }: TopNavProps) {
    const trail = ["InterviewMate", ...path];

    return (
        <div className="p-2 pb-0 shrink-0">
            <nav
                aria-label="Breadcrumb"
                className="w-full flex items-center gap-2 px-3 sm:px-6 py-2 lg:py-3 bg-[#F9F9F9] border-[#E5E5E5] border rounded-2xl"
            >
                {/* Below lg the sidebar is a drawer, opened from here. */}
                <button
                    type="button"
                    onClick={() => setNavOpen(true)}
                    aria-label="Open the menu"
                    className="lg:hidden -ml-1 rounded-lg p-1.5 text-gray-600 hover:bg-gray-200/70 hover:text-gray-900 transition"
                >
                    <Menu className="h-5 w-5" />
                </button>
                <ol className="min-w-0 text-sm text-gray-600 flex items-center gap-2">
                    {trail.map((item, i) => {
                        const last = i === trail.length - 1;
                        return (
                            // On phones only the current page and its parent fit.
                            <li
                                key={item}
                                className={`flex min-w-0 items-center gap-2 ${i < trail.length - 2 ? "hidden sm:flex" : ""}`}
                                aria-current={last ? "page" : undefined}
                            >
                                <span className={`truncate ${last ? "font-medium text-gray-800" : "opacity-70"}`}>{item}</span>
                                {!last && <span className="opacity-50" aria-hidden>/</span>}
                            </li>
                        );
                    })}
                </ol>
            </nav>
        </div>
    );
}
