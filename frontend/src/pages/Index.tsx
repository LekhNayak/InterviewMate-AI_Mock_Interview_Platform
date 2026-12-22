import HeroSection from "@/components/HeroSection";
import CareerTimeline from "@/components/CareerTimeline";
import bgImage from "@/assets/bg.webp";
import { ArrowUpRight, Github, Globe, Linkedin, Mail, Phone } from "lucide-react";

const CONTACT = {
    email: "lekhnayak03@gmail.com",
    phone: "+91 9326456576",
    linkedin: "https://www.linkedin.com/in/lekh-nayak-9428aa280/",
    github: "https://www.github.com/LekhNayak",
    portfolio: "https://portfolio.lekh.online",
};

// Other projects, taken from portfolio.lekh.online and the GitHub profile. Most of the
// portfolio's repos are private (their GitHub links 404), so these point at live demos,
// or at the public repo where there is no demo.
const MORE_PROJECTS = [
    {
        name: "Collab Code",
        blurb: "Real-time collaborative code editor with live cursors and sandboxed execution.",
        href: "https://collabcode.lekh.online",
    },
    {
        name: "CtrlFixIt",
        blurb: "Competitive-coding platform with isolated judging. Ran live for 300+ participants.",
        href: "https://ctrlfixit.csispit.online",
    },
    {
        name: "Open Source Analytics",
        blurb: "GitHub analytics that score issue difficulty across 100+ repos.",
        href: "https://devquest.lekh.online",
    },
    {
        name: "GPU Access Portal",
        blurb: "Self-service portal to schedule and monitor GPU jobs on an HPC cluster.",
        href: "https://gpu.spit.ac.in",
    },
    {
        name: "Jalvani",
        blurb: "Groundwater forecasting for Maharashtra, 7 to 30 days ahead.",
        href: "https://github.com/LekhNayak/Jalvani-Groundwater_Forecasting_System",
    },
    {
        name: "ParcelPilot",
        blurb: "Governed AI support copilot with a policy engine and access control.",
        href: "https://parcelpilot-zeta.vercel.app",
    },
];

const Index = () => {

    return (
        <div className="min-h-screen "
            style={{ backgroundImage: `url(${bgImage})`, backgroundAttachment: "fixed" }}>

            {/* Hero Section */}
            <HeroSection />

            {/* Features Section */}
            <div className="px-4 sm:px-8 lg:px-16 pt-6 md:pt-20">
                <CareerTimeline />
            </div>

            {/* Benefits Section */}
            {/* <section className="container mx-auto px-16 py-20">
                <div className="w-full ">
                    <Card className="border-2 bg-linear-to-br from-card to-secondary">
                        <CardContent className="p-8 md:p-12">
                            <h2 className="text-3xl font-bold mb-8 text-center">
                                Why Choose InterviewMate?
                            </h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                {benefits.map((benefit, index) => (
                                    <div key={index} className="flex items-start gap-3">
                                        <CheckCircle className="h-6 w-6 text-success shrink-0 mt-1" />
                                        <p className="text-lg">{benefit}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section> */}



            {/* Footer */}
            {/* Footer */}
            <footer className="text-white">
                {/* Top CTA Section */}



                {/* Info Section */}
                <div className="px-6 sm:px-10 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_2fr_0.8fr] gap-10 bg-[#151515] text-gray-300">
                    {/* Brand Summary */}
                    <div>
                        <h3 className="text-xl font-semibold mb-4 text-white leading-tight">
                            InterviewMate
                        </h3>
                        <p className="text-sm text-gray-400">
                            Your intelligent career assistant for mastering resumes, interviews,
                            and skill growth. Powered by AI to help you land your dream job.
                        </p>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-sm text-gray-400 mb-3 uppercase">Contact</h4>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <a
                                    href={`mailto:${CONTACT.email}`}
                                    className="flex items-center gap-2 hover:text-white"
                                >
                                    <Mail size={16} className="shrink-0" />
                                    <span className="break-all">{CONTACT.email}</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
                                    className="flex items-center gap-2 hover:text-white"
                                >
                                    <Phone size={16} className="shrink-0" />
                                    {CONTACT.phone}
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* More projects */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <h4 className="text-sm text-gray-400 mb-3 uppercase">More Projects</h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                            {MORE_PROJECTS.map((project) => (
                                <li key={project.name}>
                                    <a
                                        href={project.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group block"
                                    >
                                        <span className="inline-flex items-center gap-1 font-medium text-white">
                                            {project.name}
                                            <ArrowUpRight
                                                size={14}
                                                className="text-gray-500 transition-colors group-hover:text-white"
                                            />
                                        </span>
                                        <span className="mt-0.5 block text-gray-400 group-hover:text-gray-300">
                                            {project.blurb}
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <a
                            href={CONTACT.portfolio}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-5 inline-block text-sm font-medium text-white underline underline-offset-4"
                        >
                            See all projects →
                        </a>
                    </div>

                    {/* Social */}
                    <div>
                        <h4 className="text-sm text-gray-400 mb-3 uppercase">Connect</h4>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <a
                                    href={CONTACT.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 hover:text-white"
                                >
                                    <Linkedin size={16} className="shrink-0" />
                                    LinkedIn
                                </a>
                            </li>
                            <li>
                                <a
                                    href={CONTACT.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 hover:text-white"
                                >
                                    <Github size={16} className="shrink-0" />
                                    GitHub
                                </a>
                            </li>
                            <li>
                                <a
                                    href={CONTACT.portfolio}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 hover:text-white"
                                >
                                    <Globe size={16} className="shrink-0" />
                                    Portfolio
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="text-center text-gray-100 text-sm px-4 py-6 bg-[#151515] border-t border-gray-700">
                    © {new Date().getFullYear()} InterviewMate. Empowering careers through intelligent preparation.
                </div>
            </footer>

        </div>
    );
};

export default Index;
