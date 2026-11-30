import React, { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

// Matches Tailwind's `md`: from here the five steps sit side by side in a row.
const ROW_QUERY = "(min-width: 768px)";
// How much scrolling (in vh) each step stays active for while the timeline is pinned.
const STEP_SCROLL_VH = 25;

interface TimelineEvent {
    id: string;
    title: string;
    description: string;
}

interface CareerTimelineProps {
    events?: TimelineEvent[];
    title?: string;
    subtitle?: string;
}

const CareerTimeline: React.FC<CareerTimelineProps> = ({
    events,
    title = "Powerful Tools for Career Success",
    subtitle = "Everything you need to prepare for interviews and land your dream job",
}) => {
    const sample: TimelineEvent[] = [
        {
            id: "resume-analyzer",
            title: "Resume Analyzer",
            description:
                "Upload a PDF resume and edit it as fields: education, skills, projects and activities.",
        },
        {
            id: "jd-comparator",
            title: "JD Comparator",
            description:
                "Upload a job description and see which of its keywords your resume is missing.",
        },
        {
            id: "ats-score",
            title: "Resume Analyzer",
            description:
                "Match your resume against any job: an ATS score, requirement-by-requirement evidence and fixes.",
        },
        {
            id: "job-finder",
            title: "Job Finder",
            description:
                "Search recent LinkedIn jobs, sorted by how many of your skills they mention.",
        },
        {
            id: "mock-interview",
            title: "Mock Interview & Scoring",
            description:
                "Answer an AI interviewer by voice or text, then get scores, feedback and a transcript.",
        },
    ];

    const items = events && events.length > 0 ? events : sample;
    const [activeIndex, setActiveIndex] = useState(0);
    const isRow = useMediaQuery(ROW_QUERY);
    const trackRef = useRef<HTMLDivElement>(null);
    const blockRef = useRef<HTMLDivElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const spacerRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

    // Pinning only makes sense if the whole heading + timeline block fits on screen.
    const [fits, setFits] = useState(true);
    useEffect(() => {
        const block = blockRef.current;
        if (!block) return;
        const check = () => setFits(block.offsetHeight <= window.innerHeight);
        check();
        const observer = new ResizeObserver(check);
        observer.observe(block);
        window.addEventListener("resize", check);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", check);
        };
    }, []);
    const pinned = isRow && fits;

    // The active step follows the scroll position:
    //  - pinned: the heading + timeline stick to the top of the screen and each
    //    step takes its turn as the page scrolls through the spacer below them.
    //  - row layout that doesn't fit on screen: the row's trip up the screen is
    //    split evenly between the steps.
    //  - stacked (phones): the step nearest the middle of the screen is active.
    useEffect(() => {
        const count = items.length;
        let frame = 0;

        const update = () => {
            frame = 0;
            let next = 0;

            if (pinned) {
                const track = trackRef.current;
                const travel = spacerRef.current?.offsetHeight ?? 0;
                if (!track || travel <= 0) return;
                const scrolled = -track.getBoundingClientRect().top;
                next = Math.floor((scrolled / travel) * count);
            } else if (isRow) {
                const row = rowRef.current;
                if (!row) return;
                // 0 while the row is at 80% of the screen height, 1 once it reaches 20%.
                const from = window.innerHeight * 0.8;
                const to = window.innerHeight * 0.2;
                const progress = (from - row.getBoundingClientRect().top) / (from - to);
                next = Math.floor(progress * count);
            } else {
                const middle = window.innerHeight / 2;
                let nearest = Infinity;
                itemRefs.current.slice(0, count).forEach((el, i) => {
                    if (!el) return;
                    const box = el.getBoundingClientRect();
                    const distance = Math.abs(box.top + box.height / 2 - middle);
                    if (distance < nearest) {
                        nearest = distance;
                        next = i;
                    }
                });
            }

            setActiveIndex(Math.min(count - 1, Math.max(0, next)));
        };

        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [pinned, isRow, items.length]);

    const benefits = [
        "AI-powered insights to boost your interview readiness",
        "End-to-end preparation, from resume to mock interview",
        "Personalized improvement feedback using LLMs",
        "Smart ATS compatibility and resume optimization",
        "Job search matched to the skills on your profile",
    ];

    return (
        <section className="w-full pb-12 md:pb-20 px-0 sm:px-6">
            {/* Scroll track: the pinned block below sticks until the spacer has scrolled past */}
            <div ref={trackRef} className="relative">
                <div ref={blockRef} className={`pt-12 md:pt-20 ${pinned ? "sticky top-0" : ""}`}>
                    {/* Header */}
                    <div className="text-center mb-12 md:mb-24">
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            {title}
                        </h2>
                        <p className="text-lg md:text-xl text-gray-700 max-w-2xl mx-auto">
                            {subtitle}
                        </p>
                    </div>

                    {/* Timeline */}
                    <div ref={rowRef} className="relative w-full max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-start md:justify-between gap-10">
                        {/* Line */}
                        <div className="hidden md:block absolute top-[20px] left-0 right-0 border-t-4 border-dashed border-gray-300 z-0 mx-auto w-[85%]" />

                        {items.map((it, index) => (
                            <div
                                key={it.id}
                                ref={(el) => {
                                    itemRefs.current[index] = el;
                                }}
                                className="relative flex flex-col items-center text-center w-full z-10 transition-all duration-700"
                            >
                                {/* Circle */}
                                <div
                                    className={`w-10 h-10 rounded-full mb-8 transition-colors duration-700 ${index === activeIndex ? "bg-[#252525]" : "bg-gray-300"
                                        }`}
                                />

                                {/* Text */}
                                <div
                                    className={`transition-all duration-700 ease-out transform ${index === activeIndex
                                        ? "scale-110 opacity-100"
                                        : "scale-95 opacity-60"
                                        }`}
                                >
                                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                                        {it.title}
                                    </h4>
                                    <p className="text-sm text-gray-500 max-w-[230px] leading-snug">
                                        {it.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scroll distance the pinned block stays put for: one slice per step */}
                {pinned && (
                    <div
                        ref={spacerRef}
                        aria-hidden="true"
                        style={{ height: `${items.length * STEP_SCROLL_VH}vh` }}
                    />
                )}
            </div>
            <section
                className="container mx-auto mt-16 md:mt-24 rounded-[32px] px-0 sm:px-6 md:px-16 py-10"
            >
                <div className="w-full">
                    <h2 className="text-3xl md:text-5xl text-center font-extrabold mb-10 md:mb-16">
                        Why Choose <span>InterviewMate?</span>
                    </h2>


                    {/* Horizontal row of modern cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 ">
                        {benefits.map((benefit, index) => (
                            <div
                                key={index}
                                className="flex flex-col justify-between p-8 pb-16 rounded-2xl  overflow-hidden bg-white/80 backdrop-blur-2xl  hover:scale-[1.03] hover: transition-all duration-300 relative"
                            >
                                {/* Top label */}
                                <span className="text-s z-10 font-medium text-gray-500 ">
                                    {benefit}
                                </span>

                                {/* Main number */}
                                <h3 className="text-[8rem] font-semibold text-[#252525] -bottom-20 absolute">
                                    0{index + 1}
                                </h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </section >
    );
};

export default CareerTimeline;
