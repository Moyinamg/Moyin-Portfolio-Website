import { type ReactNode, useEffect, useRef, useState } from "react";
import { Root, List, Trigger, Content } from "@radix-ui/react-tabs";
import { Plus } from "lucide-react";
import "./project-study.css";

// Drawn from the project descriptions and the screens shown on the cards.
const studies = {
  everbite: {
    idea: "What can I cook tonight with what I already have? Everbite starts with that everyday question and connects it to a bigger one about access to affordable food.",
    build:
      "The home screen offers two starting points. Find My Food Access Score focuses on access in your area. Plan Meals Now starts in your kitchen, with the ingredients you have.",
    detail: ["Recognition", "Amazon Hackathon · Best Community Impact"],
  },
  "girls-in-tech": {
    idea: "Where do you start when you want to code but don’t know what to ask yet? I created a space where girls can browse opportunities or start with a question.",
    build:
      "Explore Resources leads to free coding materials. Chat with AI gives students a place to ask about coding, school and their future in tech.",
    detail: [
      "My contribution",
      "I brought learning resources, opportunities for girls in tech and a mini chatbot together on one site.",
    ],
  },
  "adas-journey": {
    idea: "What does it take for a Nigerian girl to become a computer scientist? In this choose-your-own-adventure game, the player helps Ada decide what happens next.",
    build:
      "The Spark of Hope level asks, “What does hope feel like to you?” Players use the arrow keys to move through the scene and collect symbols of hope.",
    detail: ["Where it began", "Girls Who Code Summer Immersion Program"],
  },
  "personality-quiz": {
    idea: "Study early or take it easy until the deadline? A series of small choices turns everyday student habits into a personality quiz.",
    build:
      "Each round pairs two images with two answers. Pick one, move to the next question and reveal your student type at the end.",
  },
  "sm-hub": {
    idea: "What if switching social platforms didn’t mean switching apps? The hub brings familiar services into one mobile experience.",
    build:
      "The design puts recognizable app icons together on one screen. The central interaction is choosing a platform from that shared starting point.",
  },
  moyined: {
    idea: "How can students find tutoring and keep learning between lessons? MoyinED brings support for different subjects into one place.",
    build:
      "The home page pairs a Get Started action with a way to explore packages. Separate links lead to assignments and learning tools.",
  },
};

type Project = { id: keyof typeof studies; title: string; tags: string[] };

export function ProjectStudy({
  project,
  children,
}: {
  project: Project;
  children?: (toggle: ReactNode) => ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const study = studies[project.id];
  const id = "story-" + project.id;
  useEffect(() => {
    if (expanded) panel.current?.removeAttribute("inert");
    else panel.current?.setAttribute("inert", "");
  }, [expanded]);

  const toggle = (
    <button
      type="button"
      className="study-toggle"
      aria-expanded={expanded}
      aria-controls={id}
      aria-label={
        (expanded ? "Close story for " : "Case study for ") + project.title
      }
      onClick={() => setExpanded(!expanded)}
    >
      <Plus size={17} aria-hidden />
      {expanded ? "Close story" : "Case study"}
    </button>
  );
  return (
    <>
      {children ? children(toggle) : toggle}
      <div id={id} ref={panel} className="study-panel" aria-hidden={!expanded}>
        <div>
          <Root defaultValue="idea" className="study">
            <List aria-label={project.title + " case study"}>
              <Trigger value="idea">The idea</Trigger>
              <Trigger value="build">Behind the build</Trigger>
            </List>
            <Content value="idea">
              <p>{study.idea}</p>
              {"detail" in study && (
                <p className="study-note">
                  <strong>{study.detail[0]}</strong>
                  {study.detail[1]}
                </p>
              )}
            </Content>
            <Content value="build">
              <p>{study.build}</p>
              <p className="study-note">
                <strong>Tools &amp; disciplines</strong>
                {project.tags.join(" · ")}
              </p>
            </Content>
          </Root>
        </div>
      </div>
    </>
  );
}

export function useProjectEntrance() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      let step = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const node = entry.target as HTMLElement;
        node.style.setProperty("--arrival", Math.min(step++, 3) * 85 + "ms");
        node.classList.add("project-arrived");
      }
    });
    root.current
      .querySelectorAll('h2, [data-testid^="card-project-"]')
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return root;
}
