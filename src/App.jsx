import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform, AnimatePresence, useInView } from "framer-motion";

// ── Fonts via Google ──────────────────────────────────────────────────────────
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Serif+Display:ital@0;1&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --black: #050505;
      --white: #f0ede8;
      --accent: #c8ff00;
      --accent2: #ff6b35;
      --glass: rgba(255,255,255,0.04);
      --glass-border: rgba(255,255,255,0.08);
      --glow: rgba(200,255,0,0.15);
    }

    html { scroll-behavior: auto; }

    body {
      background: var(--black);
      color: var(--white);
      font-family: 'Space Mono', monospace;
      overflow-x: hidden;
      cursor: none;
    }

    ::selection { background: var(--accent); color: var(--black); }

    /* Scrollbar */
    ::-webkit-scrollbar { width: 2px; }
    ::-webkit-scrollbar-track { background: var(--black); }
    ::-webkit-scrollbar-thumb { background: var(--accent); }

    /* Noise overlay */
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      z-index: 9999;
      pointer-events: none;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.035'/%3E%3C/svg%3E");
      background-size: 200px 200px;
      opacity: 0.6;
      mix-blend-mode: overlay;
    }

    .display-font { font-family: 'Bebas Neue', sans-serif; }
    .serif-font { font-family: 'DM Serif Display', serif; }

    /* Glassmorphism */
    .glass {
      background: var(--glass);
      border: 1px solid var(--glass-border);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    /* Magnetic button base */
    .magnetic { transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1); }

    /* Marquee */
    @keyframes marquee {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    .marquee-track { animation: marquee 18s linear infinite; }
    .marquee-track:hover { animation-play-state: paused; }

    /* Gradient blobs */
    @keyframes blob1 {
      0%, 100% { transform: translate(0,0) scale(1); }
      33% { transform: translate(60px,-40px) scale(1.1); }
      66% { transform: translate(-30px,60px) scale(0.9); }
    }
    @keyframes blob2 {
      0%, 100% { transform: translate(0,0) scale(1); }
      33% { transform: translate(-50px,50px) scale(1.15); }
      66% { transform: translate(70px,-30px) scale(0.85); }
    }
    .blob1 { animation: blob1 14s ease-in-out infinite; }
    .blob2 { animation: blob2 18s ease-in-out infinite; }

    /* Scroll progress */
    .progress-bar {
      position: fixed; top: 0; left: 0; height: 2px;
      background: var(--accent); z-index: 10000;
      transform-origin: left;
    }

    /* Floating particles */
    @keyframes float-up {
      0% { opacity: 0; transform: translateY(0) scale(0); }
      20% { opacity: 1; }
      100% { opacity: 0; transform: translateY(-120px) scale(1.5); }
    }

    /* SVG path draw */
    .path-draw {
      stroke-dasharray: 1000;
      stroke-dashoffset: 1000;
      transition: stroke-dashoffset 2s cubic-bezier(0.77,0,0.175,1);
    }
    .path-draw.drawn { stroke-dashoffset: 0; }

    /* Tilt card */
    .tilt-card { transform-style: preserve-3d; }

    /* Image hover zoom */
    .img-zoom { overflow: hidden; }
    .img-zoom img, .img-zoom .img-inner {
      transition: transform 0.7s cubic-bezier(0.23,1,0.32,1);
    }
    .img-zoom:hover .img-inner { transform: scale(1.08); }

    /* Underline hover */
    .hover-underline {
      position: relative;
      display: inline-block;
    }
    .hover-underline::after {
      content: '';
      position: absolute;
      bottom: -2px; left: 0;
      width: 0; height: 1px;
      background: var(--accent);
      transition: width 0.4s cubic-bezier(0.23,1,0.32,1);
    }
    .hover-underline:hover::after { width: 100%; }

    /* Horizontal scroll */
    .h-scroll-container {
      display: flex;
      gap: 2rem;
      width: max-content;
    }

    /* Loading screen */
    @keyframes counter {
      from { content: "000"; }
      to { content: "100"; }
    }

    /* Glow pulse */
    @keyframes glow-pulse {
      0%, 100% { box-shadow: 0 0 20px var(--glow); }
      50% { box-shadow: 0 0 60px var(--glow), 0 0 120px rgba(200,255,0,0.05); }
    }
    .glow-pulse { animation: glow-pulse 3s ease-in-out infinite; }

    /* Text shimmer */
    @keyframes shimmer {
      0% { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    .text-shimmer {
      background: linear-gradient(90deg, var(--white) 40%, var(--accent) 50%, var(--white) 60%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: shimmer 4s linear infinite;
    }
  `}</style>
);

// ── Custom Cursor ─────────────────────────────────────────────────────────────
const CustomCursor = () => {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [text, setText] = useState("");
  const [particles, setParticles] = useState([]);
  const mouse = { x: useMotionValue(-100), y: useMotionValue(-100) };
  const smoothX = useSpring(mouse.x, { stiffness: 80, damping: 20 });
  const smoothY = useSpring(mouse.y, { stiffness: 80, damping: 20 });
  const dotX = useSpring(mouse.x, { stiffness: 200, damping: 25 });
  const dotY = useSpring(mouse.y, { stiffness: 200, damping: 25 });

  useEffect(() => {
    const move = (e) => {
      mouse.x.set(e.clientX);
      mouse.y.set(e.clientY);
    };

    const handleEnter = (e) => {
      const el = e.target.closest("[data-cursor]");
      if (el) {
        setHovered(true);
        setText(el.dataset.cursor || "");
      }
    };
    const handleLeave = () => { setHovered(false); setText(""); };

    const handleClick = (e) => {
      setClicked(true);
      setTimeout(() => setClicked(false), 300);
      // Particle burst
      const burst = Array.from({ length: 8 }, (_, i) => ({
        id: Date.now() + i,
        x: e.clientX,
        y: e.clientY,
        angle: (i / 8) * 360,
      }));
      setParticles(p => [...p, ...burst]);
      setTimeout(() => setParticles(p => p.filter(pt => !burst.find(b => b.id === pt.id))), 800);
    };

    window.addEventListener("mousemove", move);
    document.addEventListener("mouseover", handleEnter);
    document.addEventListener("mouseleave", handleLeave, true);
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", handleEnter);
      document.removeEventListener("mouseleave", handleLeave, true);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <>
      {/* Main cursor ring */}
      <motion.div
        ref={cursorRef}
        style={{ x: smoothX, y: smoothY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          scale: hovered ? 2.5 : clicked ? 0.6 : 1,
          opacity: 1,
          borderColor: hovered ? "#c8ff00" : "rgba(240,237,232,0.6)",
          backgroundColor: hovered && text ? "rgba(200,255,0,0.1)" : "transparent",
        }}
        transition={{ scale: { type: "spring", stiffness: 300, damping: 20 } }}
        className="pointer-events-none fixed z-[99998] w-10 h-10 rounded-full border flex items-center justify-center"
        style={{ x: smoothX, y: smoothY, translateX: "-50%", translateY: "-50%", position: "fixed", zIndex: 99998, width: 40, height: 40, borderRadius: "50%", border: "1px solid rgba(240,237,232,0.6)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", mixBlendMode: "difference" }}
      >
        {text && (
          <span style={{ fontSize: 9, fontFamily: "Space Mono, monospace", color: "#c8ff00", whiteSpace: "nowrap", fontWeight: 700, letterSpacing: 1 }}>
            {text}
          </span>
        )}
      </motion.div>

      {/* Dot */}
      <motion.div
        ref={dotRef}
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%", position: "fixed", zIndex: 99999, width: 5, height: 5, borderRadius: "50%", background: "#c8ff00", pointerEvents: "none" }}
        animate={{ scale: clicked ? 2 : 1 }}
      />

      {/* Particles */}
      {particles.map(p => (
        <motion.div
          key={p.id}
          style={{
            position: "fixed", zIndex: 99997, left: p.x, top: p.y,
            width: 4, height: 4, borderRadius: "50%", background: "#c8ff00",
            pointerEvents: "none", translateX: "-50%", translateY: "-50%",
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: Math.cos((p.angle * Math.PI) / 180) * 60,
            y: Math.sin((p.angle * Math.PI) / 180) * 60,
            opacity: 0, scale: 0,
          }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ))}
    </>
  );
};

// ── Loading Screen ─────────────────────────────────────────────────────────────
const LoadingScreen = ({ onComplete }) => {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      n += Math.floor(Math.random() * 7) + 3;
      if (n >= 100) { n = 100; clearInterval(id); setTimeout(() => { setDone(true); setTimeout(onComplete, 800); }, 400); }
      setCount(n);
    }, 40);
    return () => clearInterval(id);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
          style={{ position: "fixed", inset: 0, zIndex: 100000, background: "#050505", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}
        >
          {/* Animated logo mark */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            style={{ marginBottom: 60 }}
          >
            <svg width="60" height="60" viewBox="0 0 60 60">
              <motion.path
                d="M10 50 L30 10 L50 50"
                stroke="#c8ff00" strokeWidth="2" fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, ease: "easeInOut" }}
              />
              <motion.circle
                cx="30" cy="30" r="28"
                stroke="rgba(200,255,0,0.2)" strokeWidth="1" fill="none"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              />
            </svg>
          </motion.div>

          {/* Counter */}
          <div style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "clamp(80px,15vw,160px)", color: "#f0ede8", lineHeight: 1, letterSpacing: "-2px" }}>
            {String(count).padStart(3, "0")}
          </div>

          {/* Progress bar */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.05)" }}>
            <motion.div
              style={{ height: "100%", background: "#c8ff00", originX: 0 }}
              animate={{ scaleX: count / 100 }}
              transition={{ duration: 0.1 }}
            />
          </div>

          {/* Label */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 0.3 }}
            style={{ position: "absolute", bottom: 24, left: 24, fontFamily: "Space Mono, monospace", fontSize: 10, letterSpacing: 3, color: "#f0ede8", textTransform: "uppercase" }}
          >
            Loading Experience
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ── Scroll Progress ────────────────────────────────────────────────────────────
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return <motion.div className="progress-bar" style={{ scaleX, transformOrigin: "left" }} />;
};

// ── Navigation ────────────────────────────────────────────────────────────────
const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = ["Work", "About", "Services", "Contact"];

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 9000,
          padding: "20px 40px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          transition: "background 0.4s",
          background: scrolled ? "rgba(5,5,5,0.85)" : "transparent",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255,255,255,0.05)" : "none",
        }}
      >
        <div style={{ fontFamily: "Bebas Neue", fontSize: 24, letterSpacing: 3, color: "#c8ff00" }}>
          FOLIO
        </div>

        <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
          {links.map(l => (
            <a
              key={l}
              href={`#${l.toLowerCase()}`}
              data-cursor="GO"
              className="hover-underline"
              style={{ fontFamily: "Space Mono", fontSize: 11, letterSpacing: 2, color: "#f0ede8", textDecoration: "none", textTransform: "uppercase", opacity: 0.7, transition: "opacity 0.3s" }}
              onMouseEnter={e => e.target.style.opacity = 1}
              onMouseLeave={e => e.target.style.opacity = 0.7}
            >
              {l}
            </a>
          ))}

          <MagneticButton>
            <div style={{
              padding: "8px 24px",
              border: "1px solid #c8ff00",
              borderRadius: 2,
              fontFamily: "Space Mono",
              fontSize: 10,
              letterSpacing: 2,
              color: "#c8ff00",
              textTransform: "uppercase",
              background: "transparent",
              cursor: "none",
            }}>
              Hire Me
            </div>
          </MagneticButton>
        </div>
      </motion.nav>
    </>
  );
};

