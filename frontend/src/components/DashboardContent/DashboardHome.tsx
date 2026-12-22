import { useState, useEffect } from "react";
const API = import.meta.env.VITE_API_BASE_URL;
import ProgressGraph from "../profile/progressbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Github, Linkedin, Mail, SquareArrowOutUpRight, Pencil } from "lucide-react";
import profileimg from "@/assets/profile.jpg";
import InterviewCalendar from "../profile/interviewcalender";
import CodeforcesCard from "../progress/codeforces";
import LeetCodeCard from "../progress/leetcode";
import type { User } from "@/types";
import { setCachedProfile, useProfile } from "@/lib/queries";

type FieldKey = "name" | "email" | "age" | "gender" | "skills" | "interests" | "githubUrl" | "linkedinUrl" | "codeforcesUrl" | "leetcodeUrl";

const FIELDS: ({ key: FieldKey; label: string; wide?: boolean } & React.ComponentProps<"input">)[] = [
    { key: "name", label: "Name", required: true, minLength: 2 },
    { key: "email", label: "Email", disabled: true },
    { key: "age", label: "Age", type: "number", min: 10, max: 100 },
    { key: "gender", label: "Gender" },
    { key: "skills", label: "Skills (comma separated)" },
    { key: "interests", label: "Interests (comma separated)" },
    { key: "githubUrl", label: "GitHub URL", type: "url", wide: true },
    { key: "linkedinUrl", label: "LinkedIn URL", type: "url", wide: true },
    { key: "codeforcesUrl", label: "Codeforces URL", type: "url", wide: true },
    { key: "leetcodeUrl", label: "LeetCode URL", type: "url", wide: true },
];

