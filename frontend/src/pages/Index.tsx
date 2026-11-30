import HeroSection from "@/components/HeroSection";
import CareerTimeline from "@/components/CareerTimeline";
import bgImage from "@/assets/bg.png";
import { Github, Linkedin, Mail, Phone } from "lucide-react";

const CONTACT = {
    email: "lekhnayak03@gmail.com",
    phone: "+91 9326456576",
    linkedin: "https://www.linkedin.com/in/lekh-nayak-9428aa280/",
    github: "https://www.github.com/LekhNayak",
};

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
                <div className="px-6 sm:px-10 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 bg-[#151515] text-gray-300">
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

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-sm text-gray-400 mb-3 uppercase">Quick Links</h4>
                        <ul className="space-y-2 text-sm">
                            <li><a href="#" className="hover:text-white">Home</a></li>
                            <li><a href="#" className="hover:text-white">Features</a></li>
                            <li><a href="#" className="hover:text-white">Career Tools</a></li>
                            <li><a href="#" className="hover:text-white">Pricing</a></li>
                            <li><a href="#" className="hover:text-white">Contact</a></li>
                        </ul>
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
