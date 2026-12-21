import { Link as GiftLink } from "wouter";
import { ProjectStudy, useProjectEntrance } from "@/components/project-study";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertContactSubmissionSchema, type InsertContactSubmission } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Menu, X, ChevronDown, ArrowUpRight } from "lucide-react";

import profileImage from "@assets/moyin-portrait.webp";
import everbiteImage from "@assets/image_1782445163465.png";
import girlsInTechImage from "@assets/image_1782446311580.png";
import personalityQuizImage from "@assets/image_1782446348662.png";
import smHubImage from "@assets/image_1762024913949.png";
import adasJourneyImage from "@assets/image_1762024800682.png";
import moyinEDImage from "@assets/image_1762024547339.png";
import animationVideo from "@assets/1st_Ever_Video_Animation_1786242639722.mp4";
import moyinedFlyerVideo from "@assets/MoyinED_Flyer_Commercial_1786242639961.mp4";
import moyinedAiTwoVideo from "@assets/MoyinED_AI_Commercial_2_1786242639966.mp4";
import socialHubVideo from "@assets/Social_Media_Hub_Video_1786242639967.mp4";
import everbitePresentationVideo from "@assets/Everbite_App_Presentation_1786243750110.mp4";
import everbiteAiVideo from "@assets/Everbite_AI_Video_1786243750119.mp4";
import videoEditAdvertisementVideo from "@assets/Video_Edit_Advertisement_1786243750120.mp4";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const honeypotRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<InsertContactSubmission>({
    resolver: zodResolver(insertContactSubmissionSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: InsertContactSubmission & { website: string }) => {
      return await apiRequest("POST", "/api/contact", data);
    },
    onSuccess: () => {
      toast({ title: "Message sent!", description: "Thank you for reaching out. I'll get back to you soon." });
      form.reset();
      if (honeypotRef.current) honeypotRef.current.value = "";
    },
    onError: (error: any) => {
      const responseBody = /^(429|502): /.test(error.message)
        ? error.message.slice(5)
        : undefined;
      let description = error.message || "Failed to send message. Please try again.";
      if (responseBody) {
        try {
          description = JSON.parse(responseBody).message || description;
        } catch {
          // Keep the original request error if the response was not valid JSON.
        }
      }
      toast({
        title: error.message?.startsWith("429: ") ? "Please wait before sending again" : "Error",
        description,
        variant: "destructive",
      });
    },
  });

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const reduced = document.documentElement.classList.contains("moyin-still") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
      setMobileMenuOpen(false);
    }
  };

  const onSubmit = async (data: InsertContactSubmission) => {
    contactMutation.mutate({ ...data, website: honeypotRef.current?.value ?? "" });
  };

  const toggleVideo = async (videoId: string) => {
    const video = videoRefs.current[videoId];
    if (!video) return;

    if (!video.paused) {
      video.pause();
      return;
    }

    try {
      await video.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast({
        title: "Video could not play",
        description: "Use the video controls to try again.",
        variant: "destructive",
      });
    }
  };

  const projectsRef = useProjectEntrance();
  const mainProjects = [
    {
      id: "everbite" as const,
      title: "Everbite App",
      description: "Solves the food desert problem in communities by helping people find affordable food, create meal plans from what they already have, and connect with life-saving local resources. Submitted to the Amazon Hackathon and won Best Community Impact.",
      image: everbiteImage,
      tags: ["React", "TypeScript", "CSS"],
      link: "https://everbite-2.vercel.app/",
      award: "Amazon Hackathon: Best Community Impact",
    },
    {
      id: "girls-in-tech" as const,
      title: "Girls-In-Tech Empowerment",
      description: "A website built for girls in tech. As a girl in the field myself, I created a space with female-focused tech opportunities, free coding resources, a mini chatbot for questions, and more. Girls belong in tech too.",
      image: girlsInTechImage,
      tags: ["HTML", "CSS", "JavaScript"],
      link: "https://moyin-amg-github-io.vercel.app/",
      award: null,
    },
    {
      id: "personality-quiz" as const,
      title: "Personality Quiz",
      description: "A fun and interactive quiz app that lets you choose between two options, round after round, then reveals what kind of student you are based on your choices. Light-hearted, engaging, and built just for fun.",
      image: personalityQuizImage,
      tags: ["HTML", "CSS", "JavaScript"],
      link: "https://personality-quiz-app-tau.vercel.app/",
      award: null,
    },
  ];

  const otherProjects = [
    {
      id: "sm-hub" as const,
      title: "Social Media Hub App",
      description: "A platform that brings all your favorite social apps together in one place. Instead of downloading multiple apps, my hub lets users access different platforms seamlessly from one interface.",
      image: smHubImage,
      tags: ["Mobile Dev", "UI/UX", "Integration"],
    },
    {
      id: "adas-journey" as const,
      title: "Ada's Journey",
      description: "A choose-your-own-adventure game where players help Ada, a Nigerian girl, chase her dream of becoming a computer scientist. Built during Girls Who Code Summer Immersion Program.",
      image: adasJourneyImage,
      tags: ["Game Design", "JavaScript", "React"],
    },
    {
      id: "moyined" as const,
      title: "MoyinED",
      description: "An educational platform focused on learning various subjects and building academic skills. A space where students can access learning tools and stay motivated to achieve more.",
      image: moyinEDImage,
      tags: ["Web Design", "Education", "HTML/CSS"],
    },
  ];

  const creativeVideos = [
    {
      id: "animation",
      title: "1st Ever Video Animation",
      description: "My very first AI-generated video animation. This marks the start of my journey into AI-powered creative content and visual storytelling.",
      src: animationVideo,
      tags: ["AI Video", "Animation", "First Project"],
      type: "ai",
    },
    {
      id: "everbite-presentation",
      title: "Everbite App Presentation",
      description: "A video presentation for the Everbite app, showcasing its mission to fight food deserts and connect communities with affordable food resources.",
      src: everbitePresentationVideo,
      tags: ["Video Edit", "Presentation", "Storytelling"],
      type: "edit",
    },
    {
      id: "moyined-ai-2",
      title: "MoyinED AI Commercial 2",
      description: "A second AI-generated commercial for MoyinED, exploring different styles and pushing the creative limits of AI video production.",
      src: moyinedAiTwoVideo,
      tags: ["AI Video", "Commercial", "MoyinED"],
      type: "ai",
    },
    {
      id: "moyined-flyer",
      title: "MoyinED Flyer Commercial",
      description: "A dynamic flyer-style commercial for MoyinED, combining motion graphics and AI visuals to bring the brand to life on screen.",
      src: moyinedFlyerVideo,
      tags: ["AI Video", "Motion Graphics", "MoyinED"],
      type: "ai",
    },
    {
      id: "social-hub",
      title: "Social Media Hub Video",
      description: "A video showcasing the Social Media Hub project and its vision of consolidating all your favorite social platforms into one seamless experience.",
      src: socialHubVideo,
      tags: ["Video Edit", "Social Media Hub"],
      type: "edit",
      note: "Quality note: This is a long video, so the preview quality may appear lower.",
    },
    {
      id: "video-edit-ad",
      title: "Video Edit Advertisement",
      description: "A fully edited advertisement demonstrating my post-production skills including cuts, transitions, color grading, and pacing.",
      src: videoEditAdvertisementVideo,
      tags: ["Video Editing", "Advertisement", "Post-Production"],
      type: "edit",
    },
    {
      id: "everbite-ai-video",
      title: "Everbite AI Video",
      description: "A visual story for Everbite that brings the app's community impact and mission to life through AI-assisted video production.",
      src: everbiteAiVideo,
      tags: ["AI Video", "Everbite", "Storytelling"],
      type: "ai",
    },
  ];

  const skills = ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Python", "Swift", "Scratch"];

  const stats = [
    { value: "10+", label: "Projects Built" },
    { value: "2+", label: "Years Coding" },
    { value: "8", label: "Technologies Learned" },
  ];

  return (
    <div className="portfolio-shell min-h-screen overflow-x-hidden">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#fff9e8]/90 backdrop-blur-md border-b-2 border-[#151a2d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => scrollToSection("hero")}
              className="text-xl font-display font-bold text-[#151a2d] hover:text-[#ff5d73] transition-colors px-3 py-2 rounded-md"
              data-testid="link-logo"
            >
              MoyinAMG
            </button>
            <div className="hidden md:flex items-center gap-1">
              {["about", "projects", "creative", "skills", "contact"].map(s => (
                  <Button key={s} variant="ghost" onClick={() => scrollToSection(s)} className="text-[#151a2d] hover:bg-[#20e6d6] hover:text-[#151a2d]" data-testid={`link-${s}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Button>
              ))}
            </div>
            <GiftLink href="/gift-room" onClick={()=>setMobileMenuOpen(false)} className="ml-auto md:ml-0 px-3 py-2 rounded-full text-sm font-semibold bg-[#151a2d] text-[#fff9e8] hover:text-[#20e6d6]">Gift Room</GiftLink>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
               className="md:hidden p-2 text-[#151a2d] hover:bg-[#20e6d6] rounded-md"
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
           <div className="md:hidden border-t-2 border-[#151a2d] bg-[#fff9e8]" data-testid="mobile-menu">
            <div className="px-4 py-4 space-y-1">
              {["about", "projects", "creative", "skills", "contact"].map(s => (
                <Button key={s} variant="ghost" className="w-full justify-start text-[#151a2d] hover:bg-[#20e6d6]" onClick={() => scrollToSection(s)} data-testid={`mobile-link-${s}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section id="hero" className="relative min-h-screen flex items-center overflow-hidden portfolio-grid bg-[#20e6d6]" data-testid="section-hero">
        <div className="absolute inset-0 bg-[#20e6d6]" />
        <div className="absolute -right-20 top-20 h-72 w-72 rounded-full border-[24px] border-[#ff8a3d] bg-[#ffd84d] sm:h-96 sm:w-96" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full border-[18px] border-[#ff5d73] bg-[#fff9e8]" />
        <div className="absolute right-[12%] bottom-[18%] hidden h-20 w-20 rotate-12 border-4 border-[#151a2d] bg-[#ff8a3d] lg:block" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-end gap-10 px-4 pb-28 pt-32 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:px-8 lg:pb-24">
          <div>
            <div className="inline-flex items-center gap-3 border-2 border-[#151a2d] bg-[#fff9e8] px-4 py-3 shadow-[6px_6px_0_#151a2d]">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff5d73] opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#ff5d73]" />
              </span>
              <span className="text-sm font-bold tracking-wide text-[#151a2d]">Open to a good next move</span>
              <span className="font-mono text-xs tracking-widest text-[#ff5d73]">LET'S TALK</span>
            </div>

            <h1 className="portfolio-display mt-10 max-w-5xl font-display font-bold text-[#151a2d]" data-testid="text-hero-title">
              {"MoyinAMG".split("").map((letter, index) => (
                <span key={`${letter}-${index}`} className="hero-letter">{letter}</span>
              ))}
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#151a2d] sm:text-2xl" data-testid="text-hero-subtitle">
              Developer. Builder. Problem-solver. Turning creative ideas into
              real digital experiences that make a difference.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
            <Button
              size="lg"
              onClick={() => scrollToSection("projects")}
              className="red-sheen border-2 border-[#151a2d] text-[#fff9e8] hover:bg-[#ff5d73]"
              data-testid="button-view-work"
            >
              View My Work
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToSection("contact")}
              className="border-2 border-[#151a2d] bg-[#fff9e8] text-[#151a2d] shadow-[5px_5px_0_#151a2d] hover:bg-[#ffd84d]"
              data-testid="button-get-in-touch"
            >
              Get In Touch
            </Button>
          </div>
          </div>
          <div className="relative hidden min-h-[24rem] lg:block">
            <div className="absolute right-8 top-0 w-64 rotate-6 border-2 border-[#151a2d] bg-[#fff9e8] p-6 shadow-[10px_10px_0_#151a2d]">
              <p className="font-mono text-xs font-bold uppercase tracking-[.2em] text-[#ff5d73]">Currently building</p>
              <p className="mt-8 font-display text-4xl font-bold leading-none">Ideas with a pulse.</p>
              <div className="mt-8 h-3 w-24 bg-[#20e6d6]" />
            </div>
            <div className="absolute bottom-0 left-10 w-60 -rotate-6 border-2 border-[#151a2d] bg-[#ffd84d] p-5 shadow-[8px_8px_0_#151a2d]">
              <p className="font-mono text-xs font-bold uppercase tracking-[.2em]">01 / 05</p>
              <p className="mt-10 text-sm font-semibold">Scroll for the work, stay for the story.</p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full overflow-hidden border-y-2 border-[#151a2d] bg-[#151a2d] py-3 text-[#fff9e8]">
          <div className="portfolio-marquee flex gap-10 font-mono text-xs font-bold uppercase tracking-[.2em]">
            <span>creative technologist</span><span>•</span><span>builder of useful things</span><span>•</span><span>girls belong in tech</span><span>•</span>
            <span>creative technologist</span><span>•</span><span>builder of useful things</span><span>•</span><span>girls belong in tech</span><span>•</span>
          </div>
        </div>
        <button
          onClick={() => scrollToSection("about")}
          className="absolute bottom-16 right-5 z-20 border-2 border-[#151a2d] bg-[#ff8a3d] px-3 py-2 font-mono text-xs font-bold text-[#151a2d] transition-transform hover:-translate-y-1 sm:right-10"
          aria-label="Scroll to About Me"
          data-testid="button-scroll-down"
        >
          <ChevronDown size={20} />
        </button>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative overflow-hidden bg-[#fff9e8] py-20 md:py-28 lg:py-36" data-testid="section-about">
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-[#ffd84d]/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#20e6d6]/25 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <h2 className="mt-5 font-display text-5xl font-bold tracking-tight text-[#151a2d] sm:text-7xl" data-testid="text-about-title">About Me</h2>
            </div>
            <span className="hidden rotate-3 border-2 border-[#151a2d] bg-[#ffd84d] px-3 py-2 font-mono text-xs font-bold uppercase sm:block">Keep scrolling →</span>
          </div>

          {/* Opening hook banner */}
          <Card className="portfolio-outline mb-10 rotate-[-1deg] bg-[#ff5d73] p-6 text-center sm:p-8" data-testid="text-bio-intro">
            <p className="mb-2 text-xl font-bold text-[#151a2d] sm:text-2xl">Wait... Wait... Wait... Hold up! 👀</p>
            <p className="mx-auto max-w-2xl text-base text-[#151a2d]">
              Don't scroll just yet. Give me about 60 seconds. If you don't think I'm someone worth remembering by the end of this, you have full permission to keep scrolling. Deal? 🤝
            </p>
          </Card>

          {/* Photo + bio two-column */}
          <div className="grid md:grid-cols-5 gap-8 md:gap-10 items-start mb-10">

            {/* Left: photo card */}
            <div className="md:col-span-2 flex flex-col items-center gap-6 pt-4 md:pt-2">
              <div className="relative mx-auto w-full max-w-xs">
                <div className="absolute -inset-3 rotate-3 bg-[#20e6d6] shadow-[8px_8px_0_#151a2d]" />
                <img
                  src={profileImage}
                  alt="MoyinAMG"
                   className="relative w-full rotate-[-3deg] border-2 border-[#151a2d] bg-[#fff9e8] p-2 aspect-square object-contain"
                  data-testid="img-profile"
                />
              </div>
              <div className="text-center space-y-2">
                 <p className="font-display text-lg font-bold text-[#151a2d]">Moyinoluwa Ajibade</p>
                 <p className="text-sm text-[#151a2d]/70">Also known as</p>
                 <Badge className="bg-[#151a2d] px-4 py-1 text-sm text-[#fff9e8]">
                  MoyinAMG
                </Badge>
              </div>
            </div>

            {/* Right: bio text */}
             <div className="md:col-span-3 min-w-0 space-y-5 border-l-4 border-[#ff8a3d] pl-4 sm:pl-6 [text-wrap:pretty]" data-testid="text-bio-detail">
              <p className="text-base text-foreground leading-relaxed">
                <strong>Hi, I'm Moyinoluwa Ajibade, also known as MoyinAMG.</strong> And no... the <strong>AMG</strong> doesn't stand for <strong>Mercedes-AMG</strong>. I get that one a lot. 😄
              </p>
              <p className="text-base text-[#151a2d]/85 leading-relaxed">
                I was born and raised in Nigeria, and if there's one thing you should know about me, it's that my imagination rarely gives me a break. I could be doing something completely unrelated to tech and suddenly have an idea for an app, a website or something I have no business building at 2 AM. And, of course, sleeping becomes a secondary concern.
              </p>
              <p className="text-base text-[#151a2d]/85 leading-relaxed">
                I'm naturally curious, sometimes a little too curious for my own good. I like knowing how things work, but I'm usually more interested in what else they could do. Apparently, leaving things as they are is not one of my strengths. Although, in my defense, some things really could be better.
              </p>
              <p className="text-base text-[#151a2d]/85 leading-relaxed">
                My interests lie in software development, AI and robotics, but I have a soft spot for design too. I enjoy figuring out the complicated stuff just as much as I enjoy making it look good. Yes, the code works, but can we please talk about why that button is two pixels out of place? It's bothering me.
              </p>
              <p className="text-base text-[#151a2d]/85 leading-relaxed">
                Something else I genuinely care about is getting more girls involved in technology. Between winning hackathons, building projects and exploring different areas of tech, I've come to appreciate just how much room there is for us to create, experiment and do things differently. I'd love to see more girls take up that space, unapologetically.
              </p>
              <p className="text-base text-[#151a2d]/85 leading-relaxed">
                As for what I'm building next, even I would like to know. I haven't finished half the things I want to build, and somehow, I'm already thinking about the next one.
              </p>
              <p className="text-base text-[#151a2d]/85 leading-relaxed">
                Anyway, enough about me. You've got an entire universe to explore.
              </p>
            </div>
          </div>

          {/* Vision + closing */}
           <Card className="portfolio-outline mb-10 bg-[#ffd84d] p-6 sm:p-8">
            <p className="text-base sm:text-lg font-semibold text-foreground leading-relaxed mb-4" data-testid="text-bio-vision">
              One day, someone will ask who inspired the next generation of innovators. I plan to make sure my name belongs in that conversation.
            </p>
            <p className="text-base text-muted-foreground leading-relaxed mb-4">
              <strong>Final Notice:</strong> Remember the name <strong>MoyinAMG</strong>. One day, you'll probably hear it more often than you expect, and you can proudly say, <em>"I knew her before everyone else."</em> 😂
            </p>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-base font-bold text-foreground">🎤 Mic dropped.</p>
              <p className="text-sm text-muted-foreground italic">Now... you're officially free to scroll through my projects. I hope you enjoy the ride. 😉</p>
            </div>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <Card
                key={index}
                className="p-8 text-center hover-elevate relative overflow-hidden"
                data-testid={`card-stat-${index}`}
              >
                 <div className={`absolute inset-x-0 top-0 h-2 ${index === 1 ? "bg-[#ff8a3d]" : index === 2 ? "bg-[#ff5d73]" : "bg-[#20e6d6]"}`} />
                 <div className="mb-2 font-display text-4xl font-bold text-[#151a2d]" data-testid={`text-stat-value-${index}`}>
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground" data-testid={`text-stat-label-${index}`}>
                  {stat.label}
                </div>
              </Card>
            ))}
          </div>

        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section ref={projectsRef} id="projects" className="relative overflow-hidden bg-[#151a2d] py-20 text-[#fff9e8] md:py-28 lg:py-36" data-testid="section-projects">
        <div className="absolute right-10 top-10 h-96 w-96 rounded-full bg-[#20e6d6]/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 h-96 w-96 rounded-full bg-[#ff5d73]/15 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mt-5 max-w-3xl font-display text-5xl font-bold tracking-tight text-[#fff9e8] sm:text-7xl" data-testid="text-projects-title">
            Featured Projects
          </h2>
          <p className="mb-10 mt-5 max-w-2xl text-base text-[#fff9e8]/70 sm:text-lg md:mb-14" data-testid="text-projects-subtitle">
            A few ideas that made it out of my head and into the real world.
          </p>

          {/* Everbite hero card */}
          <Card className="portfolio-outline mb-8 overflow-hidden motion-lift border-0 bg-[#ffd84d] text-[#151a2d] shadow-none" data-testid="card-project-everbite">
            <ProjectStudy project={mainProjects[0]}>{(toggle) => (
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative overflow-hidden h-64 md:h-auto">
                <img
                  src={everbiteImage}
                  alt="Everbite App"
                  className="w-full h-full object-cover"
                  data-testid="img-project-everbite"
                />
              </div>
              <div className="min-w-0 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                 <div className="mb-4 flex items-center gap-2">
                   <Badge className="flex w-fit whitespace-normal items-center gap-1.5 border-2 border-[#151a2d] bg-[#ff8a3d] text-[#151a2d]" data-testid="badge-award">
                    <span className="font-mono text-[10px] tracking-widest">AWARD</span>
                    {mainProjects[0].award}
                  </Badge>
                </div>
                 <h3 className="mb-3 font-display text-2xl font-semibold text-[#151a2d] sm:text-3xl" data-testid="text-project-title-everbite">
                  {mainProjects[0].title}
                </h3>
                 <p className="mb-5 text-sm leading-relaxed text-[#151a2d]/75 sm:text-base" data-testid="text-project-description-everbite">
                  {mainProjects[0].description}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {mainProjects[0].tags.map((tag, i) => (
                   <Badge key={i} className="border border-[#151a2d]/20 bg-[#fff9e8]/60 text-[#151a2d]" data-testid={`badge-tech-everbite-${i}`}>{tag}</Badge>
                  ))}
                </div>
                <div className="project-actions">
                  <Button asChild className="border-2 border-[#151a2d] bg-[#151a2d] text-[#fff9e8] shadow-[5px_5px_0_#ff5d73] hover:bg-[#ff5d73] hover:text-[#151a2d]" data-testid="button-view-project-everbite">
                    <a href={mainProjects[0].link} target="_blank" rel="noopener noreferrer">View Project <ArrowUpRight aria-hidden /></a>
                  </Button>
                  {toggle}
                </div>
              </div>
            </div>
            )}</ProjectStudy>
          </Card>

          {/* Girls-In-Tech + Personality Quiz */}
          <div className="grid sm:grid-cols-2 gap-6 mb-16">
            {mainProjects.slice(1).map((project) => (
               <Card key={project.id} className="overflow-hidden motion-lift flex flex-col border-2 border-[#fff9e8]/30 bg-[#fff9e8] text-[#151a2d]" data-testid={`card-project-${project.id}`}>
                <div className="relative overflow-hidden h-48 bg-muted/10">
                  <img
                    src={project.image!}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    data-testid={`img-project-${project.id}`}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                   <h3 className="mb-2 font-display text-xl font-semibold text-[#151a2d]" data-testid={`text-project-title-${project.id}`}>
                    {project.title}
                  </h3>
                   <p className="mb-4 flex-1 text-sm leading-relaxed text-[#151a2d]/70" data-testid={`text-project-description-${project.id}`}>
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.tags.map((tag, i) => (
                     <Badge key={i} className="bg-[#20e6d6] text-[#151a2d]" data-testid={`badge-tech-${project.id}-${i}`}>{tag}</Badge>
                    ))}
                  </div>
                  <div className="project-actions">
                    <Button asChild variant="outline" size="sm" className="border-2 border-[#151a2d] text-[#151a2d] hover:bg-[#ffd84d]" data-testid={`button-view-project-${project.id}`}>
                      <a href={project.link} target="_blank" rel="noopener noreferrer">View Project <ArrowUpRight aria-hidden /></a>
                    </Button>
                    <ProjectStudy project={project} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Other Projects */}
          <div>
             <h3 className="mb-2 text-center font-display text-2xl font-semibold text-[#fff9e8] sm:text-3xl">
              Other Projects
            </h3>
             <p className="mb-8 text-center text-sm text-[#fff9e8]/65 sm:text-base">
              More things I've built along the way
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherProjects.map((project) => (
                 <Card key={project.id} className="overflow-hidden border-2 border-[#fff9e8]/20 bg-[#fff9e8]/10 text-[#fff9e8] hover-elevate" data-testid={`card-project-${project.id}`}>
                  <div className="relative overflow-hidden h-40 bg-muted/20">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-contain"
                      data-testid={`img-project-${project.id}`}
                    />
                  </div>
                  <div className="p-5">
                     <h4 className="mb-2 font-display text-base font-semibold text-[#fff9e8]" data-testid={`text-project-title-${project.id}`}>
                      {project.title}
                    </h4>
                     <p className="mb-3 line-clamp-3 text-xs leading-relaxed text-[#fff9e8]/70" data-testid={`text-project-description-${project.id}`}>
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag, i) => (
                         <Badge key={i} className="bg-[#ff5d73] text-xs text-[#151a2d]" data-testid={`badge-tech-${project.id}-${i}`}>{tag}</Badge>
                      ))}
                    </div>
                    <div className="project-actions mt-3">
                      <ProjectStudy project={project} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CREATIVE WORK */}
      <section id="creative" className="relative overflow-hidden bg-[#ff8a3d] py-20 md:py-28 lg:py-36" data-testid="section-creative">
        <div className="absolute -left-20 top-20 h-80 w-80 rounded-full border-[18px] border-[#151a2d]/10" />
        <div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full border-[28px] border-[#ffd84d]/50" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mt-5 font-display text-5xl font-bold tracking-tight text-[#151a2d] sm:text-7xl" data-testid="text-creative-title">
            Creative Work
          </h2>
          <p className="mb-10 mt-5 max-w-2xl text-base text-[#151a2d]/75 sm:text-lg md:mb-14" data-testid="text-creative-subtitle">
            Beyond code, I also create. AI-generated videos, video editing, and visual storytelling.
          </p>

          {/* Skill badges row */}
          <div className="flex flex-wrap gap-3 justify-center mb-10">
             <div className="inline-flex items-center gap-2 border-2 border-[#151a2d] bg-[#fff9e8] px-4 py-2 text-sm font-medium text-[#151a2d] shadow-[4px_4px_0_#151a2d]">
              <span className="font-mono text-[10px] tracking-widest">01</span> AI Video Creation
            </div>
             <div className="inline-flex items-center gap-2 border-2 border-[#151a2d] bg-[#20e6d6] px-4 py-2 text-sm font-medium text-[#151a2d] shadow-[4px_4px_0_#151a2d]">
              <span className="font-mono text-[10px] tracking-widest">02</span> Video Editing
            </div>
             <div className="inline-flex items-center gap-2 border-2 border-[#151a2d] bg-[#ffd84d] px-4 py-2 text-sm font-medium text-[#151a2d] shadow-[4px_4px_0_#151a2d]">
              <span className="font-mono text-[10px] tracking-widest">03</span> Visual Storytelling
            </div>
          </div>

          {/* Video cards grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creativeVideos.map((video) => (
              <Card key={video.id} className="overflow-hidden motion-lift flex flex-col border-2 border-[#151a2d] bg-[#fff9e8]" data-testid={`card-video-${video.id}`}>
                <div className="group relative flex aspect-video items-center justify-center bg-[#151a2d]">
                  <video
                    ref={(element) => {
                      videoRefs.current[video.id] = element;
                    }}
                    data-media-title={video.title}
                    src={video.src}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                    data-testid={`video-${video.id}`}
                    onPlay={() => setPlayingVideoId(video.id)}
                    onPause={() => {
                      if (playingVideoId === video.id) setPlayingVideoId(null);
                    }}
                    onEnded={() => {
                      if (playingVideoId === video.id) setPlayingVideoId(null);
                    }}
                    onError={(e) => {
                      (e.currentTarget as HTMLVideoElement).style.display = "none";
                      const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                      if (placeholder) placeholder.style.display = "flex";
                    }}
                  >
                    <track kind="captions" src={`/captions/${video.id}.vtt`} srcLang="en" label="English" />
                  </video>
                  <button
                    type="button"
                    onClick={() => toggleVideo(video.id)}
                    className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-[#fff9e8] bg-[#ff5d73] px-5 py-3 text-xs font-mono font-bold tracking-widest text-[#151a2d] transition-all duration-300 hover:bg-[#20e6d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      playingVideoId === video.id ? "opacity-0 group-hover:opacity-100" : "opacity-100"
                    }`}
                    aria-label={`${playingVideoId === video.id ? "Pause" : "Play"} ${video.title}`}
                    data-testid={`button-play-video-${video.id}`}
                  >
                    {playingVideoId === video.id ? "PAUSE" : "PLAY"}
                  </button>
                  {/* Placeholder shown when video file isn't uploaded yet */}
                  <div
                    className="absolute inset-0 flex-col items-center justify-center gap-3 text-white/70 hidden"
                    style={{display: "none"}}
                    data-testid={`placeholder-video-${video.id}`}
                  >
                      <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                        <span className="text-white/80 text-xs font-mono">PLAY</span>
                    </div>
                    <p className="text-xs text-white/50 text-center px-4">Video coming soon</p>
                  </div>
                </div>
                 <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="eyebrow">{video.type === "ai" ? "AI / VIDEO" : "EDIT / VIDEO"}</span>
                     <h4 className="font-display text-base font-semibold text-[#151a2d]" data-testid={`text-video-title-${video.id}`}>
                      {video.title}
                    </h4>
                  </div>
                   <p className="mb-4 flex-1 text-sm leading-relaxed text-[#151a2d]/70" data-testid={`text-video-description-${video.id}`}>
                    {video.description}
                  </p>
                  {video.note && (
                     <p className="mb-4 text-xs italic text-[#ff5d73]" data-testid={`text-video-note-${video.id}`}>
                      {video.note}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {video.tags.map((tag, i) => (
                       <Badge key={i} className="bg-[#20e6d6] text-xs text-[#151a2d]" data-testid={`badge-video-${video.id}-${i}`}>{tag}</Badge>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="relative overflow-hidden bg-[#fff9e8] py-20 portfolio-grid md:py-28 lg:py-36" data-testid="section-skills">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px red-rule" />
        <div className="absolute -top-10 right-0 w-72 h-72 bg-red-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-0 w-72 h-72 bg-red-900/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mt-5 font-display text-5xl font-bold tracking-tight text-[#151a2d] sm:text-7xl" data-testid="text-skills-title">
            Skills & Technologies
          </h2>
          <p className="mb-10 mt-5 max-w-2xl text-base text-[#151a2d]/65 sm:text-lg md:mb-14" data-testid="text-skills-subtitle">
            What I work with, what I'm learning and what I'm still figuring out.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 mb-12">
            {skills.map((skill, index) => {
              return (
                <Card
                  key={index}
                   className={`relative flex flex-col items-center justify-center gap-3 border-2 border-[#151a2d] p-5 motion-lift sm:p-6 ${index % 3 === 0 ? "bg-[#20e6d6]" : index % 3 === 1 ? "bg-[#ffd84d]" : "bg-[#fff9e8]"}`}
                  data-testid={`card-skill-${index}`}
                >
                   <span className="font-display text-3xl font-bold text-[#151a2d]/60 sm:text-4xl" data-testid={`icon-skill-${index}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                   <span className="text-center text-sm font-bold text-[#151a2d]" data-testid={`text-skill-${index}`}>
                    {skill}
                  </span>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {[
              { title: "Web Development", sub: "Creating Interactive Websites", id: "card-category-frontend" },
              { title: "App Design", sub: "Building Mobile Solutions", id: "card-category-backend" },
              { title: "Robotics", sub: "Hardware Meets Software", id: "card-category-design" },
              { title: "Tech Education", sub: "Empowering Through Learning", id: "card-category-collaboration" },
            ].map(({ title, sub, id }, index) => (
               <Card key={id} className={`relative overflow-hidden border-2 border-[#151a2d] p-6 text-center motion-lift ${index % 2 === 0 ? "bg-[#ff8a3d]" : "bg-[#ff5d73]"}`} data-testid={id}>
                 <div className="eyebrow mb-3 text-[#151a2d]">0{index + 1}</div>
                 <h4 className="mb-1 font-bold text-[#151a2d]">{title}</h4>
                 <p className="text-xs text-[#151a2d]/75">{sub}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative overflow-hidden bg-[#20e6d6] py-20 md:py-28 lg:py-36" data-testid="section-contact">
        <div className="absolute left-10 top-10 h-64 w-64 rounded-full bg-[#ffd84d]/50 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 h-64 w-64 rounded-full bg-[#ff5d73]/30 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mt-5 text-center font-display text-5xl font-bold tracking-tight text-[#151a2d] sm:text-7xl" data-testid="text-contact-title">
            Get In Touch
          </h2>
          <p className="mx-auto mb-10 mt-5 max-w-2xl text-center text-base text-[#151a2d]/70 sm:text-lg md:mb-14" data-testid="text-contact-subtitle">
            Have a project in mind or just want to chat? I'd love to hear from you!
          </p>
          <div className="max-w-2xl mx-auto">
             <Card className="portfolio-outline bg-[#fff9e8] p-5 sm:p-8">
               <h3 className="mb-6 font-display text-2xl font-semibold text-[#151a2d]" data-testid="text-form-title">
                Send a Message
              </h3>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div aria-hidden="true" className="sr-only">
                    <label htmlFor="contact-website">Leave this field empty</label>
                    <input
                      ref={honeypotRef}
                      id="contact-website"
                      name="website"
                      type="text"
                      autoComplete="off"
                      tabIndex={-1}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your name" {...field} data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="your.email@example.com" {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Tell me about your project..." className="min-h-32" {...field} data-testid="input-message" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                     className="w-full border-2 border-[#151a2d] bg-[#151a2d] text-[#fff9e8] shadow-[5px_5px_0_#ff5d73] hover:bg-[#ff5d73] hover:text-[#151a2d]"
                    disabled={contactMutation.isPending}
                    data-testid="button-submit"
                  >
                    {contactMutation.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </Form>
            </Card>

            <div className="mt-8 text-center space-y-6">
              <div>
                <h3 className="text-xl font-display font-semibold text-foreground mb-4" data-testid="text-social-title">
                  Connect With Me
                </h3>
                <div className="flex flex-wrap gap-3 justify-center">
                   <Button variant="outline" asChild className="border-2 border-[#151a2d] text-[#151a2d] hover:bg-[#ffd84d]" data-testid="button-github">
                    <a href="https://github.com/Moyinamg/Moyinamg" target="_blank" rel="noopener noreferrer">GitHub</a>
                  </Button>
                   <Button variant="outline" asChild className="border-2 border-[#151a2d] text-[#151a2d] hover:bg-[#ffd84d]" data-testid="button-linkedin">
                    <a href="https://www.linkedin.com/in/moyinoluwa-ajibade-627b45340/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                  </Button>
                   <Button variant="outline" asChild className="border-2 border-[#151a2d] text-[#151a2d] hover:bg-[#ffd84d]" data-testid="button-email">
                    <a
                      href="https://mail.google.com/mail/?view=cm&fs=1&to=moyin817%40gmail.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Email
                    </a>
                  </Button>
                </div>
              </div>
               <Card className="mx-auto max-w-lg border-2 border-[#151a2d] bg-[#ffd84d] p-6 shadow-[6px_6px_0_#151a2d]">
                 <h4 className="mb-2 font-semibold text-[#151a2d]">Open to a good next move</h4>
                 <p className="text-sm text-[#151a2d]/70">
                  I'm actively seeking internships, mentorship opportunities, and collaborative projects.
                  Have something in mind? I'd love to hear it.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <GiftLink href="/gift-room" className="group flex flex-wrap items-center justify-between gap-4 bg-[#ffd84d] text-[#151a2d] py-9 px-[7vw] border-y-2 border-[#151a2d]">
        <span className="font-display text-xl sm:text-3xl font-bold">One last stop? I left the Gift Room open.</span>
        <span className="rounded-full bg-[#151a2d] px-5 py-3 text-[#fff9e8] group-hover:text-[#20e6d6]">Take a look →</span>
      </GiftLink>
      <footer className="border-t-2 border-[#fff9e8]/20 bg-[#151a2d] py-10 text-[#fff9e8] md:py-12" data-testid="footer">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
               <h4 className="mb-4 font-display font-semibold text-[#fff9e8]">Navigation</h4>
              <div className="space-y-2">
                {["about", "projects", "skills", "contact"].map(s => (
                  <button
                    key={s}
                    onClick={() => scrollToSection(s)}
                     className="block text-sm text-[#fff9e8]/65 transition-colors hover:text-[#20e6d6]"
                    data-testid={`footer-link-${s}`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
                <GiftLink href="/gift-room" className="block text-sm text-[#fff9e8]/65 transition-colors hover:text-[#20e6d6]">Gift Room</GiftLink>
              </div>
            </div>
            <div>
               <h4 className="mb-4 font-display font-semibold text-[#fff9e8]">Connect</h4>
              <div className="space-y-2">
                <a href="https://github.com/Moyinamg/Moyinamg" target="_blank" rel="noopener noreferrer" className="block text-sm text-muted-foreground hover:text-primary transition-colors" data-testid="footer-link-github">GitHub</a>
                <a href="https://www.linkedin.com/in/moyinoluwa-ajibade-627b45340/" target="_blank" rel="noopener noreferrer" className="block text-sm text-muted-foreground hover:text-primary transition-colors" data-testid="footer-link-linkedin">LinkedIn</a>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=moyin817%40gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-email-footer"
                >
                  Email
                </a>
              </div>
            </div>
            <div>
               <h4 className="mb-4 font-display font-semibold text-[#fff9e8]">Services</h4>
              <div className="space-y-2">
                 <div className="text-sm text-[#fff9e8]/65">Web Development</div>
                 <div className="text-sm text-[#fff9e8]/65">UI/UX Design</div>
                 <div className="text-sm text-[#fff9e8]/65">Consulting</div>
              </div>
            </div>
            <div>
               <h4 className="mb-4 font-display font-semibold text-[#fff9e8]">Quick Links</h4>
              <div className="space-y-2">
                <button
                  onClick={() => scrollToSection("hero")}
                   className="block text-sm text-[#fff9e8]/65 transition-colors hover:text-[#20e6d6]"
                  data-testid="footer-link-top"
                >
                  Back to Top
                </button>
                <a href="/?intro=replay" className="block text-sm text-[#fff9e8]/65 transition-colors hover:text-[#20e6d6]">Replay introduction</a>
              </div>
            </div>
          </div>
          <div id="music-listening" />
           <div className="border-t border-[#fff9e8]/20 pt-8 text-center text-sm text-[#fff9e8]/65">
            <p data-testid="text-copyright">
               <span className="font-semibold text-[#20e6d6]">MoyinAMG</span> &copy; {new Date().getFullYear()}. All rights reserved.
            </p>
            <p className="mt-2 text-xs" data-testid="text-tech-stack">Built with HTML, JavaScript, and CSS</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