export default function DashboardHome() {
    const { data: profile } = useProfile();
    const mongoUser = profile ?? null;
    const [editMode, setEditMode] = useState(false);
    const [profileForm, setProfileForm] = useState({
        name: "",
        email: "",
        age: "",
        gender: "",
        githubUrl: "",
        linkedinUrl: "",
        codeforcesUrl: "",
        leetcodeUrl: "",
        skills: "",
        interests: "",
    });
    // Fill the edit form from the cached profile whenever it changes, but never
    // while the user is editing; leaving edit mode resets it to the saved values.
    useEffect(() => {
        if (!profile || editMode) return;
        setProfileForm({
            name: profile.name || "",
            email: profile.email || "",
            age: profile.age ? String(profile.age) : "",
            gender: profile.gender || "",
            githubUrl: profile.githubUrl || "",
            linkedinUrl: profile.linkedinUrl || "",
            codeforcesUrl: profile.codeforcesUrl || "",
            leetcodeUrl: profile.leetcodeUrl || "",
            skills: (profile.skills || []).join(", "),
            interests: (profile.interests || []).join(", ")
        });
    }, [profile, editMode]);


    const handleChange = (field: string, value: string) => {
        setProfileForm((prev) => ({ ...prev, [field]: value }));
    };
    const handleSave = async () => {
        const payload = {
            name: profileForm.name,
            age: Number(profileForm.age),
            gender: profileForm.gender,
            githubUrl: profileForm.githubUrl,
            linkedinUrl: profileForm.linkedinUrl,
            codeforcesUrl: profileForm.codeforcesUrl,
            leetcodeUrl: profileForm.leetcodeUrl,
            skills: profileForm.skills.split(",").map(s => s.trim().toLowerCase()).filter(Boolean),
            interests: profileForm.interests.split(",").map(s => s.trim().toLowerCase()).filter(Boolean)
        };

        try {
            const res = await fetch(`${API}/user/update`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (!data.success) {
                toast.error(data.message || "Update failed");
                return;
            }

            const updatedUser: User = data.user;
            setCachedProfile(updatedUser);
            setEditMode(false);
            toast.success("Profile updated successfully");
        } catch {
            toast.error("Something went wrong while updating");
        }
    };


    const displayLimit = 5;
    return (
        // Below lg the cards stack and the page scrolls; from lg two columns that fill at least the screen.
        <div className="flex bg-white gap-4 p-2 lg:min-h-full">
            <div className="flex flex-col lg:flex-row gap-4 text-gray-900 w-full">
                {/* Left Column */}
                <div className="w-full lg:w-[350px] shrink-0 grid gap-4 md:grid-cols-2 lg:flex lg:flex-col">
                    {/* vertical layout with full height */}

                    {/* Profile Card */}
                    <div className="flex-1 bg-white rounded-2xl border border-gray-200 p-4 flex flex-col justify-between">
                        <div className="flex-1">
                            <div className="flex items-center space-x-4 relative">
                                <img
                                    src={mongoUser?.avatarUrl || profileimg}
                                    alt=""
                                    className="w-20 h-20 rounded-full border border-[#d5d5d5]"
                                />
                                <div className="w-full text-center">
                                    <h2 className="text-lg font-semibold text-gray-900 flex gap-2 items-center">
                                        {mongoUser?.name}
                                        <p className="text-sm font-normal text-gray-500">#{mongoUser?._id?.slice(-6)}</p>
                                    </h2>
                                    <div className="flex text-sm items-center text-gray-500">
                                        <Mail size={14} className="mr-2" /> {mongoUser?.email}
                                    </div>
                                    <Button
                                        size="sm"
                                        className="absolute right-0 top-0"
                                        aria-label="Edit profile"
                                        onClick={() => setEditMode(true)}
                                    >
                                        <Pencil />
                                    </Button>
                                </div>
                            </div>
                            <hr className="border-gray-200 my-4" />

                            <div className="space-y-4 text-sm">
                                <div>
                                    <p className="text-[0.8rem] text-gray-400">-- Skills</p>
                                    <div className="flex flex-wrap gap-1">
                                        {(mongoUser?.skills?.slice(0, displayLimit) || []).map((skill: string) => (
                                            <span key={skill} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[0.8rem] text-gray-400">-- Interests</p>
                                    <div className="flex flex-wrap gap-1">
                                        {(mongoUser?.interests?.slice(0, displayLimit) || []).map((interest: string) => (
                                            <span key={interest} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                                                {interest}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between space-x-4 pt-3 border-t border-gray-200 mt-4">
                                {mongoUser?.linkedinUrl && (
                                    <button
                                        onClick={() => window.open(mongoUser.linkedinUrl, "_blank")}
                                        className="flex items-center text-gray-800 text-sm hover:underline"
                                    >
                                        <Linkedin size={16} className="mr-2" /> LinkedIn <SquareArrowOutUpRight size={16} className="ml-2" />
                                    </button>
                                )}
                                {mongoUser?.githubUrl && (
                                    <button
                                        onClick={() => window.open(mongoUser.githubUrl, "_blank")}
                                        className="flex items-center text-gray-800 text-sm hover:underline"
                                    >
                                        <Github size={16} className="mr-2" /> GitHub <SquareArrowOutUpRight size={16} className="ml-2" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* GitHub / Interview Calendar */}
                    <div className="flex-1">
                        <InterviewCalendar userId={mongoUser?._id || ""} />
                    </div>

                </div>


                {/* Right Column */}
                <div className="flex-1 min-w-0 flex flex-col space-y-4">
                    <ProgressGraph />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                        {/* Codeforces placeholder */}
                        <CodeforcesCard codeforcesLink={mongoUser?.codeforcesUrl || ""} />
                        <LeetCodeCard leetcodeLink={mongoUser?.leetcodeUrl || ""} />
                    </div>
                </div>
            </div>

            <Dialog open={editMode} onOpenChange={setEditMode}>
                <DialogContent aria-describedby={undefined} className="bg-white rounded-2xl p-4 sm:p-6 sm:max-w-[700px] max-h-[90dvh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {FIELDS.map(({ key, label, wide, ...input }) => (
                                <div key={key} className={`flex flex-col ${wide ? "sm:col-span-2" : ""}`}>
                                    <label htmlFor={`profile-${key}`} className="text-[0.8rem] text-gray-500">{label}</label>
                                    {key === "gender" ? (
                                        <select
                                            id="profile-gender"
                                            className="border rounded-md px-2 py-2"
                                            value={profileForm.gender}
                                            onChange={(e) => handleChange("gender", e.target.value)}
                                        >
                                            <option value="">Select</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    ) : (
                                        <Input id={`profile-${key}`} value={profileForm[key]} onChange={(e) => handleChange(key, e.target.value)} {...input} />
                                    )}
                                </div>
                            ))}
                        </div>
                        <Button type="submit" className="w-full mt-4 bg-[#252525] text-[#f9f9f9] hover:bg-black">
                            Save Changes
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div >
    );
}
