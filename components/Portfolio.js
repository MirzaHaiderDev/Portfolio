"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionValue, useInView, animate } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const WA_PATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";
const Ico = {
  wa: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={WA_PATH} /></svg>,
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7.5 8 6 8-6" /></svg>,
  dl: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></svg>,
  pin: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>,
};
// WhatsApp deep link (opens the app on phones, WhatsApp Web on desktop) and Gmail compose.
const wa = (d) => `https://wa.me/${d.whatsapp}?text=${encodeURIComponent("Hi Haider, I saw your portfolio and I’d like to talk.")}`;
const gm = (d) => `https://mail.google.com/mail/?view=cm&fs=1&to=${d.email}&su=${encodeURIComponent("Project inquiry")}`;

const Reveal = ({ children, d = 0, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.8, delay: d, ease }}
  >
    {children}
  </motion.div>
);

// Cursor-aware 3D tilt with a light glare that follows the pointer.
function Tilt({ children, className = "" }) {
  const el = useRef(null);
  const set = (rx, ry, gx, gy) => {
    const s = el.current.style;
    s.setProperty("--rx", rx + "deg"); s.setProperty("--ry", ry + "deg");
    s.setProperty("--gx", gx + "%"); s.setProperty("--gy", gy + "%");
  };
  const move = (e) => {
    const b = el.current.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
    set(((0.5 - py) * 10).toFixed(2), ((px - 0.5) * 12).toFixed(2), (px * 100).toFixed(0), (py * 100).toFixed(0));
  };
  return (
    <div ref={el} className={"tilt " + className} onMouseMove={move} onMouseLeave={() => set(0, 0, 50, 50)}>
      {children}
    </div>
  );
}

