import { useState } from "react";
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
import {
  Menu, X, Github, Linkedin, Mail,
  Code2, Palette, Rocket, Users, ChevronDown,
  ExternalLink, Trophy, Sparkles, Film, Play, Wand2, Scissors
} from "lucide-react";
import { SiReact, SiTypescript, SiPython, SiJavascript, SiHtml5, SiCss3 } from "react-icons/si";

import heroImage from "@assets/generated_images/Hero_background_gradient_abstract_e6763d16.png";
import profileImage from "@assets/background-replacer-result_1762023326229.png";
import everbiteImage from "@assets/image_1782445163465.png";
import girlsInTechImage from "@assets/image_1782446311580.png";
import personalityQuizImage from "@assets/image_1782446348662.png";
import smHubImage from "@assets/image_1762024913949.png";
import adasJourneyImage from "@assets/image_1762024800682.png";
import moyinEDImage from "@assets/image_1762024547339.png";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertContactSubmission>({
    resolver: zodResolver(insertContactSubmissionSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: InsertContactSubmission) => {
      return await apiRequest("POST", "/api/contact", data);
    },
    onSuccess: () => {
      toast({ title: "Message sent!", description: "Thank you for reaching out. I'll get back to you soon." });
      form.reset();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to send message. Please try again.", variant: "destructive" });
    },
  });

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setMobileMenuOpen(false);
    }
  };

  const onSubmit = async (data: InsertContactSubmission) => {
    contactMutation.mutate(data);
  };

  const mainProjects = [
    {
      id: "everbite",
      title: "Everbite App",
      description: "Solves the food desert problem in communities by helping people find affordable food, create meal plans from what they already have, and connect with life-saving local resources. Submitted to the Amazon Hackathon and won Best Community Impact.",
      image: everbiteImage,
      tags: ["React", "TypeScript", "CSS"],
      link: "https://everbite-2.vercel.app/",
      award: "Amazon Hackathon: Best Community Impact",
    },
    {
      id: "girls-in-tech",
      title: "Girls-In-Tech Empowerment",
      description: "A website built for girls in tech. As a girl in the field myself, I created a space with female-focused tech opportunities, free coding resources, a mini chatbot for questions, and more. Girls belong in tech too.",
      image: girlsInTechImage,
      tags: ["HTML", "CSS", "JavaScript"],
      link: "https://moyin-amg-github-io.vercel.app/",
      award: null,
    },
    {
      id: "personality-quiz",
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
      id: "sm-hub",
      title: "Social Media Hub App",
      description: "A platform that brings all your favorite social apps together in one place. Instead of downloading multiple apps, my hub lets users access different platforms seamlessly from one interface.",
      image: smHubImage,
      tags: ["Mobile Dev", "UI/UX", "Integration"],
    },
    {
      id: "adas-journey",
      title: "Ada's Journey",
      description: "A choose-your-own-adventure game where players help Ada, a Nigerian girl, chase her dream of becoming a computer scientist. Built during Girls Who Code Summer Immersion Program.",
      image: adasJourneyImage,
      tags: ["Game Design", "JavaScript", "React"],
    },
    {
      id: "moyined",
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
      src: "/videos/animation.mp4",
      tags: ["AI Video", "Animation", "First Project"],
      type: "ai",
    },
    {
      id: "everbite-presentation",
      title: "Everbite App Presentation",
      description: "A video presentation for the Everbite app, showcasing its mission to fight food deserts and connect communities with affordable food resources.",
      src: "/videos/everbite-presentation.mp4",
      tags: ["Video Edit", "Presentation", "Storytelling"],
      type: "edit",
    },
    {
      id: "moyined-ai-1",
      title: "MoyinED AI Commercial",
      description: "An AI-generated commercial for the MoyinED educational platform, blending creative storytelling with cutting-edge AI video tools.",
      src: "/videos/moyined-ai-1.mp4",
      tags: ["AI Video", "Commercial", "MoyinED"],
      type: "ai",
    },
    {
      id: "moyined-ai-2",
      title: "MoyinED AI Commercial 2",
      description: "A second AI-generated commercial for MoyinED, exploring different styles and pushing the creative limits of AI video production.",
      src: "/videos/moyined-ai-2.mp4",
      tags: ["AI Video", "Commercial", "MoyinED"],
      type: "ai",
    },
    {
      id: "moyined-flyer",
      title: "MoyinED Flyer Commercial",
      description: "A dynamic flyer-style commercial for MoyinED, combining motion graphics and AI visuals to bring the brand to life on screen.",
      src: "/videos/moyined-flyer.mp4",
      tags: ["AI Video", "Motion Graphics", "MoyinED"],
      type: "ai",
    },
    {
      id: "social-hub",
      title: "Social Media Hub Video",
      description: "A video showcasing the Social Media Hub project and its vision of consolidating all your favorite social platforms into one seamless experience.",
      src: "/videos/social-hub.mp4",
      tags: ["Video Edit", "Social Media Hub"],
      type: "edit",
    },
    {
      id: "video-edit-ad",
      title: "Video Edit Advertisement",
      description: "A fully edited advertisement demonstrating my post-production skills including cuts, transitions, color grading, and pacing.",
      src: "/videos/video-edit-ad.mp4",
      tags: ["Video Editing", "Advertisement", "Post-Production"],
      type: "edit",
    },
  ];

  const skills = [
    { name: "HTML", icon: SiHtml5, color: "text-orange-500" },
    { name: "CSS", icon: SiCss3, color: "text-blue-500" },
    { name: "JavaScript", icon: SiJavascript, color: "text-yellow-400" },
    { name: "React", icon: SiReact, color: "text-cyan-400" },
    { name: "TypeScript", icon: SiTypescript, color: "text-blue-600" },
    { name: "Python", icon: SiPython, color: "text-green-500" },
    { name: "Swift", icon: Code2, color: "text-orange-400" },
    { name: "Scratch", icon: Palette, color: "text-yellow-500" },
  ];

  const stats = [
    { value: "10+", label: "Projects Built" },
    { value: "6+", label: "Years Coding" },
    { value: "8", label: "Technologies Learned" },
  ];

  return (
    <div className="min-h-screen bg-background">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => scrollToSection("hero")}
              className="text-xl font-display font-bold bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent hover-elevate active-elevate-2 px-3 py-2 rounded-md"
              data-testid="link-logo"
            >
              MoyinAMG
            </button>
            <div className="hidden md:flex items-center gap-1">
              {["about", "projects", "creative", "skills", "contact"].map(s => (
                <Button key={s} variant="ghost" onClick={() => scrollToSection(s)} data-testid={`link-${s}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Button>
              ))}
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover-elevate active-elevate-2 rounded-md"
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background" data-testid="mobile-menu">
            <div className="px-4 py-4 space-y-1">
              {["about", "projects", "creative", "skills", "contact"].map(s => (
                <Button key={s} variant="ghost" className="w-full justify-start" onClick={() => scrollToSection(s)} data-testid={`mobile-link-${s}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden" data-testid="section-hero">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(109,40,217,0.6) 0%, rgba(0,0,0,0.55) 50%, rgba(219,39,119,0.4) 100%), url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        {/* decorative blobs */}
        <div className="absolute top-1/4 left-10 w-64 h-64 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-10 w-64 h-64 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Redesigned opportunity badge */}
          <div className="inline-flex items-center gap-3 mb-8 px-5 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-xl shadow-purple-900/30">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500" />
            </div>
            <span className="text-white/95 text-sm font-semibold tracking-wide">Open to Opportunities</span>
            <Sparkles className="w-4 h-4 text-yellow-300" />
          </div>

          <h1
            className="text-4xl sm:text-6xl lg:text-8xl font-display font-bold text-white mb-5 tracking-tight"
            data-testid="text-hero-title"
          >
            MoyinAMG
          </h1>
          <p
            className="text-base sm:text-xl md:text-2xl text-white/85 mb-10 max-w-3xl mx-auto leading-relaxed"
            data-testid="text-hero-subtitle"
          >
            Developer. Builder. Problem-solver. Turning creative ideas into
            real digital experiences that make a difference.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              size="lg"
              onClick={() => scrollToSection("projects")}
              className="bg-gradient-to-r from-violet-600 to-pink-600 border-0 text-white shadow-lg shadow-purple-900/40"
              data-testid="button-view-work"
            >
              View My Work
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToSection("contact")}
              className="backdrop-blur-md bg-white/10 border border-white/30 text-white"
              data-testid="button-get-in-touch"
            >
              Get In Touch
            </Button>
          </div>
        </div>
        <button
          onClick={() => scrollToSection("about")}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/70 hover:text-white animate-bounce"
          data-testid="button-scroll-down"
        >
          <ChevronDown size={32} />
        </button>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative py-16 md:py-24 lg:py-32 bg-background overflow-hidden" data-testid="section-about">
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold mb-8 text-center"
            data-testid="text-about-title"
          >
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
              About Me
            </span>
          </h2>

          {/* Opening hook banner */}
          <Card className="mb-10 p-6 sm:p-8 bg-gradient-to-r from-violet-50 via-fuchsia-50 to-pink-50 border-violet-200/60 text-center" data-testid="text-bio-intro">
            <p className="text-xl sm:text-2xl font-bold text-foreground mb-2">Wait... Wait... Wait... Hold up! 👀</p>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto">
              Don't scroll just yet. Give me about 60 seconds. If you don't think I'm someone worth remembering by the end of this, you have full permission to keep scrolling. Deal? 🤝
            </p>
          </Card>

          {/* Photo + bio two-column */}
          <div className="grid md:grid-cols-5 gap-8 md:gap-10 items-start mb-10">

            {/* Left: photo card */}
            <div className="md:col-span-2 flex flex-col items-center gap-4">
              <div className="relative w-full max-w-xs mx-auto">
                <div className="absolute -inset-3 bg-gradient-to-br from-violet-400/25 to-pink-400/25 rounded-2xl blur-xl" />
                <img
                  src={profileImage}
                  alt="MoyinAMG"
                  className="relative w-full rounded-xl shadow-xl object-cover"
                  data-testid="img-profile"
                />
              </div>
              <div className="text-center space-y-2">
                <p className="font-display font-bold text-lg text-foreground">Moyinoluwa Ajibade</p>
                <p className="text-sm text-muted-foreground">Also known as</p>
                <Badge className="bg-gradient-to-r from-violet-600 to-pink-600 text-white border-0 px-4 py-1 text-sm">
                  MoyinAMG
                </Badge>
              </div>
            </div>

            {/* Right: bio text */}
            <div className="md:col-span-3 space-y-4" data-testid="text-bio-detail">
              <p className="text-base text-foreground leading-relaxed">
                <strong>Hi, I'm Moyinoluwa Ajibade, also known as MoyinAMG.</strong> And no... the <strong>AMG</strong> doesn't stand for <strong>Mercedes-AMG</strong>. I get that one a lot. 😄
              </p>
              <p className="text-base text-muted-foreground leading-relaxed">
                I was born and raised in Nigeria, where getting into tech wasn't always the easiest. There were days when the internet had other plans, electricity decided to clock out early, and you just had to make things work anyway. Funny enough, those moments didn't push me away from tech. They made me love it even more. They taught me that if you really want to build something, you'll always find a way.
              </p>
              <p className="text-base text-muted-foreground leading-relaxed">
                I don't just build apps. Every project begins with a question that follows me everywhere:
              </p>
              <blockquote className="border-l-2 border-violet-400 pl-4 py-1" data-testid="text-bio-philosophy">
                <p className="text-base text-foreground font-medium italic leading-relaxed">
                  "What if the impossible is just waiting for someone stubborn enough to build it?"
                </p>
              </blockquote>
              <p className="text-base text-muted-foreground leading-relaxed">
                I'm passionate about web development, AI, robotics, and building technology that people actually enjoy using instead of uninstalling after five minutes. <em>(Shhh... let's just pretend you didn't read that last part. We'll keep it between us. 🤫😂)</em>
              </p>
              <p className="text-base text-muted-foreground leading-relaxed">
                From winning hackathons to building projects with real community impact and encouraging more girls to explore STEM, I'm building one solution at a time with a vision that's much bigger than myself.
              </p>
            </div>
          </div>

          {/* Vision + closing */}
          <Card className="mb-10 p-6 sm:p-8 border-violet-200/60 bg-gradient-to-br from-violet-50/80 to-pink-50/80">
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
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />
                <div className="text-4xl font-display font-bold bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent mb-2" data-testid={`text-stat-value-${index}`}>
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
      <section id="projects" className="relative py-16 md:py-24 lg:py-32 overflow-hidden" style={{background: "linear-gradient(135deg, rgba(245,243,255,1) 0%, rgba(253,242,248,1) 50%, rgba(245,243,255,1) 100%)"}} data-testid="section-projects">
        <div className="absolute top-10 right-10 w-96 h-96 bg-pink-300/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-violet-300/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold mb-3 text-center"
            data-testid="text-projects-title"
          >
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
              Featured Projects
            </span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-10 md:mb-14 text-center max-w-2xl mx-auto" data-testid="text-projects-subtitle">
            My main work, built with purpose and shipped with pride
          </p>

          {/* Everbite hero card */}
          <Card className="mb-8 overflow-hidden hover-elevate border-violet-200/50 shadow-lg shadow-violet-100" data-testid="card-project-everbite">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative h-64 md:h-auto">
                <img
                  src={everbiteImage}
                  alt="Everbite App"
                  className="w-full h-full object-cover"
                  data-testid="img-project-everbite"
                />
              </div>
              <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="w-fit bg-amber-50 text-amber-700 border border-amber-300 flex items-center gap-1.5" data-testid="badge-award">
                    <Trophy className="w-3 h-3" />
                    {mainProjects[0].award}
                  </Badge>
                </div>
                <h3 className="text-2xl sm:text-3xl font-display font-semibold text-foreground mb-3" data-testid="text-project-title-everbite">
                  {mainProjects[0].title}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground mb-5 leading-relaxed" data-testid="text-project-description-everbite">
                  {mainProjects[0].description}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {mainProjects[0].tags.map((tag, i) => (
                    <Badge key={i} variant="secondary" data-testid={`badge-tech-everbite-${i}`}>{tag}</Badge>
                  ))}
                </div>
                <a href={mainProjects[0].link!} target="_blank" rel="noopener noreferrer" className="w-fit">
                  <Button className="bg-gradient-to-r from-violet-600 to-pink-600 border-0 text-white" data-testid="button-view-project-everbite">
                    View Project <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </Card>

          {/* Girls-In-Tech + Personality Quiz */}
          <div className="grid sm:grid-cols-2 gap-6 mb-16">
            {mainProjects.slice(1).map((project) => (
              <Card key={project.id} className="overflow-hidden hover-elevate flex flex-col border-pink-200/40 shadow-md shadow-pink-50" data-testid={`card-project-${project.id}`}>
                <div className="relative h-48 bg-muted/10">
                  <img
                    src={project.image!}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    data-testid={`img-project-${project.id}`}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-display font-semibold text-foreground mb-2" data-testid={`text-project-title-${project.id}`}>
                    {project.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1" data-testid={`text-project-description-${project.id}`}>
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.tags.map((tag, i) => (
                      <Badge key={i} variant="secondary" data-testid={`badge-tech-${project.id}-${i}`}>{tag}</Badge>
                    ))}
                  </div>
                  {project.link ? (
                    <a href={project.link} target="_blank" rel="noopener noreferrer" className="w-fit">
                      <Button variant="outline" size="sm" className="border-violet-300 text-violet-700 hover:bg-violet-50" data-testid={`button-view-project-${project.id}`}>
                        View Project <ExternalLink className="ml-2 h-3 w-3" />
                      </Button>
                    </a>
                  ) : (
                    <Button variant="outline" size="sm" disabled className="w-fit" data-testid={`button-view-project-${project.id}`}>
                      Coming Soon
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Other Projects */}
          <div>
            <h3 className="text-2xl sm:text-3xl font-display font-semibold text-foreground mb-2 text-center">
              Other Projects
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground text-center mb-8">
              More things I've built along the way
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherProjects.map((project) => (
                <Card key={project.id} className="overflow-hidden hover-elevate" data-testid={`card-project-${project.id}`}>
                  <div className="relative h-40 bg-muted/20">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-contain"
                      data-testid={`img-project-${project.id}`}
                    />
                  </div>
                  <div className="p-5">
                    <h4 className="text-base font-display font-semibold text-foreground mb-2" data-testid={`text-project-title-${project.id}`}>
                      {project.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-3 leading-relaxed line-clamp-3" data-testid={`text-project-description-${project.id}`}>
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs" data-testid={`badge-tech-${project.id}-${i}`}>{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CREATIVE WORK */}
      <section id="creative" className="relative py-16 md:py-24 lg:py-32 bg-background overflow-hidden" data-testid="section-creative">
        <div className="absolute -top-10 left-0 w-72 h-72 bg-pink-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 right-0 w-72 h-72 bg-violet-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold mb-3 text-center" data-testid="text-creative-title">
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
              Creative Work
            </span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-10 md:mb-14 text-center max-w-2xl mx-auto" data-testid="text-creative-subtitle">
            Beyond code, I also create. AI-generated videos, video editing, and visual storytelling.
          </p>

          {/* Skill badges row */}
          <div className="flex flex-wrap gap-3 justify-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-100 to-pink-100 border border-violet-200/60 text-sm font-medium text-violet-700">
              <Wand2 className="w-4 h-4" /> AI Video Creation
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-pink-100 to-fuchsia-100 border border-pink-200/60 text-sm font-medium text-pink-700">
              <Scissors className="w-4 h-4" /> Video Editing
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-fuchsia-100 to-violet-100 border border-fuchsia-200/60 text-sm font-medium text-fuchsia-700">
              <Film className="w-4 h-4" /> Visual Storytelling
            </div>
          </div>

          {/* Video cards grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creativeVideos.map((video) => (
              <Card key={video.id} className="overflow-hidden hover-elevate border-violet-100/60 flex flex-col" data-testid={`card-video-${video.id}`}>
                <div className="relative bg-gradient-to-br from-violet-900 to-pink-900 aspect-video flex items-center justify-center group">
                  <video
                    src={video.src}
                    controls
                    preload="metadata"
                    className="w-full h-full object-cover"
                    data-testid={`video-${video.id}`}
                    onError={(e) => {
                      (e.currentTarget as HTMLVideoElement).style.display = "none";
                      const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                      if (placeholder) placeholder.style.display = "flex";
                    }}
                  />
                  {/* Placeholder shown when video file isn't uploaded yet */}
                  <div
                    className="absolute inset-0 flex-col items-center justify-center gap-3 text-white/70 hidden"
                    style={{display: "none"}}
                    data-testid={`placeholder-video-${video.id}`}
                  >
                    <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                      <Play className="w-6 h-6 text-white/80 ml-1" />
                    </div>
                    <p className="text-xs text-white/50 text-center px-4">Video coming soon</p>
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {video.type === "ai" ? (
                      <Wand2 className="w-4 h-4 text-violet-500 flex-shrink-0" />
                    ) : (
                      <Scissors className="w-4 h-4 text-pink-500 flex-shrink-0" />
                    )}
                    <h4 className="text-base font-display font-semibold text-foreground" data-testid={`text-video-title-${video.id}`}>
                      {video.title}
                    </h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1" data-testid={`text-video-description-${video.id}`}>
                    {video.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {video.tags.map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs" data-testid={`badge-video-${video.id}-${i}`}>{tag}</Badge>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="relative py-16 md:py-24 lg:py-32 bg-background overflow-hidden" data-testid="section-skills">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-pink-300/50 to-transparent" />
        <div className="absolute -top-10 right-0 w-72 h-72 bg-fuchsia-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-0 w-72 h-72 bg-violet-400/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold mb-4 sm:mb-6 text-center"
            data-testid="text-skills-title"
          >
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
              Skills & Technologies
            </span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-10 md:mb-14 text-center max-w-2xl mx-auto" data-testid="text-skills-subtitle">
            Tools and technologies I work with to bring ideas to life
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 mb-12">
            {skills.map((skill, index) => {
              const Icon = skill.icon;
              return (
                <Card
                  key={index}
                  className="p-5 sm:p-6 flex flex-col items-center justify-center gap-3 hover-elevate active-elevate-2 border-violet-100/60"
                  data-testid={`card-skill-${index}`}
                >
                  <Icon className={`w-10 h-10 sm:w-12 sm:h-12 ${skill.color}`} data-testid={`icon-skill-${index}`} />
                  <span className="text-sm font-medium text-foreground text-center" data-testid={`text-skill-${index}`}>
                    {skill.name}
                  </span>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {[
              { icon: Code2, title: "Web Development", sub: "Creating Interactive Websites", id: "card-category-frontend" },
              { icon: Rocket, title: "App Design", sub: "Building Mobile Solutions", id: "card-category-backend" },
              { icon: Palette, title: "Robotics", sub: "Hardware Meets Software", id: "card-category-design" },
              { icon: Users, title: "Tech Education", sub: "Empowering Through Learning", id: "card-category-collaboration" },
            ].map(({ icon: Icon, title, sub, id }) => (
              <Card key={id} className="p-6 text-center hover-elevate relative overflow-hidden border-pink-100/60" data-testid={id}>
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-violet-400 to-pink-400 opacity-50" />
                <Icon className="w-8 h-8 text-primary mx-auto mb-3" />
                <h4 className="font-semibold text-foreground mb-1">{title}</h4>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative py-16 md:py-24 lg:py-32 overflow-hidden" style={{background: "linear-gradient(135deg, rgba(245,243,255,1) 0%, rgba(253,242,248,1) 50%, rgba(245,243,255,1) 100%)"}} data-testid="section-contact">
        <div className="absolute top-10 left-10 w-64 h-64 bg-pink-300/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-violet-300/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold mb-4 sm:mb-6 text-center"
            data-testid="text-contact-title"
          >
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
              Get In Touch
            </span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-10 md:mb-14 text-center max-w-2xl mx-auto" data-testid="text-contact-subtitle">
            Have a project in mind or just want to chat? I'd love to hear from you!
          </p>
          <div className="max-w-2xl mx-auto">
            <Card className="p-5 sm:p-8 border-violet-200/50 shadow-lg shadow-violet-100/50">
              <h3 className="text-2xl font-display font-semibold text-foreground mb-6" data-testid="text-form-title">
                Send a Message
              </h3>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
                    className="w-full bg-gradient-to-r from-violet-600 to-pink-600 border-0 text-white"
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
                <div className="flex gap-4 justify-center">
                  <Button size="icon" variant="outline" asChild className="border-violet-300 hover:border-violet-400" data-testid="button-github">
                    <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                      <Github className="w-5 h-5" />
                    </a>
                  </Button>
                  <Button size="icon" variant="outline" asChild className="border-violet-300 hover:border-violet-400" data-testid="button-linkedin">
                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                      <Linkedin className="w-5 h-5" />
                    </a>
                  </Button>
                  <Button size="icon" variant="outline" asChild className="border-violet-300 hover:border-violet-400" data-testid="button-email">
                    <a href="mailto:contact@example.com">
                      <Mail className="w-5 h-5" />
                    </a>
                  </Button>
                </div>
              </div>
              <Card className="p-6 bg-gradient-to-r from-violet-50 to-pink-50 border-violet-200/50 max-w-lg mx-auto">
                <h4 className="font-semibold text-foreground mb-2">Open to Opportunities</h4>
                <p className="text-sm text-muted-foreground">
                  I'm actively seeking internships, mentorship opportunities, and collaborative projects.
                  Let's build something amazing together!
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 md:py-12 bg-background border-t border-border" data-testid="footer">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Navigation</h4>
              <div className="space-y-2">
                {["about", "projects", "skills", "contact"].map(s => (
                  <button
                    key={s}
                    onClick={() => scrollToSection(s)}
                    className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                    data-testid={`footer-link-${s}`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Connect</h4>
              <div className="space-y-2">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="block text-sm text-muted-foreground hover:text-primary transition-colors" data-testid="footer-link-github">GitHub</a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="block text-sm text-muted-foreground hover:text-primary transition-colors" data-testid="footer-link-linkedin">LinkedIn</a>
                <a href="mailto:contact@example.com" className="block text-sm text-muted-foreground hover:text-primary transition-colors" data-testid="footer-link-email-footer">Email</a>
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Services</h4>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Web Development</div>
                <div className="text-sm text-muted-foreground">UI/UX Design</div>
                <div className="text-sm text-muted-foreground">Consulting</div>
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Quick Links</h4>
              <div className="space-y-2">
                <button
                  onClick={() => scrollToSection("hero")}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-top"
                >
                  Back to Top
                </button>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p data-testid="text-copyright">
              <span className="bg-gradient-to-r from-violet-500 to-pink-500 bg-clip-text text-transparent font-semibold">MoyinAMG</span> &copy; 2025. All rights reserved.
            </p>
            <p className="mt-2 text-xs" data-testid="text-tech-stack">Built with HTML, JavaScript, and CSS</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
