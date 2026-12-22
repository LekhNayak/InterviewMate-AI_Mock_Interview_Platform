import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, MapPin, Briefcase } from "lucide-react";
import { toast } from "sonner";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/DashboardContent/TopNav";
import { invalidate, queryKeys, useMyJds } from "@/lib/queries";
import { queryClient } from "@/lib/queryClient";

const API = import.meta.env.VITE_API_BASE_URL;

interface JD {
    _id: string;
    title: string;
    company: string;
    location: string;
    jobType: string;
    requiredSkills: string[];
    description: string;
    createdAt: string;
}


export default function JdOnboarding() {
    const navigate = useNavigate();
    const { data, isLoading: loading, isError } = useMyJds<JD>();
    const jds = data ?? [];
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const [confirmId, setConfirmId] = useState<string | null>(null);

    useEffect(() => {
        if (isError) toast.error("Failed to load your JDs");
    }, [isError]);

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        try {
            const res = await fetch(`${API}/jd/${id}`, { method: "DELETE", credentials: "include" });
            const data = await res.json();
            if (data.success) {
                queryClient.setQueryData<JD[]>(queryKeys.myJds, prev => (prev ?? []).filter(j => j._id !== id));
                invalidate(queryKeys.jds);
                toast.success("JD deleted");
            } else toast.error(data.error || "Failed to delete JD");
        } catch {
            toast.error("Network error deleting JD");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="h-dvh flex overflow-hidden">
            <Sidebar activeMenu="Simulations" setActiveMenu={() => navigate("/dashboard?tab=Simulations")} />
            <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
                <TopNav path={["Simulations", "My Uploads"]} />
                <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6 w-full">
                    <button
                        onClick={() => navigate("/dashboard?tab=Simulations")}
                        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Simulations
                    </button>

                    <h1 className="text-2xl font-semibold text-gray-800 mb-1">My Uploads</h1>
                    <p className="text-sm text-gray-400 mb-6">Job descriptions you've uploaded for interview simulations</p>

                    {loading ? (
                        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">Loading...</div>
                    ) : jds.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 text-gray-400 gap-2">
                            <Briefcase className="h-10 w-10 opacity-30" />
                            <p className="text-sm">No job descriptions uploaded yet</p>
                            <button onClick={() => navigate("/dashboard?tab=Simulations")} className="mt-2 text-sm text-gray-600 hover:underline">
                                Go upload one →
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {jds.map(jd => (
                                <div key={jd._id} className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-3 hover:shadow-md transition">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h2 className="font-semibold text-gray-800 text-sm leading-tight">{jd.title || "Untitled"}</h2>
                                            <p className="text-xs text-gray-500 mt-0.5">{jd.company || "Unknown Company"}</p>
                                        </div>
                                        {confirmId === jd._id ? (
                                            <div className="flex shrink-0 gap-1">
                                                <button autoFocus onClick={() => setConfirmId(null)} className="rounded-lg border border-gray-300 px-2 py-1 text-xs hover:bg-gray-100">Keep</button>
                                                <button
                                                    onClick={() => handleDelete(jd._id)}
                                                    disabled={deletingId === jd._id}
                                                    className="rounded-lg bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700 disabled:opacity-50"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setConfirmId(jd._id)}
                                                aria-label={`Delete ${jd.title || "this job description"}`}
                                                className="text-gray-400 hover:text-red-500 transition shrink-0"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                        {jd.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {jd.location}</span>}
                                        {jd.jobType && <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" /> {jd.jobType}</span>}
                                    </div>

                                    {jd.requiredSkills?.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {jd.requiredSkills.slice(0, 4).map(skill => (
                                                <span key={skill} className="bg-gray-100 text-gray-600 text-[11px] px-2 py-0.5 rounded-full">{skill}</span>
                                            ))}
                                            {jd.requiredSkills.length > 4 && (
                                                <span className="text-[11px] text-gray-400 px-1">+{jd.requiredSkills.length - 4} more</span>
                                            )}
                                        </div>
                                    )}

                                    <p className="text-xs text-gray-400 line-clamp-2 mt-auto">{jd.description}</p>

                                    <div className="flex items-center justify-between mt-1">
                                        <span className="text-[11px] text-gray-300">{new Date(jd.createdAt).toLocaleDateString()}</span>
                                        <button
                                            onClick={() => navigate(`/dashboard?tab=Simulations&job=${jd._id}`)}
                                            className="text-xs bg-black text-white px-3 py-1.5 rounded-xl hover:bg-gray-800 transition"
                                        >
                                            Simulate
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

        </div>
    );
}
