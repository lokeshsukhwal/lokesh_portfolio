import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { FaArrowDown, FaArrowRight, FaDownload, FaGithub, FaLinkedinIn } from "react-icons/fa";
import { resumeUrl } from "../config";
import CharacterStage, { usePreloadPoses } from "./Character3D";
import { brandIcons, TechIcon } from "./techIcons";
import "./hero3d.css";

// The character "acts out" a short loop. Hover makes him wave, click skips ahead.
const sequence = [
  { pose: "mascot", bubble: "Hey, I'm Lokesh 👋" },
  { pose: "clouds", bubble: "AWS · Azure · GCP ☁️" },
  { pose: "containers", bubble: "Shipping containers 🐳" },
  { pose: "shield", bubble: "Secure by default 🔒" },
];

const roles = ["Kubernetes clusters", "Terraform modules", "CI/CD pipelines", "multi-cloud landing zones", "observability stacks"];
const stats = [
  { value: 4, suffix: "+", label: "years in engineering" },
  { value: 3, label: "clouds · AWS, Azure, GCP" },
  { text: "IaC", label: "versioned environments" },
];
const marqueeTools = Object.keys(brandIcons);

function CountUp({ value, suffix = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!ref.current) return undefined;
    if (reduce) {
      ref.current.textContent = `${value}${suffix}`;
      return undefined;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      delay: 0.9,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`; },
    });
    return () => controls.stop();
  }, [value, suffix, reduce]);
  return <span ref={ref}>{`${value}${suffix}`}</span>;
}

function Particles() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || /jsdom/i.test(navigator.userAgent)) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    let raf = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const pts = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.3 + 0.3,
      vy: -(Math.random() * 0.22 + 0.04),
      a: Math.random() * 0.55 + 0.15,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.y += p.vy;
        if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(167,192,255,${p.a})`;
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);
  return <canvas ref={ref} aria-hidden="true" className="hero3d-particles" />;
}

function Words({ text, delay = 0, className = "" }) {
  return text.split(" ").map((word, i) => (
    <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[.08em] align-bottom">
      <motion.span
        className={`inline-block ${className}`}
        initial={{ y: "105%", opacity: 0, filter: "blur(10px)" }}
        animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
        transition={{ delay: delay + i * 0.09, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {word}
      </motion.span>
      {" "}
    </span>
  ));
}

export default function Hero3D() {
  usePreloadPoses();
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [role, setRole] = useState(0);

  useEffect(() => {
    if (reduce || hovered) return undefined;
    const id = setInterval(() => setStep((s) => (s + 1) % sequence.length), 4200);
    return () => clearInterval(id);
  }, [reduce, hovered]);

  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => setRole((r) => (r + 1) % roles.length), 2400);
    return () => clearInterval(id);
  }, [reduce]);

  const onPointerMove = (event) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  const scene = hovered ? { pose: "mascot", bubble: "Oh hey! Click me 👆" } : sequence[step];

  return (
    <section id="home" ref={sectionRef} onPointerMove={onPointerMove} className="hero3d">
      <div aria-hidden="true" className="hero3d-aurora hero3d-a1" />
      <div aria-hidden="true" className="hero3d-aurora hero3d-a2" />
      <div aria-hidden="true" className="hero3d-aurora hero3d-a3" />
      <div aria-hidden="true" className="hero3d-floor" />
      <Particles />
      <div aria-hidden="true" className="hero3d-spotlight" />
      <div aria-hidden="true" className="hero3d-noise" />

      <div className="hero3d-grid relative z-10 mx-auto grid min-h-[100svh] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:px-10">
        <div className="hero3d-copy max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="availability hero3d-sp-pill inline-flex items-center gap-3 rounded-full px-4 py-2 text-sm font-medium"
          >
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>
            Available for DevOps &amp; Cloud roles
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="hero3d-eyebrow">
            DevOps &amp; Cloud Engineer <span className="hero3d-eyebrow-sep" /> 4+ years
          </motion.p>

          <h1 className="hero3d-title text-white" aria-label="Ship faster. Sleep better.">
            <span aria-hidden="true" className="block whitespace-nowrap"><Words text="Ship faster." delay={0.2} /></span>
            <span aria-hidden="true" className="block whitespace-nowrap"><Words text="Sleep better." delay={0.45} className="hero3d-grad" /></span>
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.7 }} className="hero3d-lede hero3d-sp-lede max-w-xl text-slate-300">
            I’m <strong className="font-semibold text-white">Lokesh Sukhwal</strong>. I design cloud platforms on AWS, Azure and GCP, automate everything from commit to production, and make systems observable, so teams spend less time firefighting and more time shipping.
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="hero3d-sp-role flex items-center gap-2 font-mono text-xs text-slate-400 sm:gap-3 sm:text-sm">
            <span className="text-emerald-300">$</span> <span className="whitespace-nowrap">now automating</span>
            <span className="relative inline-flex h-6 min-w-[13rem] flex-1 items-center overflow-hidden whitespace-nowrap sm:min-w-[15rem]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={roles[role]}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute left-0 font-semibold text-blue-200"
                >
                  {roles[role]}<span className="cursor-blink">_</span>
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.6 }} className="hero3d-sp-cta flex flex-wrap gap-3">
            <a href="#journey" className="hero3d-btn-primary group">
              Follow my pipeline <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            </a>
            <a href={resumeUrl} target="_blank" rel="noreferrer" className="hero3d-btn-ghost">
              <FaDownload /> Resume
            </a>
          </motion.div>

          <motion.dl initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.6 }} className="hero3d-sp-stats grid max-w-xl grid-cols-3 gap-2.5 sm:gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="hero3d-stat flex flex-col-reverse">
                <dt className="mt-1 text-[11px] leading-4 text-slate-400 sm:text-xs">{stat.label}</dt>
                <dd className="hero3d-stat-value font-exo2 font-bold text-white">
                  {stat.text || <CountUp value={stat.value} suffix={stat.suffix} />}
                </dd>
              </div>
            ))}
          </motion.dl>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="hero3d-sp-social flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-400">
            <span className="font-medium text-slate-300">Find me on</span>
            <a aria-label="LinkedIn" href="https://www.linkedin.com/in/lokesh-sukhwal/" target="_blank" rel="noreferrer" className="social-link"><FaLinkedinIn className="text-[#0A66C2]" /> LinkedIn</a>
            <a aria-label="GitHub" href="https://github.com/lokeshsukhwal" target="_blank" rel="noreferrer" className="social-link"><FaGithub className="brand-github" /> GitHub</a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
          className="hero3d-stage-wrap"
        >
          <CharacterStage
            pose={scene.pose}
            bubble={scene.bubble}
            orbitKey="hero"
            orbitRadius={0.47}
            onCharacterClick={() => { setHovered(false); setStep((s) => (s + 1) % sequence.length); }}
            onCharacterEnter={() => setHovered(true)}
            onCharacterLeave={() => setHovered(false)}
          />
        </motion.div>
      </div>

      <div className="hero3d-marquee" aria-hidden="true">
        <div className="hero3d-marquee-track">
          {[...marqueeTools, ...marqueeTools].map((name, i) => (
            <span key={`${name}-${i}`} className="hero3d-marquee-item"><TechIcon name={name} /> {name}</span>
          ))}
        </div>
      </div>

      <a href="#journey" className="hero3d-scroll" aria-label="Scroll to the skills journey">
        <span>Scroll to deploy</span> <FaArrowDown className="animate-bounce" />
      </a>
    </section>
  );
}
