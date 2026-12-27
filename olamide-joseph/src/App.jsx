import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

const MarkdownRenderer = lazy(async () => {
  const [markdownModule, gfmModule] = await Promise.all([
    import("react-markdown"),
    import("remark-gfm"),
  ]);
  const Markdown = markdownModule.default;
  const remarkGfmPlugin = gfmModule.default;
  return {
    default: ({ children }) => <Markdown remarkPlugins={[remarkGfmPlugin]}>{children}</Markdown>,
  };
});
import {
  Activity,
  Award,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  Command,
  Cpu,
  Factory,
  Gauge,
  Github,
  Layers3,
  Menu,
  Moon,
  RotateCcw,
  ScanLine,
  Search,
  Send,
  Sparkles,
  Sun,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { capabilities, certifications, projects } from "./data";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const navItems = [
  { label: "Work", href: "#work" },
  { label: "System", href: "#system" },
  { label: "About", href: "#about" },
  { label: "Certifications", href: "#certifications" },
  { label: "CV", href: "#cv" },
  { label: "Contact", href: "#contact" },
];



function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  const saved = window.localStorage.getItem("blackbox-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}


const AMBIENT_PARTICLES = Array.from({ length: 54 }, (_, index) => ({
  id: index,
  x: (index * 37 + 11) % 100,
  y: (index * 61 + 7) % 100,
  delay: -((index * 1.7) % 18),
  size: index % 9 === 0 ? 4 : index % 3 === 0 ? 3 : 2,
  bright: index % 4 === 0,
}));
function AmbientField({ theme }) {
  return (
    <div className="ambient-field" data-theme={theme} aria-hidden="true">
      <div className="ambient-glow ambient-glow-one" />
      <div className="ambient-glow ambient-glow-two" />
      <div className="ambient-grid" />
      <div className="ambient-particles">
        {AMBIENT_PARTICLES.map((particle) => (
          <span
            key={particle.id}
            className={`ambient-particle particle-moving ${particle.bright ? "particle-bright" : ""}`}
            style={{
              "--particle-x": `${particle.x}%`,
              "--particle-y": `${particle.y}%`,
              "--particle-delay": `${particle.delay}s`,
              "--particle-size": `${particle.size}px`,
            }}
          />
        ))}
      </div>
      <div className="ambient-scanline" />
    </div>
  );
}
function InteractionLayer() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cursor = cursorRef.current;
    let activeMagnet = null;
    let clickTimer;
    let frame = 0;
    let pointerEvent = null;

    const revealSelector = "main section, .archive-card, .capability-card, .engineering-panel, .case-study-block";
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });

    const scanForReveals = (root = document) => {
      if (root instanceof Element && root.matches(revealSelector)) {
        if (!root.classList.contains("motion-reveal")) {
          root.classList.add("motion-reveal");
          revealObserver.observe(root);
        }
      }
      root.querySelectorAll?.(revealSelector).forEach((element) => {
        if (!element.classList.contains("motion-reveal")) {
          element.classList.add("motion-reveal");
          revealObserver.observe(element);
        }
      });
    };

    scanForReveals();
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node instanceof Element) scanForReveals(node);
      }));
    });
    const main = document.querySelector("main");
    if (main) mutationObserver.observe(main, { childList: true, subtree: true });

    const resetMagnet = () => {
      if (!activeMagnet) return;
      activeMagnet.style.setProperty("--mag-x", "0px");
      activeMagnet.style.setProperty("--mag-y", "0px");
      activeMagnet.classList.remove("is-magnetic");
      activeMagnet = null;
    };

    const move = (event) => {
      pointerEvent = event;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const current = pointerEvent;
        if (!current) return;
        const target = current.target instanceof Element ? current.target : null;

        if (finePointer && cursor) {
          cursor.style.transform = `translate3d(${current.clientX}px, ${current.clientY}px, 0) translate(-50%, -50%)`;
          const labelled = target?.closest("[data-cursor-label]");
          const interactive = target?.closest("a, button, input, textarea, select, [role='button']");
          cursor.classList.toggle("is-hovering", Boolean(labelled || interactive));
          cursor.dataset.label = labelled?.getAttribute("data-cursor-label") || (interactive ? "OPEN" : "MOVE");
        }

        const spotlight = target?.closest(".project-card, .archive-card-visual, .capability-card, .operator-card, .terminal-window, .resume-sheet");
        if (spotlight && finePointer && !reduceMotion) {
          const rect = spotlight.getBoundingClientRect();
          spotlight.style.setProperty("--pointer-x", `${current.clientX - rect.left}px`);
          spotlight.style.setProperty("--pointer-y", `${current.clientY - rect.top}px`);
        }

        const hero = target?.closest(".hero-art");
        if (hero && finePointer && !reduceMotion) {
          const rect = hero.getBoundingClientRect();
          const x = (current.clientX - rect.left) / rect.width;
          const y = (current.clientY - rect.top) / rect.height;
          hero.style.setProperty("--pointer-x", `${x * 100}%`);
          hero.style.setProperty("--pointer-y", `${y * 100}%`);
          hero.style.setProperty("--tilt-x", `${(x - 0.5) * 5}deg`);
          hero.style.setProperty("--tilt-y", `${(0.5 - y) * 5}deg`);
          hero.classList.add("is-tracking");
        } else {
          document.querySelector(".hero-art.is-tracking")?.classList.remove("is-tracking");
        }

        const magnet = finePointer ? target?.closest(".button-primary, .button-text, .theme-toggle, .command-trigger, .mobile-menu-button") : null;
        if (magnet) {
          if (activeMagnet && activeMagnet !== magnet) resetMagnet();
          activeMagnet = magnet;
          const rect = magnet.getBoundingClientRect();
          const dx = (current.clientX - rect.left - rect.width / 2) * 0.1;
          const dy = (current.clientY - rect.top - rect.height / 2) * 0.13;
          magnet.style.setProperty("--mag-x", `${dx}px`);
          magnet.style.setProperty("--mag-y", `${dy}px`);
          magnet.classList.add("is-magnetic");
        } else {
          resetMagnet();
        }

        if (finePointer && !reduceMotion) {
          document.documentElement.style.setProperty("--pointer-glow-x", `${current.clientX}px`);
          document.documentElement.style.setProperty("--pointer-glow-y", `${current.clientY}px`);
        }
      });
    };

    const leave = () => {
      resetMagnet();
      document.querySelector(".hero-art.is-tracking")?.classList.remove("is-tracking");
      cursor?.classList.remove("is-hovering");
    };

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      document.documentElement.style.setProperty("--page-progress", String(progress));
    };

    const click = (event) => {
      if (finePointer && cursor) {
        cursor.classList.remove("is-clicking");
        window.requestAnimationFrame(() => cursor.classList.add("is-clicking"));
        window.clearTimeout(clickTimer);
        clickTimer = window.setTimeout(() => cursor.classList.remove("is-clicking"), 210);
      }
      const target = event.target instanceof Element ? event.target : null;
      const hero = target?.closest(".hero-art");
      if (hero && finePointer && !reduceMotion) {
        hero.classList.remove("is-activated");
        window.requestAnimationFrame(() => hero.classList.add("is-activated"));
        window.setTimeout(() => hero.classList.remove("is-activated"), 900);
      }
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    if (finePointer) document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerdown", click);
    return () => {
      revealObserver.disconnect();
      mutationObserver.disconnect();
      window.clearTimeout(clickTimer);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (finePointer) document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerdown", click);
      resetMagnet();
      document.documentElement.style.removeProperty("--pointer-glow-x");
      document.documentElement.style.removeProperty("--pointer-glow-y");
      document.documentElement.style.removeProperty("--page-progress");
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="blackbox-cursor" aria-hidden="true"><span /></div>
      <div className="scroll-progress" aria-hidden="true"><span /></div>
    </>
  );
}

function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <span className="label-line" />
      <span>{children}</span>
    </div>
  );
}

const motionWords = [
  "DESIGN WITH INTENT",
  "BUILD WITH CURIOSITY",
  "ENGINEER THE DETAILS",
  "MAKE IDEAS MOVE",
  "THINK BEYOND THE BOX"
];

function MotionMarquee({ reverse = false, secondary = false }) {
  const items = [...motionWords, ...motionWords];
  return (
    <div className={`motion-marquee ${reverse ? "motion-marquee--reverse" : ""} ${secondary ? "motion-marquee--secondary" : ""}`} aria-label="Design with intent. Build with curiosity. Engineer the details.">
      <div className="motion-marquee-track">
        {items.map((word, index) => (
          <span className="motion-marquee-item" key={`${word}-${index}`}>
            {word}<i aria-hidden="true">✳</i>
          </span>
        ))}
      </div>
    </div>
  );
}

