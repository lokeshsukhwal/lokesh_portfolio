import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring } from "framer-motion";
import { TechIcon } from "./techIcons";

const base = `${process.env.PUBLIC_URL}/character/`;

// Each pose is a "keyframe" of the character. Motion between them is done in code.
// busy: the artwork already shows tool logos, so the orbiting chips are hidden for that pose.
// card: the original artwork (painted for a dark background), shown in light mode as a framed dark "screen" card.
export const POSES = {
  mascot: { busy: true, src: `${base}lokesh-mascot.webp`, alt: "Illustrated Lokesh giving a thumbs up on a Build, Deploy, Scale box, surrounded by DevOps tools" },
  clouds: { busy: true, src: `${base}lokesh-clouds.webp`, alt: "Illustrated Lokesh working on a laptop while sitting on a cloud, with AWS, Azure and Google Cloud above him" },
  containers: { src: `${base}lokesh-containers.webp`, alt: "Illustrated Lokesh pointing at a stack of Docker containers" },
  shield: { src: `${base}lokesh-shield.webp`, alt: "Illustrated Lokesh holding a security shield in front of a server rack" },
  incident: { busy: true, src: `${base}lokesh-incident.webp`, alt: "Illustrated Lokesh on a headset working an incident: detect, investigate, resolve, prevent" },
  cost: { busy: true, src: `${base}lokesh-cost.webp`, alt: "Illustrated Lokesh giving a thumbs up next to a falling cloud-cost chart and a piggy bank" },
  rocket: { busy: true, src: `${base}lokesh-rocket.webp`, alt: "Illustrated Lokesh riding a CI/CD rocket with his fist in the air" },
  zen: { busy: true, src: `${base}lokesh-zen.webp`, alt: "Illustrated Lokesh meditating inside an automate, optimize, improve, repeat cycle" },
};

export function usePreloadPoses() {
  useEffect(() => {
    Object.values(POSES).forEach(({ src, card }) => {
      [src, card].filter(Boolean).forEach((url) => {
        const img = new Image();
        img.src = url;
      });
    });
  }, []);
}

const NO_ORBIT = [];
const SHADOW = "drop-shadow(0 0 1.5px rgba(94,211,224,.55)) drop-shadow(0 28px 28px rgba(0,0,0,.38))";

/* Tools orbiting the character on a tilted 3D ring. Items behind the character are pushed
   back on the Z axis, so the browser's own 3D sorting hides them behind him. */
function Orbit({ items, labels, paused, radiusFactor, tilt = 0.2, speed = 0.28 }) {
  const wrap = useRef(null);
  const nodes = useRef([]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !items.length) return undefined;
    let radius = (el.getBoundingClientRect().width || 400) * radiusFactor;
    let raf = 0;
    let last = performance.now();
    let t = -Math.PI / 2;
    const count = items.length;

    const place = () => {
      nodes.current.forEach((node, i) => {
        if (!node) return;
        const angle = t + (i * Math.PI * 2) / count;
        const sin = Math.sin(angle);
        const depth = (sin + 1) / 2; // 0 = far, 1 = near
        node.style.transform = `translate3d(${Math.cos(angle) * radius}px, ${sin * radius * tilt}px, ${sin * radius * 0.45}px) scale(${0.68 + 0.38 * depth})`;
        node.style.opacity = String(0.3 + 0.7 * depth);
      });
    };

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(([entry]) => {
        radius = entry.contentRect.width * radiusFactor;
        place();
      });
      ro.observe(el);
    }

    const loop = (now) => {
      t += (Math.min(64, now - last) / 1000) * speed;
      last = now;
      place();
      raf = requestAnimationFrame(loop);
    };

    place();
    if (!paused) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [items, paused, radiusFactor, tilt, speed]);

  return (
    <div ref={wrap} className="orbit-layer" aria-hidden="true">
      {items.map((name, i) => (
        <div key={name} ref={(el) => { nodes.current[i] = el; }} className="orbit-node">
          <div className="orbit-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.07, type: "spring", stiffness: 260, damping: 17 }}
              className={`orbit-chip ${labels ? "" : "orbit-chip-icon"}`}
              title={name}
            >
              <TechIcon name={name} />
              {labels && <span>{name}</span>}
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function FloatingCard({ children, className = "", z = 80, delay = 0, drift = 10 }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`float-card ${className}`}
      style={{ z }}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={reduce ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, y: [0, -drift, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        scale: { delay, duration: 0.6, type: "spring" },
        y: { delay, duration: 5 + drift / 4, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      {children}
    </motion.div>
  );
}

export default function CharacterStage({
  pose = "mascot",
  bubble,
  orbit = [],
  orbitKey = "orbit",
  orbitLabels = false,
  orbitRadius = 0.46,
  children,
  onCharacterClick,
  onCharacterEnter,
  onCharacterLeave,
  characterLabel = "Lokesh's character — click to change pose",
  className = "",
}) {
  const reduce = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 70, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 70, damping: 18 });
  const current = POSES[pose] || POSES.mascot;
  const orbitItems = current.busy ? NO_ORBIT : orbit;

  useEffect(() => {
    if (reduce) return undefined;
    const onMove = (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      rotateY.set(nx * 10);
      rotateX.set(-ny * 6);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, rotateX, rotateY]);

  return (
    <div className={`stage3d ${className}`}>
      <motion.div className="stage3d-scene" style={{ rotateX, rotateY }}>
        <div aria-hidden="true" className="stage-glow" />
        <div aria-hidden="true" className="stage-beam" />
        <div aria-hidden="true" className="stage-pedestal">
          <span className="ped-ring ped-outer" />
          <span className="ped-ring ped-spin" />
          <span className="ped-ring ped-spin-rev" />
          <span className="ped-core" />
        </div>

        <Orbit key={orbitKey} items={orbitItems} labels={orbitLabels} paused={reduce} radiusFactor={orbitRadius} />

        <div className="stage-character">
          <div aria-hidden="true" className="stage-shadow" />
          <motion.button
            type="button"
            className="stage-char-btn"
            aria-label={characterLabel}
            onClick={onCharacterClick}
            onPointerEnter={onCharacterEnter}
            onPointerLeave={onCharacterLeave}
            animate={reduce ? undefined : { y: [0, -9, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            whileTap={{ scale: 0.97 }}
          >
            <div className="stage-breathe">
              <AnimatePresence initial={false}>
                {[
                  { key: pose, src: current.src, cls: current.card ? "stage-img stage-cutout has-card" : "stage-img" },
                  ...(current.card ? [{ key: `${pose}-card`, src: current.card, cls: "stage-img stage-card" }] : []),
                ].map((img) => (
                  <motion.img
                    key={img.key}
                    src={img.src}
                    alt={current.alt}
                    draggable={false}
                    className={img.cls}
                    initial={{ opacity: 0, x: "-50%", y: 22, scale: 0.95, rotate: -1.5, filter: `blur(8px) ${SHADOW}` }}
                    animate={{ opacity: 1, x: "-50%", y: 0, scale: 1, rotate: 0, filter: `blur(0px) ${SHADOW}` }}
                    exit={{ opacity: 0, x: "-50%", y: -8, scale: 1.02, rotate: 1, filter: `blur(6px) ${SHADOW}` }}
                    transition={{ duration: reduce ? 0 : 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          {bubble && (
            <motion.div
              key={bubble}
              aria-live="polite"
              className="stage-bubble"
              style={{ z: 120 }}
              initial={{ opacity: 0, scale: 0.6, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -6 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
            >
              {bubble}
            </motion.div>
          )}
        </AnimatePresence>

        {children}
      </motion.div>
    </div>
  );
}
