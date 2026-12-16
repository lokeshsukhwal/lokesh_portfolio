import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { FaCheck } from "react-icons/fa";
import CharacterStage from "./Character3D";
import { TechIcon } from "./techIcons";
import "./hero3d.css";

// Each chapter is one stage of a delivery pipeline. Scrolling "runs" the pipeline.
const chapters = [
  {
    id: "plan",
    stage: "Plan",
    pose: "clouds",
    accent: "#FF9900",
    bubble: "Design for the failure first.",
    title: "Architect clouds, then write them as code.",
    body: "Landing zones, networking and IAM across AWS, Azure and GCP, provisioned with reusable Terraform modules and Ansible so every environment is a reviewed pull request, not click-ops.",
    tools: ["AWS", "Azure", "Google Cloud", "Terraform", "Ansible"],
    practices: ["Multi-cloud foundations", "Infrastructure as code", "Least-privilege IAM"],
  },
  {
    id: "build",
    stage: "Build",
    pose: "containers",
    accent: "#2496ED",
    bubble: "12/12 pods Running ✓",
    title: "Containers that run the same everywhere.",
    body: "Lean Docker images, Kubernetes workloads and Helm charts with sensible defaults for autoscaling, probes and resource limits.",
    tools: ["Docker", "Kubernetes", "Helm"],
    practices: ["Multi-stage images", "K8s workloads & HPA", "Helm release management"],
  },
  {
    id: "ship",
    stage: "Ship",
    pose: "rocket",
    accent: "#2088FF",
    bubble: "Merged → live in minutes 🚀",
    title: "Pipelines that make releases boring.",
    body: "CI/CD with GitHub Actions, Jenkins and GitLab CI: tests, quality gates and progressive rollouts, so shipping on a Friday is just another deploy.",
    tools: ["GitHub Actions", "Jenkins", "GitLab CI"],
    practices: ["Automated quality gates", "Progressive rollouts", "One-click rollbacks"],
  },
  {
    id: "secure",
    stage: "Secure",
    pose: "shield",
    accent: "#46B16B",
    bubble: "Locked down by default 🔒",
    title: "Security built into the pipeline.",
    body: "Hardened Linux hosts, secrets kept out of code, image and dependency scanning in CI, and TLS everywhere, so security is a default rather than a final checklist.",
    tools: ["Linux", "Ubuntu", "Bash"],
    practices: ["Secrets management", "Image & dependency scanning", "Hardened hosts & TLS"],
  },
  {
    id: "respond",
    stage: "Respond",
    pose: "incident",
    accent: "#E6522C",
    bubble: "Detect → resolve → prevent.",
    title: "See problems before users do.",
    body: "Prometheus metrics, Grafana dashboards and centralised ELK logging, wired into actionable alerts. When something breaks: detect, investigate, resolve, then prevent it from happening again.",
    tools: ["Prometheus", "Grafana", "ELK Stack"],
    practices: ["SLO-driven dashboards", "Actionable alerting", "Blameless postmortems"],
  },
  {
    id: "optimize",
    stage: "Optimize",
    pose: "cost",
    accent: "#FEC514",
    bubble: "Same uptime, smaller bill 💸",
    title: "Cloud bills that make sense.",
    body: "Right-sized instances, autoscaling and cleanup automation keep performance high and spend predictable, with cost treated as a metric next to latency and errors.",
    tools: ["AWS", "Kubernetes", "Python"],
    practices: ["Right-sizing & autoscaling", "Cost visibility & tagging", "Idle resource cleanup"],
  },
  {
    id: "repeat",
    stage: "Repeat",
    pose: "zen",
    accent: "#5ED3E0",
    bubble: "Quiet on-call. Coffee's still hot ☕",
    title: "Automate it, document it, improve it.",
    body: "Linux, Python and Git glue it all together. Every incident becomes a runbook and every manual step becomes a script, so the next cycle runs smoother than the last.",
    tools: ["Linux", "Python", "Git"],
    practices: ["Operational scripting", "Runbooks & documentation", "Continuous improvement"],
  },
];

