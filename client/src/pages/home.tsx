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
  Menu, X, Github, Linkedin, Mail, MapPin, Phone, 
  Code2, Palette, Rocket, Users, ChevronDown,
  ExternalLink
} from "lucide-react";
import { SiReact, SiTypescript, SiNodedotjs, SiTailwindcss, SiPostgresql, 
         SiDocker, SiGit, SiFigma, SiPython, SiJavascript } from "react-icons/si";

import heroImage from "@assets/generated_images/Hero_background_gradient_abstract_e6763d16.png";
import profileImage from "@assets/generated_images/Professional_developer_headshot_portrait_39c2d4ac.png";
import project1Image from "@assets/generated_images/Web_dashboard_application_mockup_bc40a452.png";
import project2Image from "@assets/generated_images/Mobile_shopping_app_mockup_ab6b3d5c.png";
import project3Image from "@assets/generated_images/Task_management_app_mockup_eea37eea.png";
import project4Image from "@assets/generated_images/Analytics_dashboard_mockup_f1d6841b.png";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertContactSubmission>({
    resolver: zodResolver(insertContactSubmissionSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: InsertContactSubmission) => {
      return await apiRequest("POST", "/api/contact", data);
    },
    onSuccess: () => {
      toast({
        title: "Message sent!",
        description: "Thank you for reaching out. I'll get back to you soon.",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message. Please try again.",
        variant: "destructive",
      });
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

  const projects = [
    {
      id: 1,
      title: "Analytics Dashboard",
      description: "A comprehensive data visualization platform with real-time analytics and customizable reports.",
      image: project1Image,
      tags: ["React", "TypeScript", "D3.js"],
      featured: true,
    },
    {
      id: 2,
      title: "E-Commerce Mobile App",
      description: "Modern shopping experience with seamless checkout and personalized recommendations.",
      image: project2Image,
      tags: ["React Native", "Node.js", "Stripe"],
      featured: false,
    },
    {
      id: 3,
      title: "Task Management System",
      description: "Collaborative project management tool with kanban boards and team collaboration features.",
      image: project3Image,
      tags: ["Vue.js", "PostgreSQL", "WebSocket"],
      featured: false,
    },
    {
      id: 4,
      title: "Social Media Analytics",
      description: "Track engagement metrics across multiple platforms with AI-powered insights.",
      image: project4Image,
      tags: ["Python", "React", "TensorFlow"],
      featured: false,
    },
  ];

  const skills = [
    { name: "React", icon: SiReact },
    { name: "TypeScript", icon: SiTypescript },
    { name: "Node.js", icon: SiNodedotjs },
    { name: "Tailwind CSS", icon: SiTailwindcss },
    { name: "PostgreSQL", icon: SiPostgresql },
    { name: "Docker", icon: SiDocker },
    { name: "Git", icon: SiGit },
    { name: "Figma", icon: SiFigma },
    { name: "Python", icon: SiPython },
    { name: "JavaScript", icon: SiJavascript },
  ];

  const stats = [
    { value: "50+", label: "Projects Completed" },
    { value: "5+", label: "Years Experience" },
    { value: "30+", label: "Happy Clients" },
  ];

  const featuredProject = projects.find(p => p.featured);
  const regularProjects = projects.filter(p => !p.featured);

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => scrollToSection("hero")}
              className="text-xl font-display font-bold text-foreground hover-elevate active-elevate-2 px-4 py-2 rounded-md"
              data-testid="link-logo"
            >
              Portfolio
            </button>

            <div className="hidden md:flex items-center gap-2">
              <Button 
                variant="ghost" 
                onClick={() => scrollToSection("about")}
                data-testid="link-about"
              >
                About
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => scrollToSection("projects")}
                data-testid="link-projects"
              >
                Projects
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => scrollToSection("skills")}
                data-testid="link-skills"
              >
                Skills
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => scrollToSection("contact")}
                data-testid="link-contact"
              >
                Contact
              </Button>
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
            <div className="px-6 py-4 space-y-2">
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                onClick={() => scrollToSection("about")}
                data-testid="mobile-link-about"
              >
                About
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                onClick={() => scrollToSection("projects")}
                data-testid="mobile-link-projects"
              >
                Projects
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                onClick={() => scrollToSection("skills")}
                data-testid="mobile-link-skills"
              >
                Skills
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                onClick={() => scrollToSection("contact")}
                data-testid="mobile-link-contact"
              >
                Contact
              </Button>
            </div>
          </div>
        )}
      </nav>

      <section 
        id="hero" 
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        data-testid="section-hero"
      >
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-white mb-6"
            data-testid="text-hero-title"
          >
            Creative Developer
            <br />
            & Designer
          </h1>
          <p 
            className="text-xl sm:text-2xl text-white/90 mb-12 max-w-3xl mx-auto"
            data-testid="text-hero-subtitle"
          >
            Crafting beautiful digital experiences with modern technologies
            and user-centered design principles
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => scrollToSection("projects")}
              className="backdrop-blur-md bg-white/20 border border-white/30 text-white"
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
          className="absolute bottom-12 left-1/2 -translate-x-1/2 text-white/80 hover:text-white animate-bounce"
          data-testid="button-scroll-down"
        >
          <ChevronDown size={32} />
        </button>
      </section>

      <section 
        id="about" 
        className="py-24 md:py-32 bg-background"
        data-testid="section-about"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <h2 
            className="text-4xl md:text-5xl font-display font-semibold text-foreground mb-16 text-center"
            data-testid="text-about-title"
          >
            About Me
          </h2>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div className="order-2 md:order-1">
              <img
                src={profileImage}
                alt="Professional headshot"
                className="w-full max-w-md mx-auto rounded-lg"
                data-testid="img-profile"
              />
            </div>

            <div className="order-1 md:order-2 space-y-6">
              <p className="text-lg text-foreground" data-testid="text-bio-intro">
                Hi, I'm a passionate developer and designer with a love for creating
                exceptional digital experiences. I specialize in building modern web
                applications that are both beautiful and functional.
              </p>
              <p className="text-base text-muted-foreground" data-testid="text-bio-detail">
                With over 5 years of experience in the industry, I've had the privilege
                of working with diverse clients and teams to bring innovative ideas to
                life. My approach combines technical expertise with creative design
                thinking to deliver solutions that truly make a difference.
              </p>
              <p className="text-base text-muted-foreground" data-testid="text-bio-philosophy">
                I believe in continuous learning, collaboration, and pushing the
                boundaries of what's possible with technology. When I'm not coding,
                you'll find me exploring new design trends, contributing to open-source
                projects, or sharing knowledge with the developer community.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <Card 
                key={index} 
                className="p-8 text-center hover-elevate"
                data-testid={`card-stat-${index}`}
              >
                <div className="text-4xl font-display font-bold text-primary mb-2" data-testid={`text-stat-value-${index}`}>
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

      <section 
        id="projects" 
        className="py-24 md:py-32 bg-muted/30"
        data-testid="section-projects"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <h2 
            className="text-4xl md:text-5xl font-display font-semibold text-foreground mb-6 text-center"
            data-testid="text-projects-title"
          >
            Featured Projects
          </h2>
          <p className="text-lg text-muted-foreground mb-16 text-center max-w-2xl mx-auto" data-testid="text-projects-subtitle">
            A selection of my recent work showcasing various technologies and design approaches
          </p>

          {featuredProject && (
            <Card 
              className="mb-12 overflow-hidden hover-elevate"
              data-testid={`card-project-featured`}
            >
              <div className="grid md:grid-cols-2 gap-0">
                <div className="relative h-64 md:h-auto">
                  <img
                    src={featuredProject.image}
                    alt={featuredProject.title}
                    className="w-full h-full object-cover"
                    data-testid={`img-project-featured`}
                  />
                </div>
                <div className="p-8 md:p-12 flex flex-col justify-center">
                  <Badge className="w-fit mb-4" data-testid="badge-featured">Featured Project</Badge>
                  <h3 className="text-3xl font-display font-semibold text-foreground mb-4" data-testid={`text-project-title-featured`}>
                    {featuredProject.title}
                  </h3>
                  <p className="text-base text-muted-foreground mb-6" data-testid={`text-project-description-featured`}>
                    {featuredProject.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {featuredProject.tags.map((tag, tagIndex) => (
                      <Badge key={tagIndex} variant="secondary" data-testid={`badge-tech-featured-${tagIndex}`}>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button variant="outline" className="w-fit" data-testid={`button-view-project-featured`}>
                    View Project <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {regularProjects.map((project) => (
              <Card 
                key={project.id} 
                className="overflow-hidden hover-elevate"
                data-testid={`card-project-${project.id}`}
              >
                <div className="relative h-48">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    data-testid={`img-project-${project.id}`}
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-display font-semibold text-foreground mb-3" data-testid={`text-project-title-${project.id}`}>
                    {project.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4" data-testid={`text-project-description-${project.id}`}>
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tags.map((tag, tagIndex) => (
                      <Badge key={tagIndex} variant="secondary" data-testid={`badge-tech-${project.id}-${tagIndex}`}>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" data-testid={`button-view-project-${project.id}`}>
                    View Project <ExternalLink className="ml-2 h-3 w-3" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section 
        id="skills" 
        className="py-24 md:py-32 bg-background"
        data-testid="section-skills"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <h2 
            className="text-4xl md:text-5xl font-display font-semibold text-foreground mb-6 text-center"
            data-testid="text-skills-title"
          >
            Skills & Technologies
          </h2>
          <p className="text-lg text-muted-foreground mb-16 text-center max-w-2xl mx-auto" data-testid="text-skills-subtitle">
            Tools and technologies I work with to bring ideas to life
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {skills.map((skill, index) => {
              const Icon = skill.icon;
              return (
                <Card 
                  key={index} 
                  className="p-6 flex flex-col items-center justify-center gap-3 hover-elevate active-elevate-2 transition-transform"
                  data-testid={`card-skill-${index}`}
                >
                  <Icon className="w-12 h-12 text-primary" data-testid={`icon-skill-${index}`} />
                  <span className="text-sm font-medium text-foreground text-center" data-testid={`text-skill-${index}`}>
                    {skill.name}
                  </span>
                </Card>
              );
            })}
          </div>

          <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <Card className="p-6 text-center hover-elevate" data-testid="card-category-frontend">
              <Code2 className="w-8 h-8 text-primary mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-2">Frontend</h4>
              <p className="text-xs text-muted-foreground">Modern UI/UX Development</p>
            </Card>
            <Card className="p-6 text-center hover-elevate" data-testid="card-category-backend">
              <Rocket className="w-8 h-8 text-primary mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-2">Backend</h4>
              <p className="text-xs text-muted-foreground">Scalable Server Solutions</p>
            </Card>
            <Card className="p-6 text-center hover-elevate" data-testid="card-category-design">
              <Palette className="w-8 h-8 text-primary mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-2">Design</h4>
              <p className="text-xs text-muted-foreground">Creative Visual Solutions</p>
            </Card>
            <Card className="p-6 text-center hover-elevate" data-testid="card-category-collaboration">
              <Users className="w-8 h-8 text-primary mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-2">Collaboration</h4>
              <p className="text-xs text-muted-foreground">Team & Project Management</p>
            </Card>
          </div>
        </div>
      </section>

      <section 
        id="contact" 
        className="py-24 md:py-32 bg-muted/30"
        data-testid="section-contact"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <h2 
            className="text-4xl md:text-5xl font-display font-semibold text-foreground mb-6 text-center"
            data-testid="text-contact-title"
          >
            Get In Touch
          </h2>
          <p className="text-lg text-muted-foreground mb-16 text-center max-w-2xl mx-auto" data-testid="text-contact-subtitle">
            Have a project in mind or just want to chat? I'd love to hear from you!
          </p>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <Card className="p-8">
                <h3 className="text-2xl font-display font-semibold text-foreground mb-6" data-testid="text-form-title">
                  Send a Message
                </h3>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Your name" 
                              {...field} 
                              data-testid="input-name"
                            />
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
                            <Input 
                              type="email" 
                              placeholder="your.email@example.com" 
                              {...field} 
                              data-testid="input-email"
                            />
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
                            <Textarea 
                              placeholder="Tell me about your project..." 
                              className="min-h-32"
                              {...field} 
                              data-testid="input-message"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={contactMutation.isPending}
                      data-testid="button-submit"
                    >
                      {contactMutation.isPending ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                </Form>
              </Card>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-display font-semibold text-foreground mb-6" data-testid="text-contact-info-title">
                  Contact Information
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4" data-testid="contact-email">
                    <Mail className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <div className="font-medium text-foreground">Email</div>
                      <a 
                        href="mailto:contact@example.com" 
                        className="text-muted-foreground hover:text-primary transition-colors"
                        data-testid="link-email"
                      >
                        contact@example.com
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4" data-testid="contact-phone">
                    <Phone className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <div className="font-medium text-foreground">Phone</div>
                      <a 
                        href="tel:+1234567890" 
                        className="text-muted-foreground hover:text-primary transition-colors"
                        data-testid="link-phone"
                      >
                        +1 (234) 567-890
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4" data-testid="contact-location">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <div className="font-medium text-foreground">Location</div>
                      <div className="text-muted-foreground">San Francisco, CA</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-display font-semibold text-foreground mb-4" data-testid="text-social-title">
                  Connect With Me
                </h3>
                <div className="flex gap-4">
                  <Button 
                    size="icon" 
                    variant="outline"
                    asChild
                    data-testid="button-github"
                  >
                    <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                      <Github className="w-5 h-5" />
                    </a>
                  </Button>
                  <Button 
                    size="icon" 
                    variant="outline"
                    asChild
                    data-testid="button-linkedin"
                  >
                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                      <Linkedin className="w-5 h-5" />
                    </a>
                  </Button>
                  <Button 
                    size="icon" 
                    variant="outline"
                    asChild
                    data-testid="button-email"
                  >
                    <a href="mailto:contact@example.com">
                      <Mail className="w-5 h-5" />
                    </a>
                  </Button>
                </div>
              </div>

              <Card className="p-6 bg-primary/5 border-primary/20">
                <h4 className="font-semibold text-foreground mb-2">Available for Freelance</h4>
                <p className="text-sm text-muted-foreground">
                  I'm currently accepting new projects and collaborations. 
                  Let's create something amazing together!
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 bg-background border-t border-border" data-testid="footer">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Navigation</h4>
              <div className="space-y-2">
                <button
                  onClick={() => scrollToSection("about")}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-about"
                >
                  About
                </button>
                <button
                  onClick={() => scrollToSection("projects")}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-projects"
                >
                  Projects
                </button>
                <button
                  onClick={() => scrollToSection("skills")}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-skills"
                >
                  Skills
                </button>
                <button
                  onClick={() => scrollToSection("contact")}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-contact"
                >
                  Contact
                </button>
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold text-foreground mb-4">Connect</h4>
              <div className="space-y-2">
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-github"
                >
                  GitHub
                </a>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-linkedin"
                >
                  LinkedIn
                </a>
                <a 
                  href="mailto:contact@example.com"
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                  data-testid="footer-link-email-footer"
                >
                  Email
                </a>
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
                  Back to Top ↑
                </button>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p data-testid="text-copyright">
              © 2025 Portfolio. All rights reserved.
            </p>
            <p className="mt-2 text-xs" data-testid="text-tech-stack">
              Built with React, TypeScript, Tailwind CSS & Express
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