// ── Magnetic Button ───────────────────────────────────────────────────────────
const MagneticButton = ({ children, strength = 0.4 }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * strength);
    y.set((e.clientY - cy) * strength);
  };
  const handleLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy, display: "inline-block" }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor=""
      whileHover={{ scale: 1.05 }}
    >
      {children}
    </motion.div>
  );
};

// ── Text Reveal ───────────────────────────────────────────────────────────────
const TextReveal = ({ children, delay = 0, className = "", style = {} }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });

  return (
    <div ref={ref} style={{ overflow: "hidden", ...style }}>
      <motion.div
        className={className}
        initial={{ y: "110%", opacity: 0, filter: "blur(8px)" }}
        animate={inView ? { y: 0, opacity: 1, filter: "blur(0px)" } : {}}
        transition={{ duration: 0.9, delay, ease: [0.23, 1, 0.32, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
};

// ── Section Reveal ────────────────────────────────────────────────────────────
const FadeReveal = ({ children, delay = 0, y = 40 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-5% 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
      transition={{ duration: 1, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
};

// ── Background Blobs ──────────────────────────────────────────────────────────
const BackgroundBlobs = () => (
  <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
    <div className="blob1" style={{
      position: "absolute", top: "10%", left: "5%",
      width: 600, height: 600,
      background: "radial-gradient(circle, rgba(200,255,0,0.06) 0%, transparent 70%)",
      borderRadius: "50%", filter: "blur(40px)"
    }} />
    <div className="blob2" style={{
      position: "absolute", bottom: "20%", right: "5%",
      width: 500, height: 500,
      background: "radial-gradient(circle, rgba(255,107,53,0.06) 0%, transparent 70%)",
      borderRadius: "50%", filter: "blur(40px)"
    }} />
    <div style={{
      position: "absolute", top: "50%", left: "50%",
      width: 800, height: 800,
      transform: "translate(-50%,-50%)",
      background: "radial-gradient(circle, rgba(200,255,0,0.02) 0%, transparent 60%)",
      borderRadius: "50%", filter: "blur(60px)"
    }} />
  </div>
);

// ── Mouse Light ───────────────────────────────────────────────────────────────
const MouseLight = () => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 30, damping: 20 });
  const sy = useSpring(y, { stiffness: 30, damping: 20 });

  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <motion.div
      style={{
        position: "fixed", zIndex: 1, pointerEvents: "none",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(200,255,0,0.04) 0%, transparent 70%)",
        x: sx, y: sy, translateX: "-50%", translateY: "-50%",
        filter: "blur(10px)",
      }}
    />
  );
};

// ── Marquee ───────────────────────────────────────────────────────────────────
const Marquee = ({ items, reverse = false }) => {
  const content = [...items, ...items];
  return (
    <div style={{ overflow: "hidden", width: "100%" }}>
      <div
        className="marquee-track"
        style={{
          display: "flex", gap: "4rem", whiteSpace: "nowrap",
          animation: `marquee ${reverse ? "24s" : "18s"} linear infinite ${reverse ? "reverse" : ""}`,
        }}
      >
        {content.map((item, i) => (
          <span key={i} style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
            <span style={{ fontFamily: "Bebas Neue", fontSize: "clamp(36px,5vw,72px)", color: i % 4 === 0 ? "#c8ff00" : "rgba(240,237,232,0.15)", letterSpacing: 3 }}>
              {item}
            </span>
            <span style={{ color: "rgba(240,237,232,0.1)", fontSize: 24 }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ── Tilt Card ─────────────────────────────────────────────────────────────────
const TiltCard = ({ children, style = {} }) => {
  const ref = useRef(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 25 });
  const sry = useSpring(ry, { stiffness: 200, damping: 25 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(y * -10);
    ry.set(x * 10);
  };
  const handleLeave = () => { rx.set(0); ry.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d", ...style }}
    >
      {children}
    </motion.div>
  );
};

// ── Project Card ──────────────────────────────────────────────────────────────
const ProjectCard = ({ project, index }) => {
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });

  const colors = ["#c8ff00", "#ff6b35", "#7c3aed", "#06b6d4"];
  const accent = colors[index % colors.length];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 80 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, delay: index * 0.15, ease: [0.23, 1, 0.32, 1] }}
      data-cursor="VIEW"
    >
      <TiltCard>
        <motion.div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="glass img-zoom"
          style={{
            borderRadius: 4,
            overflow: "hidden",
            position: "relative",
            cursor: "none",
          }}
          animate={{ borderColor: hovered ? accent : "rgba(255,255,255,0.08)" }}
        >
          {/* Image placeholder with animated gradient */}
          <div
            className="img-inner"
            style={{
              height: 360,
              background: `linear-gradient(135deg, ${accent}10, rgba(5,5,5,0.8), ${accent}20)`,
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {/* Geometric art */}
            <svg width="200" height="200" viewBox="0 0 200 200" style={{ opacity: hovered ? 0.3 : 0.15, transition: "opacity 0.5s" }}>
              <circle cx="100" cy="100" r="80" stroke={accent} strokeWidth="0.5" fill="none" />
              <circle cx="100" cy="100" r="60" stroke={accent} strokeWidth="0.5" fill="none" strokeDasharray="10 5" />
              <circle cx="100" cy="100" r="40" stroke={accent} strokeWidth="0.5" fill="none" />
              <line x1="20" y1="100" x2="180" y2="100" stroke={accent} strokeWidth="0.5" />
              <line x1="100" y1="20" x2="100" y2="180" stroke={accent} strokeWidth="0.5" />
            </svg>

            {/* Project number */}
            <div style={{
              position: "absolute", top: 20, left: 20,
              fontFamily: "Bebas Neue", fontSize: 80, color: accent,
              opacity: 0.12, lineHeight: 1, userSelect: "none",
            }}>
              {String(index + 1).padStart(2, "0")}
            </div>

            {/* Hover overlay */}
            <motion.div
              animate={{ opacity: hovered ? 1 : 0 }}
              transition={{ duration: 0.4 }}
              style={{
                position: "absolute", inset: 0,
                background: `linear-gradient(180deg, transparent 0%, ${accent}15 100%)`,
                display: "flex", alignItems: "flex-end", padding: 24,
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: "50%",
                border: `1px solid ${accent}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: accent, fontSize: 18,
              }}>→</div>
            </motion.div>

            {/* Category badge */}
            <div style={{
              position: "absolute", top: 20, right: 20,
              fontFamily: "Space Mono", fontSize: 9, letterSpacing: 2,
              color: accent, textTransform: "uppercase",
              padding: "4px 10px",
              border: `1px solid ${accent}40`,
              borderRadius: 2,
              background: `${accent}10`,
            }}>
              {project.category}
            </div>
          </div>

          <div style={{ padding: "24px 28px 28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <h3 style={{ fontFamily: "Bebas Neue", fontSize: 32, letterSpacing: 2, color: "#f0ede8", lineHeight: 1 }}>
                {project.title}
              </h3>
              <span style={{ fontFamily: "Space Mono", fontSize: 10, color: "rgba(240,237,232,0.3)", letterSpacing: 1 }}>
                {project.year}
              </span>
            </div>
            <p style={{ fontFamily: "Space Mono", fontSize: 11, color: "rgba(240,237,232,0.5)", lineHeight: 1.8, marginBottom: 20 }}>
              {project.desc}
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {project.tags.map(t => (
                <span key={t} style={{
                  fontFamily: "Space Mono", fontSize: 9, letterSpacing: 2,
                  color: "rgba(240,237,232,0.4)", textTransform: "uppercase",
                  padding: "3px 8px",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 2,
                }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom accent line */}
          <motion.div
            animate={{ scaleX: hovered ? 1 : 0 }}
            style={{ height: 2, background: accent, originX: 0, transition: "transform 0.4s cubic-bezier(0.23,1,0.32,1)" }}
          />
        </motion.div>
      </TiltCard>
    </motion.div>
  );
};

// ── Hero ──────────────────────────────────────────────────────────────────────
const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} id="hero" style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingTop: 80 }}>
      {/* Animated grid */}
      <div style={{ position: "absolute", inset: 0, opacity: 0.03 }}>
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#f0ede8" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <motion.div style={{ y, opacity, position: "relative", zIndex: 2, textAlign: "center", padding: "0 40px" }}>
        {/* Eyebrow */}
        <FadeReveal>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 32 }}>
            <div style={{ width: 40, height: 1, background: "#c8ff00" }} />
            <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>
              Creative Developer & Designer
            </span>
            <div style={{ width: 40, height: 1, background: "#c8ff00" }} />
          </div>
        </FadeReveal>

        {/* Main heading */}
        <div style={{ overflow: "hidden", marginBottom: 8 }}>
          <motion.h1
            initial={{ y: "110%", filter: "blur(20px)" }}
            animate={{ y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.1, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
            style={{
              fontFamily: "Bebas Neue",
              fontSize: "clamp(80px,14vw,220px)",
              lineHeight: 0.9,
              letterSpacing: "-2px",
              color: "#f0ede8",
            }}
          >
            BUILDING
          </motion.h1>
        </div>

        <div style={{ overflow: "hidden", marginBottom: 8 }}>
          <motion.h1
            initial={{ y: "110%", filter: "blur(20px)" }}
            animate={{ y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.2, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
            style={{
              fontFamily: "Bebas Neue",
              fontSize: "clamp(80px,14vw,220px)",
              lineHeight: 0.9,
              letterSpacing: "-2px",
              color: "transparent",
              WebkitTextStroke: "1px rgba(240,237,232,0.3)",
            }}
          >
            DIGITAL
          </motion.h1>
        </div>

        <div style={{ overflow: "hidden", marginBottom: 40 }}>
          <motion.h1
            initial={{ y: "110%", filter: "blur(20px)" }}
            animate={{ y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.3, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
            style={{
              fontFamily: "Bebas Neue",
              fontSize: "clamp(80px,14vw,220px)",
              lineHeight: 0.9,
              letterSpacing: "-2px",
              color: "#c8ff00",
            }}
          >
            LEGENDS
          </motion.h1>
        </div>

        {/* Sub copy */}
        <FadeReveal delay={0.5}>
          <p style={{ fontFamily: "Space Mono", fontSize: "clamp(11px,1.5vw,14px)", color: "rgba(240,237,232,0.5)", maxWidth: 480, margin: "0 auto 48px", lineHeight: 2, letterSpacing: 0.5 }}>
            Crafting immersive digital experiences that push the boundaries of what's possible on the web. Motion-first, pixel-perfect, and obsessively detailed.
          </p>
        </FadeReveal>

        {/* CTA row */}
        <FadeReveal delay={0.65}>
          <div style={{ display: "flex", gap: 20, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
            <MagneticButton>
              <div
                data-cursor="LET'S GO"
                className="glow-pulse"
                style={{
                  padding: "16px 40px",
                  background: "#c8ff00",
                  color: "#050505",
                  fontFamily: "Space Mono",
                  fontSize: 11,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  fontWeight: 700,
                  borderRadius: 2,
                  cursor: "none",
                }}
              >
                View My Work
              </div>
            </MagneticButton>

            <MagneticButton>
              <div
                data-cursor="PLAY"
                style={{
                  padding: "16px 40px",
                  border: "1px solid rgba(240,237,232,0.2)",
                  color: "#f0ede8",
                  fontFamily: "Space Mono",
                  fontSize: 11,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  borderRadius: 2,
                  cursor: "none",
                }}
              >
                Showreel ▶
              </div>
            </MagneticButton>
          </div>
        </FadeReveal>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
      >
        <span style={{ fontFamily: "Space Mono", fontSize: 9, letterSpacing: 3, color: "rgba(240,237,232,0.3)", textTransform: "uppercase" }}>Scroll</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ width: 1, height: 40, background: "linear-gradient(180deg, rgba(200,255,0,0.8) 0%, transparent 100%)" }}
        />
      </motion.div>

      {/* Floating stats */}
      {[
        { label: "Projects", value: "120+", pos: { top: "20%", right: "5%" } },
        { label: "Awards", value: "18", pos: { bottom: "25%", right: "5%" } },
        { label: "Years", value: "8+", pos: { top: "20%", left: "2%" } },
      ].map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1 + i * 0.1, duration: 0.8 }}
          className="glass"
          style={{
            position: "absolute",
            ...s.pos,
            padding: "16px 20px",
            borderRadius: 4,
            textAlign: "center",
            display: "none",
          }}
        />
      ))}
    </section>
  );
};

// ── Projects ──────────────────────────────────────────────────────────────────
const projects = [
  { title: "NEXUS AI", category: "Web App", year: "2024", desc: "An AI-powered platform for real-time data visualization and predictive analytics.", tags: ["React", "Three.js", "ML"] },
  { title: "PHANTOM", category: "E-Commerce", year: "2024", desc: "Ultra-luxury fashion house digital experience with AR try-on capabilities.", tags: ["Next.js", "WebGL", "AR"] },
  { title: "ORBITAL", category: "3D / WebGL", year: "2023", desc: "Interactive space exploration platform with procedurally generated universes.", tags: ["GLSL", "WebGL", "GSAP"] },
  { title: "VELVET", category: "Brand Identity", year: "2023", desc: "Complete digital brand system for a leading hospitality conglomerate.", tags: ["Motion", "Design", "Web"] },
  { title: "AURORA", category: "Creative", year: "2024", desc: "Generative art platform where code meets algorithmic creativity in real time.", tags: ["p5.js", "Canvas", "API"] },
  { title: "ZENITH", category: "SaaS", year: "2024", desc: "Next-gen productivity suite with an obsessively clean interaction model.", tags: ["React", "Figma", "Motion"] },
];

const Projects = () => (
  <section id="work" style={{ padding: "120px 40px", position: "relative", zIndex: 2 }}>
    <div style={{ maxWidth: 1300, margin: "0 auto" }}>
      <div style={{ marginBottom: 80 }}>
        <FadeReveal>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
            <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>Selected Work</span>
          </div>
        </FadeReveal>
        <TextReveal>
          <h2 style={{ fontFamily: "Bebas Neue", fontSize: "clamp(48px,8vw,120px)", lineHeight: 0.95, letterSpacing: "-1px", color: "#f0ede8" }}>
            FEATURED<br />
            <span style={{ color: "transparent", WebkitTextStroke: "1px rgba(240,237,232,0.3)" }}>PROJECTS</span>
          </h2>
        </TextReveal>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 24 }}>
        {projects.map((p, i) => <ProjectCard key={p.title} project={p} index={i} />)}
      </div>
    </div>
  </section>
);

// ── Marquee Section ───────────────────────────────────────────────────────────
const MarqueeSection = () => (
  <section style={{ padding: "60px 0", overflow: "hidden", position: "relative", zIndex: 2, borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
    <Marquee items={["Motion Design", "Web Development", "Creative Direction", "3D / WebGL", "Brand Identity", "Interactive Art"]} />
    <div style={{ marginTop: 16 }}>
      <Marquee items={["Framer Motion", "Three.js", "GSAP", "React", "Next.js", "WebGL", "TypeScript", "Figma"]} reverse />
    </div>
  </section>
);

// ── About ─────────────────────────────────────────────────────────────────────
const About = () => {
  const stats = [
    { num: "120+", label: "Projects Delivered" },
    { num: "18", label: "Awards Won" },
    { num: "8+", label: "Years Experience" },
    { num: "40+", label: "Happy Clients" },
  ];

  return (
    <section id="about" style={{ padding: "120px 40px", position: "relative", zIndex: 2 }}>
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          {/* Left */}
          <div>
            <FadeReveal>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
                <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
                <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>About Me</span>
              </div>
            </FadeReveal>

            <TextReveal>
              <h2 style={{ fontFamily: "Bebas Neue", fontSize: "clamp(48px,6vw,90px)", lineHeight: 0.95, letterSpacing: "-1px", color: "#f0ede8", marginBottom: 32 }}>
                CRAFTING<br />DIGITAL<br />
                <span className="serif-font" style={{ fontStyle: "italic", color: "#c8ff00", fontSize: "0.85em" }}>Experiences</span>
              </h2>
            </TextReveal>

            <FadeReveal delay={0.2}>
              <p style={{ fontFamily: "Space Mono", fontSize: 12, color: "rgba(240,237,232,0.6)", lineHeight: 2, marginBottom: 24 }}>
                I'm a creative developer obsessed with the intersection of art and technology. I build websites that don't just look beautiful—they feel alive.
              </p>
              <p style={{ fontFamily: "Space Mono", fontSize: 12, color: "rgba(240,237,232,0.4)", lineHeight: 2, marginBottom: 40 }}>
                Every pixel is intentional. Every animation tells a story. Every interaction creates a memory. That's the standard I hold myself to.
              </p>
            </FadeReveal>

            <FadeReveal delay={0.3}>
              <MagneticButton>
                <div data-cursor="OPEN" style={{
                  display: "inline-flex", alignItems: "center", gap: 12,
                  padding: "14px 28px",
                  border: "1px solid rgba(240,237,232,0.15)",
                  borderRadius: 2, cursor: "none",
                  fontFamily: "Space Mono", fontSize: 10, letterSpacing: 2,
                  color: "#f0ede8", textTransform: "uppercase",
                }}>
                  Download CV
                  <span style={{ fontSize: 16 }}>↗</span>
                </div>
              </MagneticButton>
            </FadeReveal>
          </div>

          {/* Right - visual block */}
          <FadeReveal delay={0.2}>
            <TiltCard>
              <div className="glass" style={{
                borderRadius: 4, padding: 40, position: "relative", overflow: "hidden",
              }}>
                {/* Portrait placeholder */}
                <div style={{
                  height: 320, borderRadius: 2, marginBottom: 32,
                  background: "linear-gradient(135deg, rgba(200,255,0,0.08) 0%, rgba(5,5,5,0.9) 60%, rgba(255,107,53,0.08) 100%)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: "1px solid rgba(255,255,255,0.05)",
                  position: "relative", overflow: "hidden",
                }}>
                  {/* Abstract portrait */}
                  <svg width="120" height="120" viewBox="0 0 120 120" style={{ opacity: 0.4 }}>
                    <circle cx="60" cy="45" r="25" stroke="#c8ff00" strokeWidth="0.8" fill="none" />
                    <ellipse cx="60" cy="100" rx="40" ry="25" stroke="#c8ff00" strokeWidth="0.8" fill="none" />
                    <circle cx="60" cy="60" r="58" stroke="rgba(200,255,0,0.2)" strokeWidth="0.5" fill="none" />
                  </svg>
                  <div style={{ position: "absolute", bottom: 16, right: 16, fontFamily: "Space Mono", fontSize: 9, letterSpacing: 2, color: "rgba(200,255,0,0.5)" }}>
                    ALEX MORGAN
                  </div>
                </div>

                {/* Stats grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {stats.map((s, i) => (
                    <FadeReveal key={s.label} delay={0.1 * i}>
                      <div style={{ padding: "16px", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 2 }}>
                        <div style={{ fontFamily: "Bebas Neue", fontSize: 36, color: "#c8ff00", letterSpacing: 2, lineHeight: 1 }}>{s.num}</div>
                        <div style={{ fontFamily: "Space Mono", fontSize: 9, color: "rgba(240,237,232,0.4)", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{s.label}</div>
                      </div>
                    </FadeReveal>
                  ))}
                </div>

                {/* Decorative corner */}
                <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 16, right: 16, width: 50, height: 50, border: "1px solid rgba(200,255,0,0.2)", borderRadius: "50%" }} />
                </div>
              </div>
            </TiltCard>
          </FadeReveal>
        </div>
      </div>
    </section>
  );
};

// ── Services ──────────────────────────────────────────────────────────────────
const services = [
  { icon: "⬡", title: "Web Development", desc: "Full-stack applications built with modern frameworks, optimized for performance and scalability.", number: "01" },
  { icon: "◈", title: "Motion Design", desc: "Buttery smooth animations and micro-interactions that bring interfaces to life.", number: "02" },
  { icon: "◎", title: "3D / WebGL", desc: "Immersive three-dimensional experiences powered by Three.js and custom GLSL shaders.", number: "03" },
  { icon: "⬛", title: "Creative Direction", desc: "Strategic design thinking that transforms brand vision into cohesive visual systems.", number: "04" },
  { icon: "◇", title: "Brand Identity", desc: "End-to-end brand creation from logo design to comprehensive style guides.", number: "05" },
  { icon: "◉", title: "UI/UX Design", desc: "User-centered design that balances aesthetic beauty with functional clarity.", number: "06" },
];

const ServiceItem = ({ service, index }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <FadeReveal delay={index * 0.08}>
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        data-cursor="MORE"
        animate={{
          backgroundColor: hovered ? "rgba(200,255,0,0.03)" : "transparent",
          borderColor: hovered ? "rgba(200,255,0,0.15)" : "rgba(255,255,255,0.05)",
        }}
        style={{
          padding: "32px 36px",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: 4,
          cursor: "none",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 24 }}>
          <div style={{ fontFamily: "Space Mono", fontSize: 9, color: "#c8ff00", letterSpacing: 2, opacity: 0.6, minWidth: 24, marginTop: 4 }}>
            {service.number}
          </div>

          <motion.div
            animate={{ color: hovered ? "#c8ff00" : "rgba(240,237,232,0.3)" }}
            style={{ fontSize: 24, minWidth: 32, transition: "color 0.3s" }}
          >
            {service.icon}
          </motion.div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontFamily: "Bebas Neue", fontSize: 28, letterSpacing: 2, color: "#f0ede8" }}>
                {service.title}
              </h3>
              <motion.span
                animate={{ x: hovered ? 0 : -8, opacity: hovered ? 1 : 0 }}
                style={{ color: "#c8ff00", fontSize: 20 }}
              >
                →
              </motion.span>
            </div>
            <p style={{ fontFamily: "Space Mono", fontSize: 11, color: "rgba(240,237,232,0.4)", lineHeight: 2 }}>
              {service.desc}
            </p>
          </div>
        </div>

        {/* Hover line */}
        <motion.div
          animate={{ scaleX: hovered ? 1 : 0 }}
          style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 1, background: "#c8ff00", originX: 0 }}
          transition={{ duration: 0.4 }}
        />
      </motion.div>
    </FadeReveal>
  );
};

const Services = () => (
  <section id="services" style={{ padding: "120px 40px", position: "relative", zIndex: 2 }}>
    <div style={{ maxWidth: 1300, margin: "0 auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 80, alignItems: "start" }}>
        <div style={{ position: "sticky", top: 120 }}>
          <FadeReveal>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
              <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
              <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>Services</span>
            </div>
          </FadeReveal>
          <TextReveal>
            <h2 style={{ fontFamily: "Bebas Neue", fontSize: "clamp(48px,5vw,80px)", lineHeight: 0.95, letterSpacing: "-1px", color: "#f0ede8" }}>
              WHAT I<br />
              <span style={{ color: "transparent", WebkitTextStroke: "1px rgba(240,237,232,0.3)" }}>OFFER</span>
            </h2>
          </TextReveal>
          <FadeReveal delay={0.2}>
            <p style={{ fontFamily: "Space Mono", fontSize: 11, color: "rgba(240,237,232,0.4)", lineHeight: 2, marginTop: 24 }}>
              A full spectrum of creative digital services, delivered with obsessive attention to craft.
            </p>
          </FadeReveal>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {services.map((s, i) => <ServiceItem key={s.title} service={s} index={i} />)}
        </div>
      </div>
    </div>
  </section>
);

// ── Testimonials ──────────────────────────────────────────────────────────────
const testimonials = [
  { quote: "Working with Alex was a transformative experience. The attention to detail and motion design elevated our brand beyond what we imagined.", name: "Sarah Chen", role: "CEO, Nexus Labs", avatar: "SC" },
  { quote: "The most talented creative developer I've worked with. Delivered an Awwwards-winning site that tripled our conversion rate overnight.", name: "Marcus Reid", role: "Creative Director, Phantom Co.", avatar: "MR" },
  { quote: "Pure genius. Every interaction, every animation was meticulously considered. Our users are genuinely delighted every time they visit.", name: "Isabella Voss", role: "Founder, Aurora Studio", avatar: "IV" },
];

const Testimonials = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive(a => (a + 1) % testimonials.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section style={{ padding: "120px 40px", position: "relative", zIndex: 2, overflow: "hidden" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
        <FadeReveal>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 60 }}>
            <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
            <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>Testimonials</span>
            <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
          </div>
        </FadeReveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -30, filter: "blur(10px)" }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="serif-font" style={{ fontSize: "clamp(20px,3vw,32px)", color: "#f0ede8", lineHeight: 1.5, fontStyle: "italic", marginBottom: 40 }}>
              "{testimonials[active].quote}"
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: "50%",
                background: "linear-gradient(135deg, #c8ff00, #7c3aed)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "Bebas Neue", fontSize: 14, color: "#050505", letterSpacing: 1,
              }}>
                {testimonials[active].avatar}
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontFamily: "Space Mono", fontSize: 12, color: "#f0ede8", fontWeight: 700 }}>
                  {testimonials[active].name}
                </div>
                <div style={{ fontFamily: "Space Mono", fontSize: 10, color: "rgba(240,237,232,0.4)", letterSpacing: 1 }}>
                  {testimonials[active].role}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 40 }}>
          {testimonials.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => setActive(i)}
              animate={{ width: i === active ? 24 : 6, background: i === active ? "#c8ff00" : "rgba(240,237,232,0.2)" }}
              style={{ height: 6, borderRadius: 3, border: "none", cursor: "none" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

// ── Interactive / Experimental Section ────────────────────────────────────────
const InteractiveSection = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  };

  const words = ["DESIGN", "CODE", "MOTION", "3D", "BRAND", "WEB", "ART"];
  const [activeWord, setActiveWord] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActiveWord(a => (a + 1) % words.length), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      ref={ref}
      onMouseMove={handleMouseMove}
      style={{
        padding: "120px 40px",
        position: "relative",
        zIndex: 2,
        overflow: "hidden",
        minHeight: 600,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Dynamic gradient follow */}
      <div style={{
        position: "absolute",
        width: 500,
        height: 500,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(200,255,0,0.08) 0%, transparent 70%)",
        left: `${mousePos.x * 100}%`,
        top: `${mousePos.y * 100}%`,
        transform: "translate(-50%,-50%)",
        pointerEvents: "none",
        transition: "left 0.3s ease, top 0.3s ease",
        filter: "blur(30px)",
      }} />

      <div style={{ textAlign: "center", position: "relative", zIndex: 1 }}>
        <FadeReveal>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 40 }}>
            <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
            <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>Experimental</span>
            <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
          </div>
        </FadeReveal>

        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: "clamp(48px,10vw,140px)", color: "rgba(240,237,232,0.06)", letterSpacing: "-2px", userSelect: "none" }}>
            I CREATE
          </div>

          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWord}
                initial={{ y: 40, opacity: 0, filter: "blur(20px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -40, opacity: 0, filter: "blur(20px)" }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                style={{ fontFamily: "Bebas Neue", fontSize: "clamp(48px,10vw,140px)", color: "#c8ff00", letterSpacing: "-2px" }}
              >
                {words[activeWord]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Orbiting elements */}
        <div style={{ position: "relative", width: 300, height: 300, margin: "40px auto" }}>
          {[0, 1, 2, 3].map(i => (
            <motion.div
              key={i}
              animate={{ rotate: 360 }}
              transition={{ duration: 8 + i * 2, repeat: Infinity, ease: "linear" }}
              style={{
                position: "absolute",
                inset: i * 20,
                borderRadius: "50%",
                border: `1px solid rgba(200,255,0,${0.08 - i * 0.015})`,
              }}
            >
              <div style={{
                position: "absolute",
                top: -3, left: "50%",
                width: 6, height: 6,
                borderRadius: "50%",
                background: "#c8ff00",
                opacity: 0.6 - i * 0.1,
                marginLeft: -3,
              }} />
            </motion.div>
          ))}
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{ fontFamily: "Bebas Neue", fontSize: 48, color: "#c8ff00", letterSpacing: 4 }}>AM</div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ── Contact / Footer ──────────────────────────────────────────────────────────
const Contact = () => {
  const [emailHovered, setEmailHovered] = useState(false);
  const socials = ["Twitter", "LinkedIn", "GitHub", "Dribbble", "Instagram"];

  return (
    <section id="contact" style={{ padding: "120px 40px 80px", position: "relative", zIndex: 2, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        {/* Big CTA */}
        <div style={{ marginBottom: 120, textAlign: "center" }}>
          <FadeReveal>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 32 }}>
              <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
              <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>Let's Connect</span>
              <div style={{ width: 24, height: 1, background: "#c8ff00" }} />
            </div>
          </FadeReveal>

          <TextReveal>
            <h2 style={{ fontFamily: "Bebas Neue", fontSize: "clamp(60px,12vw,180px)", lineHeight: 0.9, letterSpacing: "-2px", color: "#f0ede8", marginBottom: 32 }}>
              LET'S BUILD<br />
              <span style={{ color: "#c8ff00" }}>SOMETHING</span><br />
              <span style={{ color: "transparent", WebkitTextStroke: "1px rgba(240,237,232,0.2)" }}>LEGENDARY</span>
            </h2>
          </TextReveal>

          <FadeReveal delay={0.3}>
            <MagneticButton strength={0.5}>
              <motion.div
                data-cursor="SEND"
                onMouseEnter={() => setEmailHovered(true)}
                onMouseLeave={() => setEmailHovered(false)}
                animate={{
                  background: emailHovered ? "#c8ff00" : "transparent",
                  color: emailHovered ? "#050505" : "#f0ede8",
                  borderColor: emailHovered ? "#c8ff00" : "rgba(240,237,232,0.2)",
                }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 16,
                  padding: "20px 48px",
                  border: "1px solid rgba(240,237,232,0.2)",
                  borderRadius: 2, cursor: "none",
                  fontFamily: "Space Mono", fontSize: 13, letterSpacing: 3,
                  textTransform: "uppercase", fontWeight: 700,
                }}
              >
                hello@alexmorgan.dev
                <span style={{ fontSize: 20 }}>↗</span>
              </motion.div>
            </MagneticButton>
          </FadeReveal>
        </div>

        {/* Footer row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 40, paddingTop: 40, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div>
            <div style={{ fontFamily: "Bebas Neue", fontSize: 32, letterSpacing: 4, color: "#c8ff00", marginBottom: 8 }}>FOLIO</div>
            <div style={{ fontFamily: "Space Mono", fontSize: 10, color: "rgba(240,237,232,0.3)", letterSpacing: 2 }}>
              © 2024 Alex Morgan. All rights reserved.
            </div>
          </div>

          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {socials.map(s => (
              <a
                key={s}
                href="#"
                data-cursor="↗"
                className="hover-underline"
                style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 2, color: "rgba(240,237,232,0.4)", textDecoration: "none", textTransform: "uppercase", transition: "color 0.3s" }}
                onMouseEnter={e => e.target.style.color = "#c8ff00"}
                onMouseLeave={e => e.target.style.color = "rgba(240,237,232,0.4)"}
              >
                {s}
              </a>
            ))}
          </div>

          <div style={{ fontFamily: "Space Mono", fontSize: 10, color: "rgba(240,237,232,0.2)", letterSpacing: 2 }}>
            Based in New York, NY
          </div>
        </div>
      </div>
    </section>
  );
};

// ── Horizontal Scroll Gallery ─────────────────────────────────────────────────
const HGallery = () => {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-55%"]);

  const items = [
    { label: "Architecture", color: "#c8ff00" },
    { label: "Motion", color: "#ff6b35" },
    { label: "3D Art", color: "#7c3aed" },
    { label: "Typography", color: "#06b6d4" },
    { label: "Photography", color: "#f59e0b" },
  ];

  return (
    <section ref={containerRef} style={{ height: "300vh", position: "relative", zIndex: 2 }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", display: "flex", alignItems: "center", overflow: "hidden" }}>
        <div style={{ padding: "0 40px", marginBottom: 40, position: "absolute", top: "15%", left: 0 }}>
          <FadeReveal>
            <span style={{ fontFamily: "Space Mono", fontSize: 10, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase" }}>
              ✦ Gallery — Drag to explore
            </span>
          </FadeReveal>
        </div>

        <motion.div
          ref={trackRef}
          style={{ x, display: "flex", gap: "2rem", paddingLeft: "10vw", paddingRight: "10vw" }}
        >
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              data-cursor="DRAG"
              whileHover={{ y: -8 }}
              transition={{ duration: 0.4 }}
              style={{ flexShrink: 0, width: "clamp(280px,30vw,420px)", cursor: "none" }}
            >
              <div style={{
                height: "clamp(360px,50vh,520px)",
                borderRadius: 4,
                background: `linear-gradient(135deg, ${item.color}15, rgba(5,5,5,0.9), ${item.color}08)`,
                border: "1px solid rgba(255,255,255,0.06)",
                display: "flex", flexDirection: "column",
                justifyContent: "space-between",
                padding: 32,
                position: "relative",
                overflow: "hidden",
              }}>
                {/* Background number */}
                <div style={{ position: "absolute", bottom: -20, right: -10, fontFamily: "Bebas Neue", fontSize: 140, color: item.color, opacity: 0.06, lineHeight: 1, userSelect: "none" }}>
                  {String(i + 1).padStart(2, "0")}
                </div>

                {/* Geometric shape */}
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flex: 1 }}>
                  <svg width="120" height="120" viewBox="0 0 120 120">
                    {i % 3 === 0 && <circle cx="60" cy="60" r="50" stroke={item.color} strokeWidth="0.8" fill="none" strokeDasharray="8 4" />}
                    {i % 3 === 1 && <polygon points="60,10 110,95 10,95" stroke={item.color} strokeWidth="0.8" fill="none" />}
                    {i % 3 === 2 && <rect x="20" y="20" width="80" height="80" stroke={item.color} strokeWidth="0.8" fill="none" transform="rotate(15 60 60)" />}
                    <circle cx="60" cy="60" r="4" fill={item.color} opacity="0.6" />
                  </svg>
                </div>

                <div>
                  <div style={{ fontFamily: "Bebas Neue", fontSize: 36, color: "#f0ede8", letterSpacing: 2, lineHeight: 1, marginBottom: 8 }}>
                    {item.label}
                  </div>
                  <div style={{ fontFamily: "Space Mono", fontSize: 9, color: item.color, letterSpacing: 2, textTransform: "uppercase" }}>
                    {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </div>
                </div>

                {/* Hover overlay */}
                <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${item.color}05, transparent)`, borderRadius: 4 }} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <FontLoader />
      <LoadingScreen onComplete={() => setLoaded(true)} />

      {loaded && (
        <>
          <CustomCursor />
          <ScrollProgress />
          <BackgroundBlobs />
          <MouseLight />
          <Nav />

          <main style={{ position: "relative", zIndex: 2 }}>
            <Hero />
            <MarqueeSection />
            <Projects />
            <About />
            <HGallery />
            <Services />
            <Testimonials />
            <InteractiveSection />
            <Contact />
          </main>
        </>
      )}
    </>
  );
}