const PER_CHAPTER_VH = 60;

export default function SkillJourney() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(chapters.length - 1, Math.max(0, Math.floor(v * chapters.length * 0.9999)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const goTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * (i + 0.15)) / chapters.length, behavior: reduce ? "auto" : "smooth" });
  };

  const ch = chapters[active];

  return (
    <section
      id="journey"
      ref={ref}
      className="journey"
      style={{ height: `calc(100vh + ${chapters.length * PER_CHAPTER_VH}vh)` }}
      aria-labelledby="journey-title"
    >
      <ol className="sr-only">
        {chapters.map((c) => <li key={c.id}>{c.stage}: {c.title} {c.body} Tools: {c.tools.join(", ")}.</li>)}
      </ol>

      <div className="journey-sticky" style={{ "--accent": ch.accent }}>
        <div aria-hidden="true" className="journey-glow" />
        <div aria-hidden="true" className="journey-grid" />
        <AnimatePresence mode="wait">
          <motion.div
            key={ch.id}
            aria-hidden="true"
            className="journey-number"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.5 }}
          >
            {String(active + 1).padStart(2, "0")}
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-5 pb-5 pt-20 sm:px-8 sm:pt-24 lg:px-10">
          <div className="hidden items-end justify-between gap-6 lg:flex">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.3em] text-blue-300">Skills journey · scroll to run</p>
              <h2 id="journey-title" className="mt-3 font-exo2 text-3xl font-bold tracking-[-.03em] text-white xl:text-4xl">From idea to production, follow me through the pipeline.</h2>
            </div>
          </div>
          <h2 className="sr-only lg:hidden">Skills journey: from idea to production</h2>

          <div className="grid min-h-0 flex-1 items-center gap-2 lg:grid-cols-[1fr_1fr] lg:gap-10">
            <div className="journey-stage order-first lg:order-last">
              <CharacterStage pose={ch.pose} bubble={ch.bubble} orbit={ch.tools} orbitKey={ch.id} orbitLabels orbitRadius={0.4} characterLabel={`Lokesh at the ${ch.stage} stage`} onCharacterClick={() => goTo((active + 1) % chapters.length)} />
            </div>

            <div className="relative min-h-[15rem] lg:min-h-[22rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={ch.id}
                  initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                  transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <span className="journey-pill"><i /> Stage {String(active + 1).padStart(2, "0")} · {ch.stage}</span>
                  <h3 className="mt-4 font-exo2 text-3xl font-bold leading-tight tracking-[-.03em] text-white sm:text-4xl xl:text-5xl">{ch.title}</h3>
                  <p className="mt-4 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">{ch.body}</p>
                  <ul className="mt-5 hidden gap-2.5 sm:grid">
                    {ch.practices.map((p) => (
                      <li key={p} className="flex items-center gap-3 text-sm text-slate-300"><FaCheck className="text-[10px] text-emerald-400" />{p}</li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {ch.tools.map((tool) => (
                      <span key={tool} className="tech-brand-chip site-tag inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-slate-300"><TechIcon name={tool} className="text-[14px]" />{tool}</span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <nav aria-label="Pipeline stages" className="journey-pipe" style={{ "--steps": chapters.length }}>
            <div aria-hidden="true" className="journey-pipe-line"><motion.span style={{ scaleX: scrollYProgress }} /></div>
            {chapters.map((c, i) => {
              const state = i < active ? "done" : i === active ? "active" : "todo";
              return (
                <button key={c.id} type="button" onClick={() => goTo(i)} className={`journey-pipe-step is-${state}`} aria-current={i === active ? "step" : undefined}>
                  <span className="journey-pipe-dot">{state === "done" ? <FaCheck /> : <i />}</span>
                  <span className="journey-pipe-label">{c.stage}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