function InteractiveWorkbench({ onOpenProject }) {
  const featured = projects.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const active = featured[activeIndex];

  return (
    <section className="workbench-section page-wrap" aria-labelledby="workbench-title">
      <div className="workbench-heading">
        <div><SectionLabel number="02">LIVE BUILD INDEX</SectionLabel><h2 id="workbench-title">SELECT A BUILD.<br /><span>INSPECT THE THINKING.</span></h2></div>
        <p>Not a flat list of links. A small window into the work. Switch between projects to explore each build's direction, tools and current state.</p>
      </div>
      <div className="workbench-shell">
        <div className="workbench-rail" role="tablist" aria-label="Featured project previews">
          <div className="workbench-rail-label"><span>PROJECT SIGNALS</span><span>0{activeIndex + 1} / 0{featured.length}</span></div>
          {featured.map((project, index) => (
            <button type="button" role="tab" aria-selected={activeIndex === index} className={activeIndex === index ? "workbench-tab is-active" : "workbench-tab"} key={project.number} onClick={() => setActiveIndex(index)}>
              <span className="workbench-tab-number">{project.number}</span><span className="workbench-tab-copy"><strong>{project.title}</strong><small>{project.type}</small></span><ArrowUpRight size={15} />
            </button>
          ))}
          <div className="workbench-rail-foot"><i /> SELECT A SIGNAL TO LOAD PREVIEW</div>
        </div>
        <div className="workbench-preview" role="tabpanel" aria-label={active.title + " preview"}>
          <div className="workbench-preview-top"><span>LIVE PREVIEW / {active.number}</span><span className="workbench-preview-state"><i /> {active.status}</span></div>
          <motion.div className="workbench-visual-frame" key={active.number} initial={{ opacity: .3, scale: .975, filter: "blur(5px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: .42, ease: [.2,.8,.2,1] }}>
            <ProjectVisual kind={active.visual} />
            <div className="workbench-scanline" />
            <div className="workbench-coordinate">OJ / BUILD ARCHIVE<br />{active.year} — {active.category}</div>
          </motion.div>
          <div className="workbench-details">
            <div><p className="eyebrow">{active.type}</p><h3>{active.title}</h3><p>{active.description}</p></div>
            <div className="workbench-stack"><span>STACK / TOOLS</span><div>{active.stack.map(item => <i key={item}>{item}</i>)}</div></div>
          </div>
          <div className="workbench-actions"><button type="button" className="button-text" onClick={() => onOpenProject(active)}>INSPECT CASE STUDY <ArrowUpRight size={15} /></button>{active.liveUrl ? <a className="workbench-external" href={active.liveUrl} target="_blank" rel="noopener noreferrer">OPEN LIVE WEBSITE <ArrowUpRight size={14} /></a> : <span className="workbench-unpublished">LIVE WEBSITE NOT PUBLISHED</span>}</div>
        </div>
      </div>
      <div className="workbench-footnote"><span>INTERACTIVE PROJECT PREVIEW</span><span>CHANGE THE SIGNAL. EXPLORE THE BUILD. ↗</span></div>
    </section>
  );
}


const systemNodes = [
  { id: "engineering", number: "01", label: "PETROLEUM ENGINEERING", short: "ENGINEERING", x: 18, y: 25, description: "Understanding what happens beneath the surface — from reservoir behaviour to the systems that bring hydrocarbons to the surface.", disciplines: ["Production systems", "Reservoir fundamentals", "Artificial lift", "Process thinking"], related: ["SOLARIS 3D"] },
  { id: "frontend", number: "02", label: "FRONTEND SYSTEMS", short: "FRONTEND", x: 78, y: 24, description: "Turning ideas into interfaces people can understand, navigate and use. A practice built around structure, interaction and visual clarity.", disciplines: ["React", "JavaScript", "Interface architecture", "Motion design"], related: ["Edit Scout AI", "OTOBONG", "Mark Box"] },
  { id: "python", number: "03", label: "PYTHON + AI", short: "PYTHON / AI", x: 23, y: 78, description: "Exploring the logic behind useful tools — APIs, automation and AI-assisted workflows that connect information to action.", disciplines: ["Python", "FastAPI", "Automation", "AI experiments"], related: ["Signal / Noise", "Edit Scout AI"] },
  { id: "media", number: "04", label: "VISUAL STORYTELLING", short: "MEDIA", x: 76, y: 78, description: "Using photography, videography and editing to shape how a story is seen, understood and remembered.", disciplines: ["Photography", "Videography", "Mobile editing", "Visual communication"], related: ["OTOBONG"] },
];

function SystemMap({ onOpenProject }) {
  const [selectedId, setSelectedId] = useState("frontend");
  const selected = systemNodes.find((node) => node.id === selectedId) || systemNodes[0];
  const relatedProjects = selected.related.map((name) => projects.find((project) => project.title === name)).filter(Boolean);

  return (
    <section className="system-map-section page-wrap" aria-labelledby="system-map-title">
      <div className="system-map-heading">
        <div><SectionLabel number="03">CONNECTED DISCIPLINES</SectionLabel><h2 id="system-map-title">ONE MIND.<br /><span>MULTIPLE SYSTEMS.</span></h2></div>
        <p>Explore the disciplines shaping the work. Each node opens a different part of the system — the interests, tools and projects connected to it.</p>
      </div>
      <div className="system-map-layout">
        <div className="system-map-canvas" aria-label="Interactive map of connected disciplines">
          <div className="system-map-grid" />
          <svg className="system-map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M18 25 C32 28 37 42 50 50" />
            <path d="M78 24 C65 28 62 41 50 50" />
            <path d="M23 78 C34 70 39 60 50 50" />
            <path d="M76 78 C65 70 61 60 50 50" />
            <circle cx="50" cy="50" r="1.2" />
          </svg>
          <div className="system-map-core"><span>OJ</span><small>SYSTEM CORE</small></div>
          {systemNodes.map((node) => (
            <button key={node.id} type="button" className={selectedId === node.id ? "system-map-node is-selected" : "system-map-node"} style={{ "--node-x": node.x + "%", "--node-y": node.y + "%" }} onClick={() => setSelectedId(node.id)} aria-pressed={selectedId === node.id}>
              <span className="system-node-pulse" /><span className="system-node-number">{node.number}</span><strong>{node.short}</strong><i />
            </button>
          ))}
          <div className="system-map-coordinate system-map-coordinate-a">DISCIPLINE NETWORK / 001</div>
          <div className="system-map-coordinate system-map-coordinate-b">SELECT A NODE TO TRACE CONNECTIONS</div>
        </div>
        <aside className="system-map-inspector" aria-live="polite">
          <div className="system-inspector-top"><span>NODE INSPECTOR / {selected.number}</span><span><i /> ACTIVE</span></div>
          <p className="eyebrow">{selected.label}</p>
          <h3>{selected.short}<span>.</span></h3>
          <p className="system-inspector-description">{selected.description}</p>
          <div className="system-inspector-disciplines"><span>AREAS OF EXPLORATION</span><div>{selected.disciplines.map((item) => <i key={item}>{item}</i>)}</div></div>
          <div className="system-inspector-projects"><span>CONNECTED BUILDS</span>
            {relatedProjects.length ? relatedProjects.map((project) => <button key={project.title} type="button" onClick={() => onOpenProject(project)}><span>{project.title}</span><ArrowUpRight size={14} /></button>) : <small>Projects will appear here as this area develops.</small>}
          </div>
        </aside>
      </div>
      <div className="system-map-footnote"><span>04 NODES / 01 CONNECTED PRACTICE</span><span>CLICK A NODE TO INSPECT ↗</span></div>
    </section>
  );
}


function EngineeringLab() {
  const [pressure, setPressure] = useState(280);
  const [waterCut, setWaterCut] = useState(28);
  const [choke, setChoke] = useState(65);
  const [lift, setLift] = useState(20);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  // Deliberately simplified teaching index — not a calibrated well model.
  const pressureFactor = pressure / 400;
  const waterFactor = 1 - waterCut / 140;
  const chokeFactor = choke / 100;
  const liftFactor = 1 + lift / 200;
  const liquidIndex = Math.round(clamp(pressureFactor * waterFactor * chokeFactor * liftFactor * 100, 0, 140));
  const oilIndex = Math.round(liquidIndex * (1 - waterCut / 100));
  const bars = [0.28,0.35,0.31,0.44,0.48,0.42,0.56,0.61,0.53,0.69,0.73,0.66,0.82,0.88,0.76,0.94].map((base,index)=>clamp(base * (liquidIndex/75),.06,1));
  const reset = () => { setPressure(280); setWaterCut(28); setChoke(65); setLift(20); };
  return (
    <section id="engineering-lab" className="engineering-lab-section page-wrap" aria-labelledby="engineering-lab-title">
      <div className="engineering-lab-heading">
        <div><SectionLabel number="05">PRODUCTION ENGINEERING / SANDBOX</SectionLabel><h2 id="engineering-lab-title">TUNE THE WELL.<br/><span>READ THE RESPONSE.</span></h2></div>
        <p>Change a few operating assumptions and watch a simplified production response update. This is a learning sandbox for cause-and-effect — not a field prediction or a substitute for nodal analysis.</p>
      </div>
      <div className="well-lab-shell">
        <div className="well-lab-controls">
          <div className="well-lab-topline"><span>INPUT PARAMETERS</span><span>MODEL / 001</span></div>
          <label className="well-control"><span><strong>Reservoir pressure</strong><b>{pressure} <i>bar</i></b></span><input type="range" min="80" max="400" step="10" value={pressure} onChange={event=>setPressure(Number(event.target.value))}/><small>80 bar <span>400 bar</span></small></label>
          <label className="well-control"><span><strong>Water cut</strong><b>{waterCut}<i>%</i></b></span><input type="range" min="0" max="90" step="1" value={waterCut} onChange={event=>setWaterCut(Number(event.target.value))}/><small>0% <span>90%</span></small></label>
          <label className="well-control"><span><strong>Choke opening</strong><b>{choke}<i>%</i></b></span><input type="range" min="10" max="100" step="1" value={choke} onChange={event=>setChoke(Number(event.target.value))}/><small>10% <span>100%</span></small></label>
          <label className="well-control"><span><strong>Lift assistance</strong><b>{lift}<i>%</i></b></span><input type="range" min="0" max="100" step="1" value={lift} onChange={event=>setLift(Number(event.target.value))}/><small>0% <span>100%</span></small></label>
          <button type="button" className="well-lab-reset" onClick={reset}><RotateCcw size={13}/> RESET PARAMETERS</button>
        </div>
        <div className="well-lab-output">
          <div className="well-lab-topline"><span>LIVE RESPONSE / RELATIVE INDEX</span><span><i className="well-live-dot"/> SIMULATED</span></div>
          <div className="well-output-metrics">
            <div><span>LIQUID RATE INDEX</span><strong>{liquidIndex}<small>/ 140</small></strong></div>
            <div><span>OIL RATE INDEX</span><strong>{oilIndex}<small>/ 140</small></strong></div>
          </div>
          <div className="well-chart-wrap">
            <div className="well-chart-labels"><span>RELATIVE RESPONSE PROFILE</span><span>ILLUSTRATIVE / NO UNITS</span></div>
            <div className="well-bars" role="img" aria-label={`Illustrative response profile with liquid rate index ${liquidIndex} and oil rate index ${oilIndex}`}>
              {bars.map((height,index)=><span key={index} style={{"--bar-height":height}}/>)}
            </div>
            <div className="well-chart-axis"><span>LOWER RESPONSE</span><span>HIGHER RESPONSE</span></div>
          </div>
          <div className="well-response-note"><span className="well-response-indicator"/><p>{waterCut > 60 ? "High water cut is reducing the oil share of the produced liquid." : pressure < 160 ? "Lower reservoir pressure is limiting the available production energy in this simplified model." : choke < 35 ? "The restricted choke is limiting the modelled flow response." : lift > 65 ? "Higher lift assistance is increasing the modelled response in this scenario." : "Adjust one input at a time to see how operating assumptions interact."}</p></div>
        </div>
        <div className="well-lab-schematic">
          <div className="well-schematic-title"><span>PRODUCTION PATH / CONCEPTUAL</span><span>FLOW DIRECTION →</span></div>
          <div className="well-flow-path">
            <div className="well-flow-node"><span className="well-node-icon"><Layers3 size={17}/></span><strong>RESERVOIR</strong><small>{pressure} bar</small></div>
            <div className="well-flow-link"><i/></div>
            <div className="well-flow-node"><span className="well-node-icon"><Activity size={17}/></span><strong>WELLBORE</strong><small>INFLOW</small></div>
            <div className="well-flow-link"><i/></div>
            <div className="well-flow-node"><span className="well-node-icon"><Gauge size={17}/></span><strong>CHOKE</strong><small>{choke}% OPEN</small></div>
            <div className="well-flow-link"><i/></div>
            <div className="well-flow-node"><span className="well-node-icon"><Factory size={17}/></span><strong>FACILITIES</strong><small>SEPARATION</small></div>
          </div>
        </div>
      </div>
      <p className="well-lab-disclaimer">MODEL NOTE / NORMALISED TEACHING INDEX ONLY. The response formula is intentionally simplified; it excludes fluid properties, PVT, IPR/VLP curves, tubing geometry, pressure losses, lift method behaviour and facility constraints. Do not use these values for operational decisions.</p>
    </section>
  );
}

function ProjectVisual({ kind }) {
  if (kind === "signal") {
    return (
      <div className="project-visual signal-visual" aria-hidden="true">
        <div className="signal-orbit orbit-one" />
        <div className="signal-orbit orbit-two" />
        <div className="signal-orbit orbit-three" />
        <div className="signal-core"><ScanLine size={26} strokeWidth={1.25} /></div>
        <span className="visual-tag tag-a">INPUT / 034</span>
        <span className="visual-tag tag-b">SIGNAL DETECTED</span>
      </div>
    );
  }
  if (kind === "mark") {
    return (
      <div className="project-visual mark-visual" aria-hidden="true">
        <div className="mark-square"><span>M</span><i /></div>
        <div className="mark-caption"><span>FRESH THINKING.</span><span>BETTER SOURCING.</span></div>
        <div className="mark-corner">M / 002</div>
      </div>
    );
  }
  if (kind === "wishlist") {
    return (
      <div className="project-visual wishlist-visual" aria-hidden="true">
        <div className="wishlist-frame">
          <span className="wishlist-kicker">A LITTLE CELEBRATION</span>
          <div className="wishlist-heart">♡</div>
          <div className="wishlist-title">WISHES<br /><span>WELCOME.</span></div>
          <div className="wishlist-footer"><span>GIFT IDEAS / MEMORIES / MESSAGES</span><span>05 — IN PROGRESS</span></div>
        </div>
      </div>
    );
  }
  if (kind === "solaris") {
    return (
      <div className="project-visual solaris-visual" aria-hidden="true">
        <div className="solaris-starfield" />
        <div className="solaris-orbit solaris-orbit-one" />
        <div className="solaris-orbit solaris-orbit-two" />
        <div className="solaris-orbit solaris-orbit-three" />
        <div className="solaris-sun" />
        <span className="solaris-planet solaris-planet-one" />
        <span className="solaris-planet solaris-planet-two" />
        <span className="solaris-planet solaris-planet-three" />
        <span className="solaris-caption">A CINEMATIC SOLAR SYSTEM</span>
        <span className="solaris-index">3D / 006</span>
      </div>
    );
  }
  if (kind === "scout") {
    return (
      <div className="project-visual scout-visual" aria-hidden="true">
        <div className="scout-grid-lines" />
        <div className="scout-orbit"><span /><span /><span /></div>
        <div className="scout-mark">ES<span>AI</span></div>
        <div className="scout-caption"><span>OPPORTUNITY INTELLIGENCE</span><span>SCAN / MATCH / DISCOVER</span></div>
        <div className="scout-index">LIVE SYSTEM / 004</div>
      </div>
    );
  }
  return (
    <div className="project-visual oto-visual" aria-hidden="true">
      <div className="oto-ring ring-a" />
      <div className="oto-ring ring-b" />
      <div className="oto-word">OTO<span>BONG</span></div>
      <div className="oto-caption">EXPRESS. CREATE. BECOME.</div>
      <div className="oto-index">IDENTITY STUDY / 003</div>
    </div>
  );
}

function CommandPalette({ open, onClose, onNavigate, onOpenAI, onOpenProject }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const actions = useMemo(() => [
    ...navItems.map((item) => ({ label: `Go to ${item.label}`, detail: item.href, category: "NAVIGATION", keywords: item.label, action: () => onNavigate(item.href) })),
    { label: "Open System Map", detail: "Connected disciplines", category: "EXPLORE", keywords: "network nodes disciplines", action: () => onNavigate("#system") },
    { label: "Open Engineering Lab", detail: "Production sandbox", category: "EXPLORE", keywords: "well production pressure simulation", action: () => onNavigate("#engineering-lab") },
    { label: "Open Live Telemetry", detail: "Browser session signals", category: "EXPLORE", keywords: "status metrics uptime", action: () => onNavigate("#telemetry") },
    { label: "Open Field Notes", detail: "Working journal", category: "EXPLORE", keywords: "journal writing notes", action: () => onNavigate("#field-notes") },
    { label: "Ask Portfolio Intelligence", detail: "AI conversation", category: "INTELLIGENCE", keywords: "AI ask assistant", action: () => onOpenAI("ask") },
    { label: "Open AI Lab", detail: "Experiments", category: "INTELLIGENCE", keywords: "AI experiments", action: () => onOpenAI("lab") },
    { label: "Open AI Builder", detail: "Prototype module", category: "INTELLIGENCE", keywords: "AI prototype build", action: () => onOpenAI("build") },
    ...projects.map((project) => ({ label: `Open ${project.title}`, detail: `PROJECT / ${project.type}`, category: "PROJECTS", keywords: project.type, action: () => onOpenProject(project) })),
    { label: "View GitHub", detail: "External profile", category: "EXTERNAL", keywords: "code repository", action: () => window.open("https://github.com/olamidejoseph/", "_blank", "noopener,noreferrer") },
  ], [onNavigate, onOpenAI, onOpenProject]);
  const filtered = useMemo(() => actions.filter((item) => `${item.label} ${item.detail} ${item.category} ${item.keywords}`.toLowerCase().includes(query.trim().toLowerCase())), [actions, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    setSelectedIndex((current) => Math.min(current, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  const execute = (item) => {
    if (!item) return;
    item.action();
    onClose();
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((current) => filtered.length ? (current + 1) % filtered.length : 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((current) => filtered.length ? (current - 1 + filtered.length) % filtered.length : 0);
    } else if (event.key === "Enter") {
      event.preventDefault();
      execute(filtered[selectedIndex]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div
            className="command-palette command-palette--command-center"
            role="dialog"
            aria-modal="true"
            aria-label="Command interface"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="palette-search">
              <Search size={18} />
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={handleSearchKeyDown} placeholder="Search projects, sections, and actions..." aria-label="Search commands" aria-controls="command-results" aria-activedescendant={filtered[selectedIndex] ? `command-option-${selectedIndex}` : undefined} />
              <button type="button" className="keycap" onClick={onClose} aria-label="Close command interface">ESC</button>
            </div>
            <div className="command-center-context"><span><i /> COMMAND INTERFACE / READY</span><span>{String(filtered.length).padStart(2, "0")} MATCHES</span></div>
            <div className="palette-caption"><span>{query ? "SEARCH RESULTS" : "AVAILABLE COMMANDS"}</span><span>↑ ↓ SELECT&nbsp;&nbsp; ↵ RUN</span></div>
            <div className="palette-results command-results" id="command-results" role="listbox" aria-label="Available commands">
              {filtered.map((item, index) => (
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedIndex === index}
                  id={`command-option-${index}`}
                  key={item.label}
                  className={selectedIndex === index ? "palette-item is-active" : "palette-item"}
                  onMouseEnter={() => setSelectedIndex(index)}
                  onClick={() => execute(item)}
                >
                  <span className="palette-item-icon"><ArrowUpRight size={15} /></span>
                  <span className="palette-item-copy"><strong>{item.label}</strong><small>{item.category}</small></span>
                  <span className="palette-item-detail">{item.detail}</span>
                  <span className="palette-item-enter">↵</span>
                </button>
              ))}
              {filtered.length === 0 && <p className="palette-empty">No matching command. Try “engineering”, “work”, “AI”, or a project name.</p>}
            </div>
            <div className="palette-footer"><span>OLAMIDE JOSEPH / OJ-001</span><span>ESC CLOSES · CTRL K REOPENS</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AIOverlay({ mode, onClose }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [researchEnabled, setResearchEnabled] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  const [aiReady, setAiReady] = useState(false);
  const [webReady, setWebReady] = useState(false);

  const title = mode === "lab"
    ? "THE AI LAB"
    : mode === "build"
      ? "THE AI BUILDER"
      : "PORTFOLIO INTELLIGENCE";

  const subtitle = mode === "lab"
    ? "An interactive technical playground is being prepared."
    : mode === "build"
      ? "Describe an interface to prototype. The generation service will connect in a later build phase."
      : "Ask about projects, skills, decisions, or the thinking behind this work.";

  useEffect(() => {
    if (mode !== "ask") return undefined;

    const controller = new AbortController();
    setApiStatus("checking");

    fetch(`${API_BASE_URL}/api/health`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("API health check failed");
        return response.json();
      })
      .then((data) => {
        setApiStatus("online");
        setAiReady(Boolean(data.ai_configured));
        setWebReady(Boolean(data.web_search_configured));
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setApiStatus("offline");
          setAiReady(false);
          setWebReady(false);
        }
      });

    return () => controller.abort();
  }, [mode]);

  useEffect(() => {
    if (!mode) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mode]);

  async function submitQuestion(event) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    if (mode !== "ask") {
      setMessages((current) => [
        ...current,
        { role: "user", text: trimmed },
        {
          role: "system",
          text: "This module is still being developed. Portfolio Intelligence is currently available when its backend is hosted."
        }
      ]);
      setQuestion("");
      return;
    }

    if (apiStatus === "offline") {
      setMessages((current) => [
        ...current,
        { role: "user", text: trimmed },
        {
          role: "system",
          text: "The AI backend is not connected to this website yet. The portfolio is live; AI chat and web research will be enabled when backend hosting is added."
        }
      ]);
      setQuestion("");
      return;
    }

    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setQuestion("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          session_id: sessionId,
          research: researchEnabled
        })
      });

      const rawBody = await response.text();
      let data;
      try {
        data = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        throw new Error(
          response.ok
            ? "The server returned an unreadable response. Check the backend logs."
            : `The server returned HTTP ${response.status} without a readable error message.`
        );
      }

      if (!response.ok) {
        const detail = typeof data.detail === "string"
          ? data.detail
          : "The server could not process your request.";
        throw new Error(detail);
      }

      if (!data.reply) {
        throw new Error("The AI service returned an empty reply.");
      }

      setSessionId(data.session_id || sessionId);
      setMessages((current) => [
        ...current,
        {
          role: "system",
          text: data.reply,
          sources: Array.isArray(data.sources) ? data.sources : [],
          mode: data.mode,
          memorySaved: Boolean(data.memory_saved)
        }
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "system",
          text: `CONNECTION ERROR: ${error.message}`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return createPortal(
    <AnimatePresence>
      {mode && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onClose}
        >
          <motion.aside
            className="ai-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="drawer-topline">
              <span><span className="status-dot" /> SYSTEM MODULE / {mode?.toUpperCase()}</span>
              <button className="icon-button" onClick={onClose} aria-label="Close AI panel"><X size={18} /></button>
            </div>

            <div className="drawer-heading">
              <div className="drawer-symbol"><Sparkles size={23} /></div>
              <p className="eyebrow">OLAMIDE JOSEPH INTELLIGENCE</p>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>

            {mode === "ask" && (
              <div className={`ai-connection-status ${apiStatus}`}>
                <span className="ai-connection-dot" />
                <span>
                  {apiStatus === "checking"
                    ? "CHECKING BACKEND"
                    : apiStatus === "offline"
                      ? "BACKEND UNREACHABLE"
                      : `API REACHABLE · GEMINI ${aiReady ? "CONFIGURED" : "NOT CONFIGURED"} · TAVILY ${webReady ? "CONFIGURED" : "NOT CONFIGURED"}`}
                </span>
              </div>
            )}

            <div className="drawer-body">
              {mode === "lab" && (
                <div className="module-placeholder">
                  <Braces size={25} />
                  <strong>EXPERIMENT ENVIRONMENT</strong>
                  <span>Interactive demos and sandboxed code previews are not connected yet.</span>
                </div>
              )}

              {mode === "build" && (
                <div className="module-placeholder">
                  <Layers3 size={25} />
                  <strong>PROTOTYPE WORKSPACE</strong>
                  <span>Generated code will run in a restricted preview frame, never on the application server.</span>
                </div>
              )}

              {mode === "ask" && messages.length === 0 && (
                <div className="suggestion-list">
                  <p className="eyebrow">START WITH A QUESTION</p>
                  {[
                    "What is this portfolio about?",
                    "Explain the SOLARIS 3D project.",
                    "What technologies and tools are used here?",
                    "How is the AI system designed?"
                  ].map((item) => (
                    <button key={item} onClick={() => setQuestion(item)}>
                      {item}<ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              )}

              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`chat-message ${message.role}`}>
                  <span>{message.role === "user" ? "YOU" : "SYSTEM"}</span>
                  {message.role === "user" ? (
                    <p>{message.text}</p>
                  ) : (
                    <div className="markdown-content">
                      <Suspense fallback={<p className="markdown-loading">FORMATTING RESPONSE...</p>}><MarkdownRenderer>{message.text}</MarkdownRenderer></Suspense>
                      {message.sources?.length > 0 && (
                        <div className="chat-sources">
                          <strong>SOURCES</strong>
                          {message.sources.map((source, sourceIndex) => (
                            <a key={source.url || sourceIndex} href={source.url} target="_blank" rel="noreferrer">
                              {source.title || source.url}<ArrowUpRight size={12} />
                            </a>
                          ))}
                        </div>
                      )}
                      {message.memorySaved && <p className="chat-memory-note">RESEARCH SAVED TO PORTFOLIO MEMORY</p>}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="chat-message system">
                  <span>OJ</span>
                  <p>{researchEnabled ? "Searching sources and analysing your question..." : "Thinking through your question..."}</p>
                </div>
              )}
            </div>

            {mode === "ask" && (
              <button
                type="button"
                className={`research-toggle ${researchEnabled ? "active" : ""}`}
                onClick={() => setResearchEnabled((current) => !current)}
                disabled={isLoading || !webReady}
                aria-pressed={researchEnabled}
              >
                <Search size={13} />
                {researchEnabled ? "WEB RESEARCH ON" : webReady ? "ADD WEB RESEARCH" : "WEB RESEARCH NOT CONNECTED"}
                <span>{webReady ? "TAVILY" : "CHECK SETUP"}</span>
              </button>
            )}

            <form className="drawer-input" onSubmit={submitQuestion}>
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={mode === "build" ? "Describe your prototype..." : mode === "lab" ? "Suggest an experiment..." : "Ask the system anything..."}
                aria-label="Message the AI module"
                disabled={isLoading}
              />
              <button type="submit" aria-label="Submit message" disabled={isLoading || !question.trim()}>
                <Send size={17} />
              </button>
            </form>

            <div className="drawer-note">
              {isLoading ? "PROCESSING" : "SYSTEM STATUS"}
              <span>
                {mode === "ask"
                  ? apiStatus === "offline"
                    ? "CHECK BACKEND SERVER"
                    : aiReady
                      ? "GEMINI KEY CONFIGURED"
                      : "AI CONNECTION NOT VERIFIED"
                  : "MODULE IN DEVELOPMENT"}
              </span>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}


function WorkArchive({ projects, onSelect, onHome, reduceMotion }) {
  const [activeFilter, setActiveFilter] = useState("ALL");
  const filters = ["ALL", "WEB", "AI", "3D", "BRAND", "EXPERIMENT"];
  const visibleProjects = activeFilter === "ALL" ? projects : projects.filter((project) => project.category === activeFilter);
  return (
    <section className="work-archive page-wrap" aria-labelledby="work-archive-title">
      <div className="archive-topline">
        <button className="archive-back" onClick={onHome}><ArrowLeft size={15} /> BACK TO HOME</button>
        <span>OLAMIDE JOSEPH / WORK INDEX</span><span>2026 — SELECTED BUILDS</span>
      </div>
      <div className="archive-intro">
        <p className="eyebrow"><span className="status-dot" /> SELECTED WORK / 001—007</p>
        <h1 id="work-archive-title">IDEAS INTO<br /><span>INTERFACES.</span></h1>
        <div className="archive-intro-bottom">
          <p>A collection of experiments, products and digital experiences. Each project is a record of a problem explored, a decision made and something brought a little closer to reality.</p>
          <div className="archive-count"><strong>{String(projects.length).padStart(2,"0")}</strong><span>PROJECTS<br />IN THE INDEX</span></div>
        </div>
      </div>
      <div className="archive-divider"><span>PROJECT INDEX / {String(visibleProjects.length).padStart(2, "0")} SHOWN</span><span>SELECT A PROJECT TO EXPLORE ↘</span></div>
      <div className="archive-filters" role="group" aria-label="Filter projects by category">{filters.map((filter) => <button type="button" key={filter} className={activeFilter===filter?"archive-filter active":"archive-filter"} aria-pressed={activeFilter===filter} onClick={()=>setActiveFilter(filter)}>{filter}<span>{filter==="ALL"?projects.length:projects.filter(p=>p.category===filter).length}</span></button>)}</div>
      <div className="archive-grid" aria-live="polite">
        {visibleProjects.map((project) => (
          <motion.div className="archive-card-wrap" key={project.number} whileHover={reduceMotion ? undefined : { y: -7 }} transition={{ duration: .22 }}>
            <button type="button" className={`archive-card archive-card--${project.visual}`} onClick={() => onSelect(project)}>
              <div className="archive-card-visual"><ProjectVisual kind={project.visual} /><span className="archive-card-open"><ArrowUpRight size={19} /></span></div>
              <div className="archive-card-meta"><span>{project.number} / {project.type}</span><span className="project-status"><i /> {project.status}</span></div>
              <div className="archive-card-title"><h2>{project.title}</h2><span>VIEW CASE <ArrowUpRight size={13} /></span></div>
              <p>{project.description}</p>
              <div className="project-stack">{project.stack.slice(0,4).map((item) => <span key={item}>{item}</span>)}</div>
            </button>
            {project.liveUrl ? <a className="archive-card-live-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">OPEN LIVE WEBSITE <ArrowUpRight size={14} /></a> : <span className="archive-card-unpublished">LIVE WEBSITE NOT PUBLISHED</span>}
          </motion.div>
        ))}
      </div>
      {visibleProjects.length===0&&<p className="archive-empty">NO PROJECTS IN THIS CATEGORY YET.</p>}
      <div className="archive-endnote"><span>THE INDEX IS NEVER REALLY CLOSED.</span><span>MORE WORK / IN PROGRESS ↗</span></div>
    </section>
  );
}

const projectCaseStudies = {"SOLARIS 3D":["The Solar System is often presented as static facts. The challenge was to make it spatial and explorable without letting the interface overwhelm the information.","Build around a navigable 3D scene, then connect planet selection to concise information and simulation controls.",["Use Three.js and WebGL for the spatial scene.","Tie planetary information to the selected body.","Expose camera and simulation controls.","Treat the interface as an exploration tool, not decoration."],"This project brought together scene composition, camera interaction, animation timing and interface state. It reinforced the need to keep 3D interaction understandable on smaller screens.","The next pass is performance profiling across devices, keyboard-accessible scene controls and clearer loading states."],"Edit Scout AI":["Video editors can spend significant time searching for opportunities that may not fit their skills or interests. The product explores more focused discovery.","Shape a web interface around opportunity discovery and an information hierarchy that helps users scan, understand and compare opportunities. AI-assisted discovery is part of the product direction.",["Prioritise readable opportunity information.","Keep discovery focused rather than adding dashboard complexity.","Use a responsive React interface."],"The work explores the relationship between product clarity and AI-assisted workflows. The interface should make the system understandable before asking users to trust its automation.","Document matching logic, data sources and evaluation so the AI-assisted part is transparent."],"OTOBONG":["A fashion brand needs a digital presence that feels recognisable and intentional rather than like a generic catalogue.","Develop a brand-led web experience using a restrained visual system, expressive typography and deliberate motion.",["Let brand identity guide the interface.","Use typography and spacing to create editorial rhythm.","Keep the experience responsive."],"This project translates a visual identity into a working interface and highlights how typography, composition and interaction contribute to brand perception.","Document the design system and test the shopping or enquiry journey end to end."],"Mark Box":["Fresh-food sourcing can feel fragmented when service information and the path from need to supply are unclear.","Explore a straightforward sourcing interface that makes the service easier to understand and keeps product presentation clear.",["Prioritise service clarity over clutter.","Use a direct information hierarchy.","Keep the concept adaptable to mobile."],"The exploration demonstrates how a clear interface can make a practical service easier to approach, even before the full operational workflow is implemented.","Validate the sourcing flow with users and define the operational steps behind requests and fulfilment."],"Birthday Wishlist":["Collecting gift ideas, contributions and personal messages across separate conversations can make a celebration harder to coordinate.","Bring wishlist items, contribution ideas and a message wall into one personalised experience.",["Keep the experience personal, not like a generic store.","Separate gift ideas, contributions and messages.","Design for mobile."],"The project explores how interaction details can make a personal web experience feel thoughtful. It remains in progress.","Complete and test contribution and message flows, then review privacy and sharing controls."],"WhatsApp Status Web":["The project explores a more direct browser-based workflow around WhatsApp status content.","Focus on a simple web interface and clear interaction patterns.",["Keep the primary workflow visible.","Use straightforward browser interactions.","Prioritise responsive layout."],"This is a practical exercise in translating a narrow use case into a focused web interface.","Document supported workflows and browser limitations, then test on mobile and desktop."],"Signal / Noise":["Research material can become difficult to use when useful information is scattered across sources and formats.","Explore a focused workspace that turns source material into structured outputs, with AI-assisted synthesis as a product direction.",["Keep source material traceable.","Separate inputs from generated summaries.","Centre the workflow on clarity and structure."],"Useful AI research tools need more than a chat box: source traceability, uncertainty and structured outputs matter.","Prototype a narrow research workflow and evaluate source-grounded summaries."]};

function ContactPage({ onBack }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");

  async function submitContact(event) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setFeedback("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "The message could not be sent. Please try again later.");
      setStatus("success");
      setFeedback("Your message has been sent. Thank you for reaching out.");
      setForm({ name: "", email: "", subject: "", message: "", website: "" });
    } catch (error) {
      setStatus("error");
      setFeedback(API_BASE_URL ? error.message : "The contact form is ready, but its email service has not been connected to the live website yet.");
    }
  }

  return (
    <section className="contact-page page-wrap">
      <div className="archive-topline">
        <button className="archive-back" onClick={onBack}><ArrowLeft size={15} /> BACK TO CONTACT</button>
        <span>DIRECT CHANNEL / 001</span><span>OLAMIDE JOSEPH</span>
      </div>
      <div className="contact-page-heading">
        <SectionLabel number="08">OPEN A CONVERSATION</SectionLabel>
        <h1>LET'S TALK<br /><span>ABOUT IT.</span></h1>
        <p>Have an opportunity, a collaboration, a question or an idea? Leave the details below. Your message will come directly to my inbox.</p>
      </div>
      <form className="contact-form contact-page-form" onSubmit={submitContact}>
        <div className="contact-form-heading"><span>MESSAGE COMPOSER / 001</span><span>ALL FIELDS REQUIRED</span></div>
        <div className="contact-form-row">
          <label>YOUR NAME<input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={event => setForm({...form,name:event.target.value})} placeholder="How should I address you?" /></label>
          <label>YOUR EMAIL<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={event => setForm({...form,email:event.target.value})} placeholder="you@example.com" /></label>
        </div>
        <label>SUBJECT<input required maxLength={120} value={form.subject} onChange={event => setForm({...form,subject:event.target.value})} placeholder="What would you like to discuss?" /></label>
        <label>YOUR MESSAGE<textarea required minLength={10} maxLength={4000} rows={7} value={form.message} onChange={event => setForm({...form,message:event.target.value})} placeholder="Write your message here..." /></label>
        <label className="contact-honeypot" aria-hidden="true">Leave this field empty<input tabIndex={-1} autoComplete="off" value={form.website} onChange={event => setForm({...form,website:event.target.value})} /></label>
        <div className="contact-form-bottom"><button className="button-primary" type="submit" disabled={status === "sending"}>{status === "sending" ? "SENDING..." : "SEND MESSAGE"} <Send size={15}/></button><span>YOUR DETAILS ARE USED ONLY TO RESPOND TO THIS ENQUIRY.</span></div>
        {feedback && <p className={`contact-feedback ${status}`} role="status" aria-live="polite">{feedback}</p>}
      </form>
      <div className="contact-page-foot"><span>RESPONSE CHANNEL / JOSEPHOLA577@GMAIL.COM</span><span>THANK YOU FOR REACHING OUT.</span></div>
    </section>
  );
}


function ProjectAnatomy({ project, study, reduceMotion }) {
  const [activeLayer, setActiveLayer] = useState(0);
  const layers = [
    { id: "intent", number: "01", label: "INTENT", title: "The problem space", detail: study[0] || project.description, meta: "WHY THIS EXISTS", icon: "01" },
    { id: "experience", number: "02", label: "EXPERIENCE", title: "The user-facing idea", detail: project.overview || project.description, meta: "WHAT THE USER ENCOUNTERS", icon: "02" },
    { id: "build", number: "03", label: "BUILD", title: "Tools and implementation", detail: `The current build is described by this stack: ${project.stack.join(" · ")}. ${study[1] || project.contribution || ""}`, meta: "HOW IT IS BEING BUILT", icon: "03" },
    { id: "decisions", number: "04", label: "DECISIONS", title: "Trade-offs and choices", detail: (study[2] || []).join(" "), meta: "WHAT SHAPED THE BUILD", icon: "04" },
    { id: "evolution", number: "05", label: "EVOLUTION", title: "What comes next", detail: study[4] || "The next iteration will be shaped by testing and further development.", meta: "WHERE IT CAN GO", icon: "05" },
  ];
  const active = layers[activeLayer];
  return (
    <section className="project-anatomy" aria-labelledby="project-anatomy-title">
      <div className="anatomy-heading">
        <div><p className="eyebrow">PROJECT ANATOMY / INTERACTIVE BREAKDOWN</p><h2 id="project-anatomy-title">LOOK INSIDE<br/><span>THE BUILD.</span></h2></div>
        <p>A closer look at the thinking behind this project — from the original problem to the choices that shape the current build. Select a stage to inspect it.</p>
      </div>
      <div className="anatomy-shell">
        <div className="anatomy-sequence" role="tablist" aria-label="Project anatomy stages">
          {layers.map((layer, index) => (
            <button key={layer.id} type="button" role="tab" aria-selected={activeLayer === index} className={activeLayer === index ? "anatomy-stage is-active" : "anatomy-stage"} onClick={() => setActiveLayer(index)}>
              <span className="anatomy-stage-number">{layer.number}</span><strong>{layer.label}</strong><i aria-hidden="true"/>{index < layers.length - 1 && <span className="anatomy-connector" aria-hidden="true"/>}
            </button>
          ))}
        </div>
        <div className="anatomy-inspector" role="tabpanel" aria-live="polite">
          <div className="anatomy-inspector-top"><span>INSPECTING / {active.number}</span><span>{project.number} — {project.title.toUpperCase()}</span></div>
          <div className="anatomy-inspector-body">
            <motion.div className="anatomy-index-mark" key={active.id} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>{active.number}</motion.div>
            <div><p className="eyebrow">{active.meta}</p><h3 key={active.title}>{active.title}</h3><p>{active.detail}</p></div>
          </div>
          <div className="anatomy-inspector-foot"><span>PROJECT STACK</span><div>{project.stack.map(item => <i key={item}>{item}</i>)}</div></div>
        </div>
      </div>
      <div className="anatomy-footnote"><span>05 STAGES / ONE PROJECT</span><span>SELECT A STAGE TO TRACE THE THINKING ↗</span></div>
    </section>
  );
}

function ProjectDetail({ project, onBack, reduceMotion }) {
  const study = projectCaseStudies[project.title] || [];
  return (
    <section className="project-detail page-wrap">
      <div className="archive-topline">
        <button className="archive-back" onClick={onBack}><ArrowLeft size={15} /> ALL PROJECTS</button>
        <span>PROJECT FILE / {project.number}</span><span>{project.year || "2026"}</span>
      </div>
      <motion.div className="detail-heading" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>
        <p className="eyebrow">{project.type} / {project.status}</p><h1>{project.title}</h1><p className="detail-lede">{project.description}</p>
      </motion.div>
      <div className="detail-visual"><ProjectVisual kind={project.visual} /><span className="detail-visual-index">OLAMIDE JOSEPH / PROJECT {project.number}</span></div>
      <div className="detail-content-grid">
        <div className="detail-main-copy">
          <p className="eyebrow">01 / OVERVIEW</p><h2>THE IDEA<br /><span>IN CONTEXT.</span></h2>
          <p>{project.overview || project.description}</p>
          <div className="detail-contribution"><span>MY CONTRIBUTION</span><p>{project.contribution || "Interface exploration and implementation."}</p></div>
        </div>
        <aside className="detail-sidebar">
          <div className="detail-fact"><span>PROJECT STATUS</span><strong>{project.status}</strong></div>
          <div className="detail-fact"><span>DISCIPLINE</span><strong>{project.type}</strong></div>
          <div className="detail-fact"><span>YEAR</span><strong>{project.year || "2026"}</strong></div>
          <div className="detail-fact"><span>TOOLS / STACK</span><div className="project-stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div></div>
          <div className="detail-project-links">
            {project.liveUrl ? <a className="button-primary detail-visit" href={project.liveUrl} target="_blank" rel="noopener noreferrer">OPEN LIVE WEBSITE <ArrowUpRight size={16} /></a> : <span className="detail-unpublished">LIVE WEBSITE NOT PUBLISHED</span>}
            {project.sourceUrl && <a className="detail-source-link" href={project.sourceUrl} target="_blank" rel="noopener noreferrer">{project.sourceLabel || "VIEW SOURCE CODE"} <ArrowUpRight size={14} /></a>}
          </div>
        </aside>
      </div>
      <div className="detail-focus"><p className="eyebrow">02 / AREAS OF FOCUS</p><div>{(project.focus || []).map((item, index) => <div key={item}><span>0{index + 1}</span><strong>{item}</strong><ArrowUpRight size={15} /></div>)}</div></div>
      <ProjectAnatomy project={project} study={study} reduceMotion={reduceMotion} />
      <div className="case-study-grid"><article className="case-study-block"><p className="eyebrow">03 / THE CHALLENGE</p><h2>WHAT NEEDED<br/><span>TO BE SOLVED.</span></h2><p>{study[0]}</p></article><article className="case-study-block"><p className="eyebrow">04 / APPROACH</p><h2>HOW I<br/><span>APPROACHED IT.</span></h2><p>{study[1]}</p></article></div>
      <div className="case-study-decisions"><p className="eyebrow">05 / DESIGN & ENGINEERING DECISIONS</p><div>{(study[2]||[]).map((item,index)=><div key={item}><span>0{index+1}</span><p>{item}</p></div>)}</div></div>
      <div className="case-study-grid case-study-grid--closing"><article className="case-study-block"><p className="eyebrow">06 / WHAT I LEARNED</p><p>{study[3]}</p></article><article className="case-study-block"><p className="eyebrow">07 / NEXT ITERATION</p><p>{study[4]}</p></article></div>
      <div className="detail-next"><span>END OF PROJECT FILE / {project.number}</span><button onClick={onBack}>RETURN TO THE INDEX <ArrowRight size={15} /></button></div>
    </section>
  );
}


function LiveSystemTelemetry() {
  const [elapsed, setElapsed] = useState(0);
  const [scrollDepth, setScrollDepth] = useState(0);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [activeSection, setActiveSection] = useState("HOME");
  const [clock, setClock] = useState(() => new Date());
  const startedAt = useRef(Date.now());

  useEffect(() => {
    let scrollTimer = null;

    const updateScrollDepth = () => {
      const root = document.documentElement;
      const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
      const nextDepth = Math.min(100, Math.round((window.scrollY / maxScroll) * 100));
      setScrollDepth((current) => current === nextDepth ? current : nextDepth);
    };

    const scheduleScrollUpdate = () => {
      if (scrollTimer !== null) return;
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null;
        updateScrollDepth();
      }, 120);
    };

    const updateViewport = () => {
      const nextViewport = { width: window.innerWidth, height: window.innerHeight };
      setViewport((current) =>
        current.width === nextViewport.width && current.height === nextViewport.height
          ? current
          : nextViewport
      );
      updateScrollDepth();
    };

    const sections = document.querySelectorAll("main section[id]");
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const nextSection = (visible.target.id || "HOME").replace(/-/g, " ").toUpperCase();
      setActiveSection((current) => current === nextSection ? current : nextSection);
    }, { threshold: [0.1, 0.25, 0.5, 0.75], rootMargin: "-12% 0px -28% 0px" });

    sections.forEach((section) => sectionObserver.observe(section));
    updateViewport();

    const tick = () => {
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
      setClock(new Date());
    };
    tick();

    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", updateViewport, { passive: true });
    const timer = window.setInterval(tick, 1000);

    return () => {
      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", updateViewport);
      window.clearInterval(timer);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      sectionObserver.disconnect();
    };
  }, []);

  const formatUptime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [hours, minutes, secs].map((value) => String(value).padStart(2, "0")).join(":");
  };
  const time = clock.toLocaleTimeString("en-GB", { hour12: false });

  return (
    <section id="telemetry" className="telemetry-section page-wrap" aria-labelledby="telemetry-title">
      <div className="telemetry-heading">
        <div><SectionLabel number="06">LIVE SYSTEM TELEMETRY</SectionLabel><h2 id="telemetry-title">THE SYSTEM<br/><span>AS IT RUNS.</span></h2></div>
        <p>A live readout of this browser session and an honest snapshot of the portfolio build. Local signals update as you explore; service states are labelled plainly rather than dressed up as live infrastructure.</p>
      </div>
      <div className="telemetry-console">
        <div className="telemetry-console-head"><span><i className="telemetry-live-dot"/> SESSION MONITOR / LOCAL</span><span>READ ONLY · NO TRACKING</span></div>
        <div className="telemetry-grid">
          <article className="telemetry-metric"><span>SESSION UPTIME</span><strong>{formatUptime(elapsed)}</strong><small>TIME SINCE THIS PAGE MOUNTED</small></article>
          <article className="telemetry-metric"><span>LOCAL CLOCK</span><strong>{time}</strong><small>DEVICE TIME · 24 HOUR</small></article>
          <article className="telemetry-metric"><span>SCROLL DEPTH</span><strong>{scrollDepth}<i>%</i></strong><div className="telemetry-meter"><i style={{ width: scrollDepth + "%" }}/></div></article>
          <article className="telemetry-metric"><span>VIEWPORT</span><strong>{viewport.width}<i> × </i>{viewport.height}</strong><small>LIVE WINDOW DIMENSIONS</small></article>
        </div>
        <div className="telemetry-session-line"><span>ACTIVE ZONE</span><strong>{activeSection}</strong><span>SESSION STATE</span><strong><i className="telemetry-live-dot"/> ACTIVE</strong></div>
      </div>
      <div className="telemetry-status-head"><span>PLATFORM STATUS / VERIFIED SNAPSHOT</span><span>22 DEC 2026</span></div>
      <div className="telemetry-status-grid">
        <article className="telemetry-status-card"><div><span>01 / CLIENT</span><i className="telemetry-state telemetry-state-live"/></div><h3>Frontend</h3><strong>DEPLOYED</strong><p>React + Vite portfolio delivered through GitHub Pages.</p></article>
        <article className="telemetry-status-card"><div><span>02 / SERVICE</span><i className="telemetry-state telemetry-state-pending"/></div><h3>Public API</h3><strong>NOT CONNECTED</strong><p>FastAPI exists in the project, but a public hosted runtime is not yet configured.</p></article>
        <article className="telemetry-status-card"><div><span>03 / INTELLIGENCE</span><i className="telemetry-state telemetry-state-pending"/></div><h3>AI services</h3><strong>LOCAL ONLY</strong><p>AI chat, web research and persistent memory are not presented as publicly online.</p></article>
        <article className="telemetry-status-card"><div><span>04 / EXPERIENCE</span><i className="telemetry-state telemetry-state-live"/></div><h3>Interactive layers</h3><strong>IN THE FRONTEND</strong><p>System Map, Project Anatomy and Engineering Lab run in the deployed interface.</p></article>
      </div>
      <div className="telemetry-footnote"><span>LIVE = THIS BROWSER SESSION / STATUS = LAST VERIFIED PROJECT STATE</span><span>NO FAKE VISITOR COUNTS. NO INVENTED SERVER METRICS.</span></div>
    </section>
  );
}

const FIELD_NOTES = [
  { id:"01", category:"BUILD LOG", filter:"software", title:"A portfolio should behave like a system.", date:"FIELD NOTE / 01", excerpt:"The shift was from presenting projects as static tiles to connecting the work: a System Map, project case files and an interactive engineering sandbox. Each layer should explain something, not just decorate the page.", tags:["React","Interaction design","Systems thinking"] },
  { id:"02", category:"ENGINEERING", filter:"engineering", title:"Make the production system easier to reason about.", date:"FIELD NOTE / 02", excerpt:"A simplified well-response sandbox became a way to explore how pressure, water cut, choke opening and lift assistance can influence a production index. The important lesson is to show assumptions and limits alongside the model.", tags:["Production engineering","Well performance","Learning model"] },
  { id:"03", category:"PROCESS", filter:"process", title:"Build. Verify. Then move.", date:"FIELD NOTE / 03", excerpt:"The work is being delivered in deliberate stages. Each feature gets its own implementation, production build and deployment check before the next one begins. A green workflow is evidence; an untested claim is not.", tags:["GitHub","CI/CD","Iteration"] },
  { id:"04", category:"LEARNING", filter:"engineering", title:"Keep the engineering and software worlds connected.", date:"FIELD NOTE / 04", excerpt:"Petroleum Engineering and frontend development are different disciplines, but both reward curiosity about what happens beneath the surface. The aim is to keep learning by building, testing and explaining ideas clearly.", tags:["Petroleum engineering","Frontend","Research"] },
  { id:"05", category:"FIELD EXPOSURE", filter:"engineering", title:"A closer look at equipment and testing.", date:"FIELD NOTE / 05", excerpt:"The Hydroserve excursion in Port Harcourt offered exposure to equipment and laboratory work, including blowout preventers and slurry testing. Seeing engineering practice beyond lecture notes makes the theory more concrete.", tags:["Hydroserve","BOP","Lab exposure"] },
];
function FieldNotes() {
  const [filter, setFilter] = useState("all");
  const filters = [{label:"ALL NOTES",value:"all"},{label:"SOFTWARE",value:"software"},{label:"ENGINEERING",value:"engineering"},{label:"PROCESS",value:"process"}];
  const visible = FIELD_NOTES.filter((note) => filter === "all" || note.filter === filter);
  return (
    <section id="field-notes" className="field-notes-section page-wrap" aria-labelledby="field-notes-title">
      <div className="field-notes-heading">
        <div><SectionLabel number="07">FIELD NOTES / WORKING JOURNAL</SectionLabel><h2 id="field-notes-title">THOUGHTS FROM<br/><span>THE WORKBENCH.</span></h2></div>
        <p>Short records of things explored, built and learned across engineering and software. Not a highlight reel — a working log of the thinking behind the work.</p>
      </div>
      <div className="field-notes-toolbar"><span>INDEX / {String(visible.length).padStart(2,"0")} ENTRIES</span><div role="group" aria-label="Filter field notes">{filters.map((item)=><button key={item.value} type="button" className={filter===item.value?"is-active":""} aria-pressed={filter===item.value} onClick={()=>setFilter(item.value)}>{item.label}</button>)}</div></div>
      <div className="field-notes-grid">
        {visible.map((note)=>(
          <article className="field-note-card" key={note.id}>
            <div className="field-note-meta"><span>{note.date}</span><span>{note.category}</span></div>
            <div className="field-note-number">{note.id}<span> / OJ</span></div>
            <h3>{note.title}</h3>
            <p>{note.excerpt}</p>
            <div className="field-note-tags">{note.tags.map((tag)=><span key={tag}>{tag}</span>)}</div>
          </article>
        ))}
      </div>
      <div className="field-notes-footer"><span>NOTES ARE ADDED AS THE WORK EVOLVES.</span><span>OBSERVE / BUILD / DOCUMENT / REPEAT</span></div>
    </section>
  );
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aiMode, setAiMode] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState("home");
  const [selectedProject, setSelectedProject] = useState(null);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalOutput, setTerminalOutput] = useState("SYSTEM READY. TYPE “HELP” TO EXPLORE.");
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const returnHome = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };

    returnHome();
    window.addEventListener("pageshow", returnHome);

    return () => {
      window.removeEventListener("pageshow", returnHome);
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);
  useEffect(() => {
    const updateHeader = () => setHeaderScrolled(window.scrollY > 28);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);
  useEffect(() => { const title=selectedProject?`${selectedProject.title} — Olamide Joseph`:activeView==="work"?"Selected Work — Olamide Joseph":activeView==="contact"?"Contact — Olamide Joseph":"OLAMIDE JOSEPH — Olamide Joseph";const description=selectedProject?.description||"Olamide Joseph — frontend developer and petroleum engineering student building digital products, interfaces and AI-assisted systems.";document.title=title;document.querySelector('meta[name="description"]')?.setAttribute("content",description);document.querySelector('meta[property="og:title"]')?.setAttribute("content",title);document.querySelector('meta[property="og:description"]')?.setAttribute("content",description);},[activeView,selectedProject]);
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeButton = document.querySelector(".menu-close");
    closeButton?.focus();
    function trapFocus(event) {
      if (event.key !== "Tab") return;
      const items = [...document.querySelectorAll("#portfolio-menu button, #portfolio-menu a")];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    document.addEventListener("keydown", trapFocus);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", trapFocus);
      document.querySelector(".menu-trigger")?.focus();
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("blackbox-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0b0b0c" : "#f4f4f2");
  }, [theme]);

  const navigate = useCallback((href) => {
    setMobileMenuOpen(false);
    if (href === "#contact-form") { setSelectedProject(null); setActiveView("contact"); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); return; }
    if (href === "#work") {
      setSelectedProject(null);
      setActiveView("work");
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    setActiveView("home");
    window.setTimeout(() => {
      if (href === "#top") window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      else document.querySelector(href)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }, 40);
  }, [reduceMotion]);

  const openAI = useCallback((mode) => setAiMode(mode), []);

  useEffect(() => {
    function handleKey(event) {
      const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      } else if (event.key === "Escape") {
        setPaletteOpen(false);
        setAiMode(null);
        setMobileMenuOpen(false);
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function runTerminal(event) {
    event.preventDefault();
    const command = terminalInput.trim().toLowerCase();
    const commands = {
      help: "AVAILABLE: HOME · ABOUT · WORK · PROJECTS · SYSTEM · AI · LAB · BUILD · CV · CONTACT · CLEAR",
      about: "A petroleum engineering student and frontend developer exploring interfaces, systems, and AI-assisted tools.",
      work: "OPENING THE WORK INDEX. SEVEN PROJECT FILES ARE AVAILABLE TO EXPLORE.",
      projects: "OPENING THE WORK INDEX. SELECT A PROJECT TO READ ITS CASE FILE.",
      home: "RETURNING TO OLAMIDE JOSEPH HOME PAGE.",
      system: "FRONTEND: REACT + VITE / STYLING: TAILWIND CSS / MOTION: MOTION FOR REACT / BACKEND: FASTAPI (HOSTING PENDING) / AI: GEMINI / WEB RESEARCH: TAVILY / MEMORY: SQLITE",
      ai: "PORTFOLIO INTELLIGENCE USES FASTAPI + GEMINI. THE BACKEND IS NOT HOSTED YET, SO AI CHAT, TAVILY RESEARCH AND SQLITE MEMORY ARE CURRENTLY OFFLINE.",
      lab: "THE AI LAB MODULE IS QUEUED FOR PHASE 4.",
      build: "THE AI BUILDER MODULE IS QUEUED FOR PHASE 5.",
      cv: "CV: FRONTEND DEVELOPER / REACT.JS / JAVASCRIPT / TAILWIND CSS. SCROLL TO THE CV SECTION TO REVIEW OR PRINT THE FULL RESUME.",
      contact: "EMAIL: josephola577@gmail.com. LINKEDIN: linkedin.com/in/olamide-joseph-smspe-smacs-b74991346/",
      clear: "",
    };
    const destinations = { home: "#top", about: "#about", system: "#system", cv: "#cv", contact: "#contact" };
    if (command === "work" || command === "projects") navigate("#work");
    else if (destinations[command]) navigate(destinations[command]);
    else if (["ai", "lab", "build"].includes(command)) openAI(command === "ai" ? "ask" : command);
    setTerminalOutput(commands[command] ?? `COMMAND NOT FOUND: ${command.toUpperCase()}. TYPE “HELP” FOR AVAILABLE COMMANDS.`);
    setTerminalInput("");
  }

  return (
    <>
      {createPortal(<AmbientField theme={theme} />, document.body)}
      <div className={`app-shell theme-${theme}`} data-ambient-experience="active">
      <a className="skip-link" href="#top">SKIP TO CONTENT</a>
      <InteractionLayer />
      <div className="noise-layer" aria-hidden="true" />
      <header className={`site-header${headerScrolled ? " is-scrolled" : ""}`}>
        <a className="brand" href="#top" onClick={(event) => { event.preventDefault(); navigate("#top"); }} aria-label="Olamide Joseph home">
          <span className="brand-monogram" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none" focusable="false">
              <path d="M10 10h11v19H10z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M18 10h13v14c0 3.3-2.1 5-5.4 5H24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M7 6h5M28 34h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-word">OLAMIDE<span>JOSEPH</span></span>
          <span className="brand-version">/ 001</span>
        </a>
        <div className="header-actions">
          <button className="command-trigger" onClick={() => setPaletteOpen(true)} aria-label="Open command palette"><Command size={14} /><span>COMMAND</span><kbd>⌘ K</kbd></button>
          <button className="theme-toggle" onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="mobile-menu-button menu-trigger" aria-expanded={mobileMenuOpen} aria-controls="portfolio-menu" onClick={() => setMobileMenuOpen((current) => !current)} aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}>{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="portfolio-menu"
            className="fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio navigation"
            initial={reduceMotion ? false : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="menu-inner">
              <div className="menu-kicker"><span><span className="status-dot" /> OLAMIDE JOSEPH / NAVIGATION</span><button className="menu-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation"><X size={22} /></button></div>
              <nav className="menu-links" aria-label="Main navigation">
                {[{ label: "Home", href: "#top" }, ...navItems].map((item, index) => (
                  <motion.a key={item.href} href={item.href}
                    initial={reduceMotion ? false : { opacity: 0, x: -56 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.48, delay: reduceMotion ? 0 : 0.08 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                    onClick={(event) => { event.preventDefault(); navigate(item.href); }}>
                    <span className="menu-number">{String(index).padStart(2, "0")}</span>
                    <span>{item.label}</span><ArrowUpRight className="menu-arrow" size={25} />
                  </motion.a>
                ))}
              </nav>
              <div className="menu-footer"><span>PORTFOLIO / 2026</span><span>SELECT A DESTINATION ↗</span></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="top">
        {activeView === "contact" ? <ContactPage onBack={() => navigate("#contact")} /> : activeView === "work" ? (selectedProject ? <ProjectDetail project={selectedProject} onBack={() => setSelectedProject(null)} reduceMotion={reduceMotion} /> : <WorkArchive projects={projects} onSelect={setSelectedProject} onHome={() => navigate("#top")} reduceMotion={reduceMotion} />) : (
        <>
        <section className="hero-section page-wrap">
          <div className="hero-topline"><span><span className="status-dot" /> INDEPENDENT DIGITAL SYSTEMS</span><span>PORTFOLIO / 2026</span></div>
          <div className="hero-grid">
            <div className="hero-copy">
              <motion.div className="hero-presence" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
                <span className="presence-indicator" aria-hidden="true"><i /></span>
                <span className="presence-copy"><strong>ONLINE</strong><span>OPEN TO CONNECT</span></span>
                <span className="presence-signal" aria-hidden="true"><i /><i /><i /></span>
              </motion.div>
              <motion.p className="eyebrow hero-eyebrow" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>PETROLEUM ENGINEERING × FRONTEND DEVELOPMENT</motion.p>
              <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08 }}>
                THINK<br /><span className="outline-type">BEYOND</span><br />THE <span className="italic-type">BOX.</span>
              </motion.h1>
              <motion.div className="hero-bottom-copy" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.6 }}>
                <span className="hero-asterisk">✳</span>
                <p>A working archive of <strong>digital experiences</strong>, technical experiments and ideas shaped through engineering, design and continuous learning.</p>
              </motion.div>
              <div className="hero-cta-row">
                <a className="button-primary" href="#work" onClick={(event) => { event.preventDefault(); navigate("#work"); }}>EXPLORE THE WORK <ArrowDownRight size={16} /></a>
                <button className="button-text" onClick={() => setPaletteOpen(true)}><Command size={15} /> EXPLORE THE SYSTEM</button>
              </div>
            </div>
            <motion.div className="hero-art" data-cursor-label="EXPERIENCE" initial={reduceMotion ? false : { opacity: 0, scale: 0.92, rotate: 3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, delay: 0.18 }}>
              <div className="art-topline"><span>FIG. 001 / OJ</span><span>INTERACTIVE ENVIRONMENT</span></div>
              <div className="art-grid">
                <div className="art-cross cross-one" /><div className="art-cross cross-two" />
                <div className="art-orbit orbit-large" /><div className="art-orbit orbit-medium" /><div className="art-orbit orbit-small" />
                <div className="art-spiral-ring" aria-hidden="true" />
                <div className="art-cube"><div className="cube-face cube-front" /><div className="cube-face cube-side" /><div className="cube-face cube-top" /></div>
                <div className="art-center-label">B / 001</div>
                <div className="art-coordinate coord-one">01.2941° N<br />36.8219° E</div>
                <div className="art-coordinate coord-two">IDEA → INTERFACE<br />SIGNAL → SYSTEM</div>
                <div className="art-corner corner-one" /><div className="art-corner corner-two" />
              </div>
              <div className="art-bottomline"><span>FORM FOLLOWS FUNCTION.</span><span className="art-live"><i /> SYSTEM ONLINE</span></div>
            </motion.div>
          </div>
          <div className="hero-index-row"><span>01 — INTRODUCTION</span><span>SCROLL TO DECODE <ArrowDownRight size={13} /></span><span>DESIGNED FOR CURIOSITY</span></div>
        </section>

        <MotionMarquee />

        <InteractiveWorkbench onOpenProject={(project) => { setSelectedProject(project); setActiveView("work"); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); }} />

        <SystemMap onOpenProject={(project) => { setSelectedProject(project); setActiveView("work"); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); }} />

        <section className="manifesto-section">
          <div className="page-wrap manifesto-grid">
            <SectionLabel number="01">THE PREMISE</SectionLabel>
            <div className="manifesto-content">
              <p className="manifesto-headline">I DON'T JUST WANT TO BUILD <span>WEBSITES.</span></p>
              <p className="manifesto-body">I want to build <span>experiences</span> that make people pause, <span>tools</span> that make complex things clearer, and systems that prove good engineering can have a point of view.</p>
              <div className="manifesto-signoff"><span>THE MINDSET</span><span className="signoff-line" /><span>ALWAYS IN PROGRESS ↗</span></div>
            </div>
          </div>
        </section>

        <MotionMarquee reverse secondary />

        <section id="system" className="system-section">
          <div className="page-wrap">
            <div className="section-heading-row system-heading">
              <div><SectionLabel number="03">INTELLIGENCE LAYER</SectionLabel><h2>THREE WAYS<br />TO <span>INTERACT.</span></h2></div>
              <p className="section-intro">Not AI for the label. AI with a job to do. Each module has a distinct purpose, interface, and set of constraints.</p>
            </div>
            <div className="capabilities-grid">
              {capabilities.map((item, index) => (
                <motion.button key={item.number} className="capability-card" onClick={() => openAI(item.command)} whileHover={reduceMotion ? undefined : { y: -4 }} transition={{ duration: 0.2 }}>
                  <div className="capability-top"><span>{item.number} / MODULE</span><ArrowUpRight size={17} /></div>
                  <div className="capability-icon">{index === 0 ? <Sparkles size={22} /> : index === 1 ? <Cpu size={22} /> : <Braces size={22} />}</div>
                  <p className="eyebrow">{item.eyebrow}</p>
                  <h3>{item.title}</h3>
                  <p className="capability-description">{item.description}</p>
                  <span className="capability-open">OPEN MODULE <ArrowRight size={14} /></span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        <section id="engineering" className="engineering-section"><div className="page-wrap"><div className="section-heading-row engineering-heading"><div><SectionLabel number="04">UNDER THE INTERFACE</SectionLabel><h2>BUILT WITH<br/><span>INTENTION.</span></h2></div><p className="section-intro">A practical view of the tools, architecture and implementation behind this portfolio — with working features separated from planned modules.</p></div><div className="engineering-grid"><article className="engineering-panel"><p className="eyebrow">FRONTEND / IMPLEMENTED</p><h3>The experience layer</h3><p>React and Vite power the interface, with responsive styling, Motion for interaction, and a component-led structure for the portfolio, archive and project case studies.</p><div className="engineering-tags"><span>REACT 18</span><span>VITE 6</span><span>JAVASCRIPT</span><span>TAILWIND CSS</span><span>MOTION</span></div></article><article className="engineering-panel"><p className="eyebrow">BACKEND / IMPLEMENTED LOCALLY</p><h3>The service layer</h3><p>FastAPI exposes the portfolio API and AI endpoints. Gemini handles generated responses, Tavily supports optional web research, and SQLite stores conversation and research memory.</p><div className="engineering-tags"><span>PYTHON</span><span>FASTAPI</span><span>GEMINI</span><span>TAVILY</span><span>SQLITE</span></div></article><article className="engineering-panel engineering-panel--wide"><div><p className="eyebrow">CURRENT DELIVERY STATUS</p><h3>Transparent by design.</h3><p>The frontend is built for static hosting on GitHub Pages. The FastAPI service still needs a separately hosted runtime and private environment variables before public AI chat, web research, persistent memory and contact email delivery can operate online.</p></div><div className="engineering-status-list"><span><i className="status-live"/> FRONTEND / BUILDABLE</span><span><i className="status-local"/> API / LOCAL IMPLEMENTATION</span><span><i className="status-pending"/> PUBLIC BACKEND / PENDING</span><span><i/> AI LAB + BUILDER / PLANNED</span></div></article></div></div></section>

        <EngineeringLab />

        <LiveSystemTelemetry />

        <FieldNotes />

        <section id="about" className="about-section page-wrap">
          <div className="about-left"><SectionLabel number="04">THE OPERATOR</SectionLabel><h2>BUILT BY<br /><span>CURIOSITY.</span></h2><p className="about-statement">I study Petroleum Engineering while building a parallel practice in frontend development. I enjoy shaping interfaces, testing ideas and understanding how systems work beneath the surface. My interests move between engineering, software, research and visual storytelling — connected by a habit of learning by building.</p><div className="about-note"><span>NO SHORTCUTS.</span><span>NO STATIC THINKING.</span><span>JUST THE WORK.</span></div></div>
          <div className="about-right">
            <div className="operator-card">
              <div className="operator-card-head"><span>OPERATOR PROFILE / 001</span><span>STATUS: LEARNING + BUILDING</span></div>
              <div className="operator-initials" aria-label="Abstract monogram, no profile photo">OJ<span>.</span></div>
              <div className="operator-name">OLAMIDE JOSEPH</div>
              <div className="operator-role">FRONTEND DEVELOPER / PETROLEUM ENGINEERING</div>
              <div className="operator-rule" />
              <div className="operator-facts"><div><span>01 / FOCUS</span><strong>Frontend + AI</strong></div><div><span>02 / APPROACH</span><strong>Build. Test. Refine.</strong></div><div><span>03 / PRINCIPLE</span><strong>Proof over claims.</strong></div></div>
            </div>
            <div className="stack-strip"><span>THE CURRENT TOOLKIT</span><div><span>REACT</span><span>JAVASCRIPT</span><span>TAILWIND</span><span>PYTHON</span><span>FASTAPI</span></div></div>
          </div>
        </section>

 
        <section id="certifications" className="certifications-section page-wrap">
          <div className="section-heading-row certifications-heading">
            <div><SectionLabel number="05">CREDENTIALS / VERIFIED LEARNING</SectionLabel><h2>LEARNED.<br /><span>THEN EARNED.</span></h2></div>
            <p className="section-intro">A growing record of certifications and structured learning. Each entry can be updated with its issue date, credential ID and verification link.</p>
          </div>
          <div className="certifications-grid">
            {certifications.map((item) => (
              <article className="certification-card" key={item.number}>
                <div className="certification-card-top"><span>{item.number} / CREDENTIAL</span><Award size={18} strokeWidth={1.5} /></div>
                <h3>{item.title}</h3>
                <p className="certification-issuer">{item.issuer}</p>
                <p className="certification-detail">{item.detail}</p>
                <div className="certification-meta"><span>{item.year}</span><span>{item.credentialId}</span></div>
                {item.credentialUrl ? <a className="certification-link" href={item.credentialUrl} target="_blank" rel="noopener noreferrer">VERIFY CREDENTIAL <ArrowUpRight size={14} /></a> : <span className="certification-pending">VERIFICATION LINK / OPTIONAL</span>}
              </article>
            ))}
          </div>
        </section>

        <section id="cv" className="cv-section page-wrap">
          <div className="section-heading-row cv-heading">
            <div><SectionLabel number="06">THE CREDENTIALS</SectionLabel><h2>THE WORK.<br /><span>ON PAPER.</span></h2></div>
            <div className="cv-heading-side"><p className="section-intro">A concise record of my frontend skills, selected projects, education, and leadership. Download the PDF or review the full profile below.</p><div className="cv-actions"><a className="button-primary" href={`${import.meta.env.BASE_URL}cv.pdf`} download="Olamide-Joseph-CV.pdf">DOWNLOAD CV PDF <ArrowDownRight size={16}/></a><button className="button-text cv-print-button" onClick={() => window.print()}>PRINT / SAVE AS PDF <ArrowUpRight size={16}/></button></div></div>
          </div>
          <article className="resume-sheet">
            <div className="resume-topline"><span>OLAMIDE JOSEPH / OPERATOR FILE</span><span>CV — 001 / 2026</span></div>
            <header className="resume-header">
              <div><p className="eyebrow">FRONTEND DEVELOPER / REACT.JS / JAVASCRIPT / TAILWIND CSS</p><h3>OLAMIDE JOSEPH<br /><span>OLUWADAMILARE</span></h3></div>
              <div className="resume-contact"><a href="tel:+2348149148942">+234 814 914 8942</a><a href="mailto:josephola577@gmail.com">josephola577@gmail.com</a><span>Nigeria</span></div>
            </header>
            <div className="resume-links"><a href="https://github.com/olamidejoseph/" target="_blank" rel="noreferrer"><Github size={14} /> GitHub <ArrowUpRight size={12} /></a><a href="https://www.linkedin.com/in/olamide-joseph-smspe-smacs-b74991346/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a><a href="https://otobong.vercel.app/" target="_blank" rel="noreferrer">Portfolio Projects <ArrowUpRight size={12} /></a></div>
            <div className="resume-section"><h4><span>01</span> PROFESSIONAL SUMMARY</h4><p>Intermediate Frontend Developer skilled in HTML, CSS, JavaScript, React.js, and Tailwind CSS, with hands-on experience developing and deploying web projects. Interested in building responsive, accessible, and user-friendly web applications that solve practical problems. Certified in Frontend Web Development by Pioneer Yourself 50 (PY50), with a strong commitment to continuous learning, clean implementation, and collaborative problem-solving.</p></div>
            <div className="resume-section"><h4><span>02</span> TECHNICAL SKILLS</h4><div className="resume-skills"><p><strong>Languages</strong><span>HTML5, CSS3, JavaScript (ES6+)</span></p><p><strong>Frameworks and Styling</strong><span>React.js, Tailwind CSS</span></p><p><strong>Development</strong><span>Responsive Web Design, UI Development, Component-Based Architecture, DOM Manipulation, Debugging</span></p><p><strong>Tools and Platforms</strong><span>GitHub, Vercel, Visual Studio Code</span></p></div></div>
            <div className="resume-section"><h4><span>03</span> SELECTED PROJECTS</h4><div className="resume-project"><div><strong>OTOBONG — Fashion Website</strong><a href="https://otobong.vercel.app/" target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={11} /></a></div><p>Developed a fashion-focused web project with an emphasis on visual presentation, branding, and user experience. Applied frontend development skills to create a digital platform for a fashion brand.</p></div><div className="resume-project"><div><strong>Mark Box — Fresh Food Sourcing Platform</strong><a href="https://mark-box.vercel.app/" target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={11} /></a></div><p>Built a web project concept focused on simplifying fresh food sourcing. Explored interface design and digital presentation for a practical, consumer-oriented service.</p></div><div className="resume-project"><div><strong>Edit Scout AI — Web Application</strong><a href="https://edit-scout-ai.vercel.app/" target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={11} /></a></div><p>Developed a web project focused on AI-assisted discovery of video-editing work opportunities. Explored the application of web technologies to streamline opportunity discovery.</p></div><div className="resume-project"><div><strong>WhatsApp Status Web</strong><a href="https://whatsapp-status-web-ola.vercel.app/" target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={11} /></a></div><p>Built and deployed a web project related to WhatsApp status content. Practised implementing web interfaces and publishing projects for public access.</p></div><div className="resume-project"><div><strong>Birthday Wishlist — Personal Web Experience</strong><a href="https://wishlist-omega-six.vercel.app/" target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={11} /></a></div><p>Creating a personalised birthday website with a curated wishlist, featured gift ideas, experience contributions, and a message wall. The project is live and still in progress.</p></div>
              <div className="resume-project"><div><strong>SOLARIS 3D — Interactive Solar System Explorer</strong><a href="https://github.com/olamidejoseph/solaris-3d-project/tree/main/solaris-3d" target="_blank" rel="noreferrer">SOURCE CODE <ArrowUpRight size={11} /></a></div><p>Built a cinematic, interactive 3D Solar System explorer with Three.js, featuring nine celestial bodies, orbital simulation, selectable planets, planetary information, camera controls, and adjustable simulation speed.</p></div></div>
            <div className="resume-two-col"><div className="resume-section"><h4><span>04</span> EDUCATION</h4><p><strong>University of Uyo, Akwa Ibom State, Nigeria</strong><br />B.Eng. Petroleum Engineering | 400 Level</p></div><div className="resume-section"><h4><span>05</span> CERTIFICATION</h4><p><strong>Frontend Web Development</strong><br />Pioneer Yourself 50 (PY50)</p></div></div>
            <div className="resume-two-col"><div className="resume-section"><h4><span>06</span> ACHIEVEMENTS & LEADERSHIP</h4><ul><li>First-place winner, ACS150 LinkedIn Challenge.</li><li>ALP Team Lead, Society of Petroleum Engineers, University of Uyo Student Chapter.</li></ul></div><div className="resume-section"><h4><span>07</span> PROFESSIONAL STRENGTHS</h4><div className="resume-tags"><span>Problem-solving</span><span>Creativity</span><span>Adaptability</span><span>Continuous Learning</span><span>Teamwork</span><span>Communication</span></div></div></div>
            <div className="resume-bottomline"><span>OLAMIDE JOSEPH OLUWADAMILARE</span><span>PROOF OVER CLAIMS.</span></div>
          </article>
        </section>

        <section className="terminal-section">
          <div className="page-wrap">
            <div className="terminal-heading"><SectionLabel number="06">DIRECT ACCESS</SectionLabel><span><Terminal size={15} /> OJ CLI</span></div>
            <div className="terminal-window">
              <div className="terminal-bar"><div><i /><i /><i /></div><span>visitor@olamidejoseph:~</span><span>INTERACTIVE TERMINAL / 001</span></div>
              <div className="terminal-content">
                <p className="terminal-welcome">WELCOME TO OLAMIDE JOSEPH INTERFACE.</p>
                <p className="terminal-output">{terminalOutput}</p>
                <form className="terminal-form" onSubmit={runTerminal}><span>visitor@olamidejoseph <b>~</b> $</span><input value={terminalInput} onChange={(event) => setTerminalInput(event.target.value)} placeholder="type a command..." aria-label="Terminal command" autoComplete="off" /><button type="submit" aria-label="Run command"><ArrowRight size={16} /></button></form>
                <div className="terminal-hint">TRY: HELP · ABOUT · WORK · SYSTEM · AI · LAB · BUILD · CONTACT</div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section page-wrap">
          <SectionLabel number="07">END OF TRANSMISSION?</SectionLabel>
          <div className="contact-main"><h2>LET'S MAKE<br /><span>SOMETHING</span><br />MATTER.</h2><div className="contact-side"><p>Have a role, a collaboration, or a problem worth solving? Start a conversation.</p><a className="button-primary" href="https://www.linkedin.com/in/olamide-joseph-smspe-smacs-b74991346/" target="_blank" rel="noreferrer">CONNECT ON LINKEDIN <ArrowUpRight size={16} /></a><a className="contact-github" href="https://github.com/olamidejoseph/" target="_blank" rel="noreferrer"><Github size={16} /> GITHUB / OLAMIDEJOSEPH</a><a className="contact-email-box" href="#contact-form" onClick={(event) => { event.preventDefault(); navigate("#contact-form"); }}><span className="contact-email-label">EMAIL / DIRECT ENQUIRIES</span><strong>josephola577@gmail.com</strong><span className="contact-email-action">START AN EMAIL ↗</span></a><a className="contact-email-box contact-phone-box" href="tel:+2348149148942" aria-label="Call +234 814 914 8942"><span className="contact-email-label">PHONE / DIRECT CALL</span><strong>+234 814 914 8942</strong><span className="contact-email-action">CALL THIS NUMBER ↗</span></a></div></div>
          
          <div className="contact-stamp"><span>OPEN TO OPPORTUNITIES</span><Zap size={15} /><span>LET THE WORK SPEAK</span></div>
        </section>
        </>)}
      </main>

      <footer className="site-footer page-wrap"><a className="brand footer-brand" href="#top" onClick={(event) => { event.preventDefault(); navigate("#top"); }} aria-label="Olamide Joseph home"><span className="brand-monogram" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" focusable="false"><path d="M10 10h11v19H10z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" /><path d="M18 10h13v14c0 3.3-2.1 5-5.4 5H24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 6h5M28 34h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg></span><span className="brand-word">OLAMIDE<span>JOSEPH</span></span></a><span>DESIGNED WITH INTENT. BUILT IN PUBLIC.</span><a href="#top" onClick={(event) => { event.preventDefault(); navigate("#top"); }}>BACK TO TOP ↑</a><span>© 2026 / OJ</span></footer>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={navigate} onOpenAI={openAI} onOpenProject={(project) => { setSelectedProject(project); setActiveView("work"); setPaletteOpen(false); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); }} />
      <AIOverlay mode={aiMode} onClose={() => setAiMode(null)} />
      </div>
    </>
  );
}