function Count({ to, suffix = "" }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const a = animate(0, to, { duration: 1.8, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => a.stop();
  }, [seen, to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function Nav({ d }) {
  const { scrollYProgress } = useScroll();
  const sx = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 40);
    f(); addEventListener("scroll", f);
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <>
      <motion.i className="progress" style={{ scaleX: sx }} />
      <motion.nav className={"nav" + (solid ? " solid" : "")} initial={{ y: -90 }} animate={{ y: 0 }} transition={{ duration: 0.9, ease }}>
        <a href="#home" className="logo">{d.initials}<b>.</b></a>
        <div className="links">
          {["about", "skills", "experience", "projects", "contact"].map((x) => <a key={x} href={"#" + x}>{x}</a>)}
        </div>
        <a className="btn sm" href="#contact">Hire me</a>
      </motion.nav>
    </>
  );
}

// App-style bottom dock, shown on phones/tablets only.
const DOCK = [
  ["home", "Home", <path key="a" d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />],
  ["skills", "Skills", <path key="a" d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />],
  ["experience", "Career", <g key="a"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></g>],
  ["projects", "Work", <g key="a"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></g>],
  ["contact", "Contact", <path key="a" d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />],
];
function Dock() {
  const [on, setOn] = useState("home");
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    DOCK.forEach(([id]) => { const n = document.getElementById(id); if (n) io.observe(n); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="dock" aria-label="Sections">
      {DOCK.map(([id, label, icon]) => (
        <a key={id} href={"#" + id} className={on === id ? "on" : ""}>
          {on === id && <motion.span layoutId="dockpill" className="dp" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}

function Hero({ d }) {
  const [i, setI] = useState(0);
  // Photo is its own layer: it drops in from the top on load, and as you scroll down it
  // travels up faster than the page, shrinks and fades. Back at the top it returns.
  const { scrollY } = useScroll();
  const sy = useSpring(useTransform(scrollY, [0, 600], [0, -380]), { stiffness: 110, damping: 26, mass: 0.6 });
  const so = useTransform(scrollY, [0, 80, 520], [1, 1, 0]);
  const ss = useTransform(scrollY, [0, 600], [1, 0.88]);
  // Pointer parallax via motion values (no React re-renders, no CSS-variable writes).
  const mx = useMotionValue(0), my = useMotionValue(0);
  useEffect(() => {
    const f = (e) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); };
    addEventListener("pointermove", f, { passive: true });
    return () => removeEventListener("pointermove", f);
  }, [mx, my]);
  const cfg = { stiffness: 60, damping: 16, mass: 0.8 };
  const smx = useSpring(mx, cfg), smy = useSpring(my, cfg);
  const bx = useTransform(smx, (v) => v * -26), by = useTransform(smy, (v) => v * -26);
  const ix = useTransform(smx, (v) => v * -12);
  const px = useTransform(smx, (v) => v * 22), py = useTransform(smy, (v) => v * 22);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % d.roles.length), 2500);
    return () => clearInterval(t);
  }, [d.roles.length]);
  let k = 0;
  return (
    <section id="home" className="hero">
      <div className="hero-text">
        <motion.div className="badge" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }}>
          <i /> {d.availability}
        </motion.div>
        <h1 className="name" aria-label={d.name}>
          {d.name.split(" ").map((w, wi) => (
            <span className="word" key={wi}>
              {[...w].map((ch) => (
                <motion.span key={k} initial={{ y: "115%", rotate: 10 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: 0.25 + k++ * 0.045, duration: 1, ease }}>
                  {ch}
                </motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.p className="roleline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }}>
          <span className="rt">{d.title}.</span>
          <span className="rb">
            I build&nbsp;
            <span className="swap">
              <AnimatePresence mode="wait">
                <motion.em key={i} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.45, ease }}>
                  {d.roles[i]}
                </motion.em>
              </AnimatePresence>
            </span>
          </span>
        </motion.p>
        <motion.p className="lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.9 }}>{d.tagline}</motion.p>
        <motion.div className="cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.9 }}>
          <a className="btn" href="#projects">See my work</a>
          <a className="btn ghost" href={d.cv} download>Download CV</a>
        </motion.div>
        <motion.div className="hc" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 0.9, ease }}>
          <a className="cc wa" href={wa(d)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
            <span className="ci">{Ico.wa}</span>
            <span className="ct"><small>WhatsApp</small><b>{d.phone}</b></span>
          </a>
          <a className="cc gm" href={gm(d)} target="_blank" rel="noreferrer" aria-label="Email on Gmail">
            <span className="ci">{Ico.mail}</span>
            <span className="ct"><small>Gmail</small><b>{d.email}</b></span>
          </a>
          <div className="cc loc">
            <span className="ci">{Ico.pin}</span>
            <span className="ct"><small>Based in</small><b>{d.location}</b></span>
          </div>
        </motion.div>
      </div>

      <motion.div className="hero-photo" style={{ y: sy, opacity: so, scale: ss }}>
        <motion.div className="hp-in" initial={{ opacity: 0, y: -170, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.4, duration: 1.5, ease }}>
          <div className="hp-glow" />
          <motion.div className="hp-move" style={{ x: bx, y: by }}>
            <div className="hp-orbit" /><div className="hp-ring" /><div className="hp-disc" />
            <motion.img src={d.photo} alt={d.name} width="900" height="1147" fetchPriority="high" style={{ x: ix }} />
          </motion.div>
          {d.chips.map((c, n) => (
            <motion.span key={c} className={"fpos fp" + (n + 1)} style={{ x: px, y: py }} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.4 + n * 0.12, type: "spring", stiffness: 260, damping: 18 }}>
              <span className="fchip" style={{ "--ho": -n * 35, animationDelay: -n * 1.1 + "s" }}><i />{c}</span>
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

function Marquee({ skills }) {
  const items = skills.flatMap((s) => s.items).filter((_, i) => i % 2 === 0);
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">{row.map((t, i) => <span key={i}>{t}</span>)}</div>
    </div>
  );
}

const Head = ({ children, sub }) => (
  <Reveal className="head"><h2>{children}</h2>{sub && <p>{sub}</p>}</Reveal>
);

function About({ d }) {
  return (
    <section id="about">
      <Head>Mobile apps, built properly</Head>
      <div className="two">
        <div className="prose">{d.about.map((p, i) => <Reveal key={i} d={i * 0.1}><p>{p}</p></Reveal>)}</div>
        <div className="stats">
          {d.stats.map((s, i) => (
            <Reveal key={i} d={i * 0.08}>
              <Tilt className="glass stat">
                <b><Count to={s.value} suffix={s.suffix} /></b>
                <span>{s.label}</span>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Skills({ d }) {
  const hi = new Set(d.skillHighlights);
  return (
    <section id="skills">
      <Head sub="Grouped for quick scanning. Highlighted skills are my core stack.">Skills and tools</Head>
      <Reveal className="glass skills">
        {d.skills.map((s) => (
          <div className="srow" key={s.group}>
            <h3>{s.group}</h3>
            <div className="chips">{s.items.map((t) => <span key={t} className={hi.has(t) ? "hi" : ""}>{t}</span>)}</div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

function Experience({ d }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const h = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <section id="experience">
      <Head sub="Where I’ve worked and what I did there.">Experience</Head>
      <div className="timeline" ref={ref}>
        <div className="rail"><motion.div className="fill" style={{ scaleY: h }} /></div>
        {d.experience.map((e, i) => (
          <Reveal key={i} className="item">
            <span className="node" />
            <Tilt className="glass job">
              <div className="top"><h3>{e.role}</h3><time>{e.period}</time></div>
              <p className="co">{e.company} · {e.place}</p>
              <ul>{e.points.map((p, j) => <li key={j}>{p}</li>)}</ul>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function PCard({ p }) {
  const [open, setOpen] = useState(false);
  return (
    <Tilt className="glass pcard">
      <span className="plat">{p.platform}</span>
      <h3>{p.name}</h3>
      <p className={open ? "" : "clamp"}>{p.desc}</p>
      <button className="more" onClick={() => setOpen(!open)}>{open ? "Show less" : "Read more"}</button>
      <div className="chips">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
      {p.link && <a className="plink" href={p.link} target="_blank" rel="noreferrer">View on Google Play ↗</a>}
    </Tilt>
  );
}

function Projects({ list }) {
  const [f, setF] = useState("all");
  const cats = [["all", "All"], ["flutter", "Flutter"], ["android", "Android native"], ["web", "Web & desktop"]];
  const shown = list.filter((p) => f === "all" || p.cat === f);
  return (
    <section id="projects">
      <Head sub="A mix of shipped products, client work and experiments.">Projects</Head>
      <Reveal className="filters">
        {cats.map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={f === k ? "on" : ""}>
            {f === k && <motion.span layoutId="pill" className="pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span>{l}</span>
          </button>
        ))}
      </Reveal>
      <motion.div layout className="pgrid">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.div layout key={p.name} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.5, ease }}>
              <PCard p={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function Education({ e }) {
  return (
    <section id="education">
      <Head>Education</Head>
      <Reveal>
        <Tilt className="glass job">
          <div className="top"><h3>{e.degree}</h3><time>{e.period}</time></div>
          <p className="co">{e.school}</p>
          <ul>{e.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </Tilt>
      </Reveal>
    </section>
  );
}

function Contact({ d }) {
  return (
    <section id="contact" className="contact">
      <Reveal>
        <h2 className="big">Have an app in mind? Let’s build it.</h2>
        <a className="mail" href={gm(d)} target="_blank" rel="noreferrer">{d.email}</a>
        <div className="cta center">
          <a className="btn green" href={wa(d)} target="_blank" rel="noreferrer">{Ico.wa}Chat on WhatsApp</a>
          <a className="btn ghost" href={gm(d)} target="_blank" rel="noreferrer">{Ico.mail}Email on Gmail</a>
          <a className="btn ghost" href={d.cv} download>{Ico.dl}Download CV</a>
        </div>
        <p className="muted">{d.location}</p>
      </Reveal>
    </section>
  );
}

export default function Portfolio({ data: d }) {
  return (
    <main>
      <Nav d={d} />
      <Hero d={d} />
      <Marquee skills={d.skills} />
      <About d={d} />
      <Skills d={d} />
      <Experience d={d} />
      <Projects list={d.projects} />
      <Education e={d.education} />
      <Contact d={d} />
      <Dock />
      <footer>© {new Date().getFullYear()} {d.name}</footer>
    </main>
  );
}
