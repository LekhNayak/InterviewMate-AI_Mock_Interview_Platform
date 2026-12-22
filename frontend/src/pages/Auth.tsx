import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ProfileSetupModal from "./ProfileSetupModel";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { toast } from "sonner";
import { Sparkles, ArrowLeft } from "lucide-react";
import { errorMessage } from "@/lib/errors";
import { clearCache } from "@/lib/queries";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const post = async (path: string, body: object = {}) => {
    const response = await fetch(`${BASE_URL}/user${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Something went wrong");
};

const Field = ({ id, label, ...input }: { id: string; label: string } & React.ComponentProps<"input">) => (
    <div className="space-y-2">
        <Label htmlFor={id}>{label}</Label>
        <Input id={id} required {...input} />
    </div>
);

const submitButton = "w-full bg-[#252525] text-white hover:bg-black";
const textButton = "text-sm text-gray-600 underline underline-offset-2 hover:text-gray-900 disabled:opacity-50";

/**
 * Two steps that share a form: ask for an emailed code, then send it back with the
 * other fields. Used to create an account and to reset a forgotten password.
 */
const CodeForm = ({ kind, onDone }: { kind: "signup" | "reset"; onDone: () => void }) => {
    const isSignup = kind === "signup";
    const requestPath = isSignup ? "/signup/request-otp" : "/password-reset/request";
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const run = async (action: () => Promise<void>) => {
        setLoading(true);
        try {
            await action();
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong"));
        } finally {
            setLoading(false);
        }
    };

    const requestCode = () => run(async () => {
        await post(requestPath, { email });
        setCodeSent(true);
        toast.success(isSignup ? "A code was sent to your email" : "If this email has an account, a code was sent to it");
    });

    const complete = () => run(async () => {
        await post(isSignup ? "/signup/complete" : "/password-reset/complete", { name, email, password, otp });
        clearCache();
        onDone();
    });

    return (
        <form
            onSubmit={(e) => { e.preventDefault(); (codeSent ? complete : requestCode)(); }}
            className="space-y-4 flex flex-col justify-between"
        >
            {isSignup && (
                <Field id="signup-name" label="Full Name" type="text" autoComplete="name" placeholder="John Doe" minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
            )}
            <Field
                id={`${kind}-email`} label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email}
                // The code belongs to the address it was sent to.
                onChange={(e) => { setEmail(e.target.value); setCodeSent(false); setOtp(""); }}
            />
            <Field
                id={`${kind}-password`} label={isSignup ? "Password" : "New password"} type="password" autoComplete="new-password"
                placeholder="At least 6 characters" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
            />
            {codeSent && (
                <div className="space-y-2">
                    <Field id={`${kind}-otp`} label="Code from the email" type="text" inputMode="numeric" autoComplete="one-time-code" autoFocus value={otp} onChange={(e) => setOtp(e.target.value.trim())} />
                    <p className="text-xs text-gray-500">
                        It expires in 5 minutes.{" "}
                        <button type="button" className="underline underline-offset-2 hover:text-gray-900" onClick={requestCode} disabled={loading}>
                            Send a new code
                        </button>
                    </p>
                </div>
            )}
            <Button type="submit" className={submitButton} disabled={loading}>
                {loading ? "Please wait..." : !codeSent ? "Email me a code" : isSignup ? "Create account" : "Change password"}
            </Button>
        </form>
    );
};

const Auth = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [resetting, setResetting] = useState(false);
    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [demoEnabled, setDemoEnabled] = useState(false);

    // The demo box is shown only when the server has a demo account.
    useEffect(() => {
        fetch(`${BASE_URL}/user/demo`)
            .then(res => (res.ok ? res.json() : null))
            .then(data => setDemoEnabled(Boolean(data?.enabled)))
            .catch(() => setDemoEnabled(false));
    }, []);

    const signIn = async (path: string, body?: object) => {
        setLoading(true);
        try {
            await post(path, body);
            clearCache();
            navigate("/dashboard");
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-dvh flex items-center justify-center bg-radial-gray relative overflow-hidden px-4 py-8">
            <div className="absolute inset-0 flex items-center justify-center z-0" aria-hidden>
                <div className="loader-ring scale-90 sm:scale-100">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="loader-dot"></div>
                    ))}
                </div>
            </div>

            <div className="w-full max-w-md z-20">
                <Button variant="ghost" className="mb-4" onClick={() => navigate("/")}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Button>

                <Card className="border border-gray-400 shadow-lg bg-white">
                    <CardHeader className="text-center">
                        <div className="mx-auto w-12 h-12 rounded-xl bg-[#252525] flex items-center justify-center mb-4">
                            <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <CardTitle className="text-2xl font-bold">
                            Welcome to InterviewMate
                        </CardTitle>
                        <CardDescription>
                            Your AI-powered career preparation platform
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <Tabs defaultValue="signin" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 gap-2">
                                <TabsTrigger
                                    value="signin"
                                    className="data-[state=active]:bg-[#252525] data-[state=active]:text-white text-black border border-gray-400"
                                >
                                    Sign In
                                </TabsTrigger>
                                <TabsTrigger
                                    value="signup"
                                    className="data-[state=active]:bg-[#252525] data-[state=active]:text-white text-black border border-gray-400"
                                >
                                    Sign Up
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="signin" className="min-h-80">
                                {resetting ? (
                                    <div className="space-y-4">
                                        <h2 className="text-sm font-semibold text-gray-800">Reset your password</h2>
                                        <CodeForm
                                            kind="reset"
                                            onDone={() => {
                                                toast.success("Password changed. You are signed in.");
                                                navigate("/dashboard");
                                            }}
                                        />
                                        <button type="button" className={textButton} onClick={() => setResetting(false)}>Back to sign in</button>
                                    </div>
                                ) : (
                                    <>
                                        {demoEnabled && (
                                            <button
                                                type="button"
                                                disabled={loading}
                                                className="w-full text-left mb-3 mt-1 flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 cursor-pointer hover:bg-amber-100 transition disabled:opacity-60"
                                                onClick={() => signIn("/demo-login")}
                                            >
                                                <span>
                                                    <span className="block text-xs font-semibold text-amber-700">Demo Account</span>
                                                    <span className="block text-[11px] text-amber-600">Look around without signing up. Other visitors share it.</span>
                                                </span>
                                                <span className="text-[11px] text-amber-700 font-medium border border-amber-300 rounded-lg px-2 py-0.5">Open</span>
                                            </button>
                                        )}
                                        <form
                                            onSubmit={(e) => { e.preventDefault(); signIn("/login", { email, password }); }}
                                            className="space-y-4 flex flex-col justify-between"
                                        >
                                            <Field id="signin-email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                                            <Field id="signin-password" label="Password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                                            <Button type="submit" className={submitButton} disabled={loading}>
                                                {loading ? "Signing in..." : "Sign In"}
                                            </Button>
                                            <button type="button" className={textButton} onClick={() => setResetting(true)}>Forgot your password?</button>
                                        </form>
                                    </>
                                )}
                            </TabsContent>

                            <TabsContent value="signup" className="min-h-80">
                                <CodeForm kind="signup" onDone={() => setProfileModalOpen(true)} />
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>

            <ProfileSetupModal open={profileModalOpen} onDone={() => navigate("/dashboard")} />
        </div>
    );
};

export default Auth;
