import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import { invalidate, queryKeys } from "@/lib/queries";
import type { ResumeSection } from "@/types";

interface Props {
    open: boolean;
    /** Called when the profile is saved, and when the user skips this step. */
    onDone: () => void;
}

const API = import.meta.env.VITE_API_BASE_URL;

const updateProfile = async (fields: object) => {
    const res = await fetch(`${API}/user/update`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "The profile could not be saved");
};

const ProfileSetupModal = ({ open, onDone }: Props) => {
    const [linkedinUrl, setLinkedinUrl] = useState("");
    const [githubUrl, setGithubUrl] = useState("");
    const [interests, setInterests] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    const [age, setAge] = useState("");
    const [gender, setGender] = useState("");

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // First, so that a refused field (a wrong URL) does not leave a resume behind on every try.
            await updateProfile({
                linkedinUrl,
                githubUrl,
                interests: interests.split(",").map(i => i.trim()).filter(Boolean),
                age,
                gender,
            });

            if (file) {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("title", "Imported Resume");

                const parseRes = await fetch(`${API}/parser/parse`, {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                });

                const parsed = await parseRes.json();
                if (!parseRes.ok) throw new Error(parsed.error || "The resume could not be read");

                const sections: ResumeSection[] = parsed?.resume?.sections || [];
                await updateProfile({
                    skills: sections.flatMap((s) => (s.kind === "skills" ? s.groups.flatMap((g) => g.items) : [])),
                });
            }

            invalidate(queryKeys.profile, queryKeys.resumes);
            toast.success("Profile completed successfully");
            onDone();
        } catch (err) {
            console.error("Profile setup failed:", err);
            toast.error(errorMessage(err, "Something went wrong"));
        } finally {
            setLoading(false);
        }
    };


    return (
        <Dialog open={open} onOpenChange={(next) => !next && !loading && onDone()}>
            <DialogContent className="bg-white max-h-[90dvh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Complete Your Profile</DialogTitle>
                    <DialogDescription className="text-gray-500">
                        Everything here is optional. Your skills are read from the resume and used to match jobs.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSave} className="space-y-4">

                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 space-y-1">
                            <Label htmlFor="setup-age">Age</Label>
                            <Input id="setup-age" type="number" min={10} max={100} value={age} onChange={(e) => setAge(e.target.value)} />
                        </div>

                        <div className="flex-1 space-y-1">
                            <Label htmlFor="setup-gender">Gender</Label>
                            <select
                                id="setup-gender"
                                value={gender}
                                onChange={(e) => setGender(e.target.value)}
                                className="border border-gray-300 rounded-md px-3 py-2 w-full"
                            >
                                <option value="">Select</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="setup-linkedin">LinkedIn URL</Label>
                        <Input id="setup-linkedin" type="url" placeholder="https://www.linkedin.com/in/you" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="setup-github">GitHub URL</Label>
                        <Input id="setup-github" type="url" placeholder="https://github.com/you" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="setup-interests">Interests (comma separated)</Label>
                        <Input id="setup-interests" value={interests} onChange={(e) => setInterests(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="setup-resume">Resume (PDF)</Label>
                        <Input id="setup-resume" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                    </div>
                    <div className="flex gap-3">
                        <Button type="button" className="flex-1 border border-gray-300 bg-white text-gray-700 hover:bg-gray-100" onClick={onDone} disabled={loading}>
                            Skip for now
                        </Button>
                        <Button type="submit" className="flex-1 bg-[#252525] text-white hover:bg-black" disabled={loading}>
                            {loading ? "Saving..." : "Save & Continue"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ProfileSetupModal;
