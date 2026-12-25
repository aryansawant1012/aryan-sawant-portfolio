import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  Phone,
  Play,
  Printer,
  Send,
} from 'lucide-react';
import { PORTFOLIO, type Project } from './data/portfolio';
import { AnimatedAvatar } from './components/AnimatedAvatar';
import { FluidCanvas } from './components/FluidCanvas';
import { TechBalls } from './components/TechBalls';
import { ProjectDrawer } from './components/ProjectDrawer';
import { DemoModal } from './components/DemoModal';
import { ResumeModal } from './components/ResumeModal';
import { Reveal } from './components/Reveal';

const WHAT_I_DO = [
  {
    index: '01',
    title: 'DEVELOP',
    subtitle: 'Full-Stack Web & 3D Interactive Systems',
    description:
      'I build responsive, secure MEAN & MERN applications, real-time Socket.io platforms, FastAPI backends, and immersive Three.js experiences — from database schema and ER/DFD diagrams to polished UI.',
    tools: ['React.js', 'Angular', 'Node.js', 'Express.js', 'MongoDB', 'MySQL', 'Three.js', 'TypeScript', 'REST APIs', 'Socket.io'],
  },
  {
    index: '02',
    title: 'AI & SYSTEMS',
    subtitle: 'Voice Assistants & Applied Software',
    description:
      'I build local GPU-accelerated voice AI pipelines (Vosk & Chatterbox TTS), FastAPI matching backends, automated secret redaction, and clean JWT/bcrypt authentication architectures.',
    tools: ['Python', 'FastAPI', 'Vosk', 'Chatterbox TTS', 'Ollama', 'JWT / bcrypt', 'Java', 'C++', 'Git'],
  },
];

const TIMELINE = [
  {
    period: '2026',
    role: 'Junior Engineer Intern',
    org: 'VIANKS TECHNOLOGY',
    meta: '01 May 2026 – 01 June 2026',
    desc: 'Practical industry exposure to technical engineering workflows, debugging, and software-related development tasks.',
  },
  {
    period: '2024',
    role: 'Lab Technician / System Support Intern',
    org: 'Parul University – System Support Cell',
    meta: '16 July 2024 – 11 November 2024',
    desc: 'Four-month internship handling laboratory diagnostics, technical assistance, and day-to-day academic IT infrastructure support.',
  },
  {
    period: 'NOW',
    role: 'BTech, Computer Science & Engineering',
    org: 'Parul University, Gujarat, India',
    meta: '2023 – Present · Semester 7',
    desc: 'Core coursework in OS, Computer Networks, Automata Theory, Machine Learning, Compiler Design, DBMS, Mobile App Dev & Web Dev.',
  },
  {
    period: '2023',
    role: 'Higher & Secondary Education',
    org: 'Navariman High School (CBSE) · Sacred Heart Convent',
    meta: 'HSC 60% (2023) · SSC 68% (2022)',
    desc: 'Completed foundational schooling in Maharashtra before moving into computer science, full-stack engineering, and applied AI systems.',
  },
];

export function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [demoProject, setDemoProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [activeNav, setActiveNav] = useState<'about' | 'work' | 'contact' | ''>('');

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollProgress(Math.min(100, Math.max(0, (top / docH) * 100)));
      setShowTop(top > window.innerHeight * 0.65);

      const contactEl = document.getElementById('contact');
      const workEl = document.getElementById('work');
      const aboutEl = document.getElementById('about');
      const mid = top + window.innerHeight * 0.35;
      if (contactEl && mid >= contactEl.offsetTop) {
        setActiveNav('contact');
      } else if (workEl && mid >= workEl.offsetTop) {
        setActiveNav('work');
      } else if (aboutEl && mid >= aboutEl.offsetTop) {
        setActiveNav('about');
      } else {
        setActiveNav('');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const buildMailto = () => {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );
    return `mailto:${PORTFOLIO.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    window.location.href = buildMailto();
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0c0c10] text-[#f8fafc]">
      {/* Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-300 to-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.8)] transition-[width] duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Live Interactive Fluid Mechanics Aurora Backdrop */}
      <FluidCanvas />

      {/* Scroll-linked Animated 3D Avatar */}
      <AnimatedAvatar />

      {/* Subtle ambient lavender & teal depth vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(circle_at_50%_40%,rgba(245,158,11,0.09),transparent_48%),radial-gradient(circle_at_15%_85%,rgba(94,234,212,0.06),transparent_45%)]"
      />

      {/* Minimal Top Navigation Bar (MoncyDev signature) */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-4 sm:px-10 lg:px-14 py-4 sm:py-6 bg-gradient-to-b from-[#0c0c10]/95 via-[#0c0c10]/65 to-transparent">
        <a
          href="#home"
          className="shrink-0 font-display text-base sm:text-lg font-bold tracking-[0.14em] text-white hover:text-[#f59e0b] transition"
        >
          AS<span className="text-[#f59e0b]">.</span>
        </a>

        <button
          type="button"
          onClick={copyEmail}
          className="hidden md:inline-flex items-center gap-2 font-mono text-xs tracking-[0.06em] text-zinc-200 hover:text-[#f59e0b] transition"
          title="Click to copy email"
        >
          {PORTFOLIO.email}
          {copiedEmail ? (
            <Check className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Copy className="h-3 w-3 opacity-60" />
          )}
        </button>

        <nav className="flex items-center gap-3 sm:gap-7 font-mono text-[10px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.18em]">
          <a
            href="#about"
            className={`transition ${
              activeNav === 'about' ? 'text-[#f59e0b] font-semibold' : 'text-zinc-200 hover:text-[#f59e0b]'
            }`}
          >
            About
          </a>
          <a
            href="#work"
            className={`transition ${
              activeNav === 'work' ? 'text-[#f59e0b] font-semibold' : 'text-zinc-200 hover:text-[#f59e0b]'
            }`}
          >
            Work
          </a>
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="text-zinc-200 hover:text-[#f59e0b] transition uppercase"
          >
            Resume
          </button>
          <a
            href="#contact"
            className={`transition ${
              activeNav === 'contact' ? 'text-[#f59e0b] font-semibold' : 'text-zinc-200 hover:text-[#f59e0b]'
            }`}
          >
            Contact
          </a>
        </nav>
      </header>

      {/* Fixed Minimal Left Social Rail */}
      <div className="fixed left-5 lg:left-7 bottom-8 z-30 hidden md:flex flex-col items-center gap-5">
        <a
          href={`mailto:${PORTFOLIO.email}`}
          aria-label="Email Aryan"
          className="text-zinc-300 hover:text-[#f59e0b] transition"
        >
          <Mail className="h-4 w-4" />
        </a>
        <a
          href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`}
          aria-label="Call Aryan"
          className="text-zinc-300 hover:text-[#f59e0b] transition"
        >
          <Phone className="h-4 w-4" />
        </a>
        <span className="h-14 w-px bg-white/20" />
      </div>

      {/* Fixed Minimal Right Vertical Resume Badge */}
      <button
        type="button"
        onClick={() => setResumeOpen(true)}
        className="fixed right-5 lg:right-7 bottom-8 z-30 hidden md:flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-200 hover:text-[#f59e0b] transition [writing-mode:vertical-rl]"
      >
        <FileText className="h-3.5 w-3.5 rotate-90" />
        Resume
      </button>
      <main className="relative z-10">
        {/* 1. HERO — Iconic Split Typography Framing the Centered 3D Bot */}
        <section
          id="home"
          className="relative flex min-h-screen w-full flex-col justify-between px-5 sm:px-12 lg:px-20 pt-20 sm:pt-28 pb-10 sm:pb-12"
        >
          {/* Mobile-only centered avatar (prevents overlapping text on phones) */}
          <div className="md:hidden flex justify-center -mb-2">
            <img
              src="/avatar.jpg?v=aryan3d"
              alt="Aryan Sawant 3D animated avatar"
              className="h-60 w-auto object-contain mix-blend-lighten"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 68% 72% at 50% 45%, #000 54%, rgba(0,0,0,0.82) 70%, transparent 94%)',
                maskImage:
                  'radial-gradient(ellipse 68% 72% at 50% 45%, #000 54%, rgba(0,0,0,0.82) 70%, transparent 94%)',
              }}
            />
          </div>

          <div className="my-auto grid grid-cols-1 md:grid-cols-12 items-center gap-6 md:gap-4">
            {/* Left Side */}
            <div className="md:col-span-5 text-center md:text-left">
              <p className="font-mono text-[11px] sm:text-sm tracking-[0.2em] uppercase text-[#f59e0b] mb-2 sm:mb-3">
                Hello! I&apos;m
              </p>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.8rem] font-bold leading-[0.96] tracking-[-0.03em] text-white uppercase">
                Aryan
                <br />
                Sawant
              </h1>
              <p className="mt-4 sm:mt-5 mx-auto md:mx-0 max-w-xs text-sm text-zinc-300 leading-relaxed">
                BTech CSE (Sem 7) · Parul University, Gujarat. Building full-stack apps,
                3D web experiences &amp; desktop AI assistants.
              </p>
            </div>

            {/* Center Spacer for Floating 3D Bot */}
            <div className="hidden md:block md:col-span-2" aria-hidden="true" />

            {/* Right Side */}
            <div className="md:col-span-5 text-center md:text-right">
              <p className="font-mono text-[11px] sm:text-sm tracking-[0.2em] uppercase text-zinc-300 mb-2 sm:mb-3">
                A Creative
              </p>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-[4rem] font-bold leading-[0.98] tracking-[-0.03em] uppercase">
                <span className="text-[#f59e0b]">Developer</span>
                <br />
                <span className="text-white">&amp; Researcher</span>
              </h2>
              <div className="mt-5 sm:mt-6 flex flex-wrap justify-center md:justify-end gap-3">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 rounded-full bg-[#f59e0b] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0c0c10] transition hover:bg-white"
                >
                  View Projects
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                >
                  Hire Me
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-300">
              <span><strong className="text-[#f59e0b]">3</strong> Live Apps</span>
              <span className="opacity-35">·</span>
              <span><strong className="text-amber-300">6</strong> 3D Worlds</span>
              <span className="opacity-35">·</span>
              <span><strong className="text-white">2</strong> Internships</span>
              <span className="opacity-35">·</span>
              <span>BTech Sem 7</span>
            </div>
            <a
              href="#about"
              className="animate-gentle-float inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-200 hover:text-[#f59e0b] transition"
            >
              Scroll Down
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* 2. ABOUT ME */}
        <section
          id="about"
          className="relative mx-auto flex min-h-[48vh] w-full max-w-6xl items-center px-6 sm:px-10 lg:px-14 py-14"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 w-full">
            <div className="hidden md:block md:col-span-5" aria-hidden="true" />
            <Reveal className="md:col-span-7" delay={60}>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#f59e0b] mb-5">
                About Me
              </p>
              <p className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-medium leading-[1.35] text-neutral-100">
                I&apos;m a Computer Science engineering student crafting{' '}
                <span className="text-[#f59e0b]">full-stack platforms</span>,{' '}
                <span className="text-amber-300">interactive 3D web apps</span>, and
                practical <span className="text-[#f59e0b]">AI desktop systems</span>.
              </p>
              <p className="mt-6 text-base leading-relaxed text-zinc-300 max-w-xl">
                Experienced across MEAN &amp; MERN stacks, Python FastAPI services, and
                hands-on engineering internships at VIANKS Technology and Parul University.
                Focused on full-stack development, applied AI, and pursuing higher studies
                and research in Japan.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 3. WHAT I DO — Dashed Editorial Boxes */}
        <section className="relative mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14 py-14">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#f59e0b] mb-2">
                What I Do
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Engineering &amp; Research
              </h2>
            </div>
            <p className="font-mono text-xs text-zinc-300 uppercase tracking-[0.14em]">
              MEAN · MERN · 3D Web · AI
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {WHAT_I_DO.map((box, idx) => (
              <Reveal key={box.index} delay={idx * 90}>
                <div className="what-box rounded-2xl p-6 sm:p-7 h-full">
                <span className="what-corner top-0 left-0 border-t-2 border-l-2 rounded-tl-md" />
                <span className="what-corner top-0 right-0 border-t-2 border-r-2 rounded-tr-md" />
                <span className="what-corner bottom-0 left-0 border-b-2 border-l-2 rounded-bl-md" />
                <span className="what-corner bottom-0 right-0 border-b-2 border-r-2 rounded-br-md" />

                <div className="flex items-center justify-between mb-5">
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    {box.title}
                  </span>
                  <span className="font-mono text-xs text-[#f59e0b]">{box.index}</span>
                </div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-amber-300 mb-4">
                  {box.subtitle}
                </p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-200 mb-6">
                  {box.description}
                </p>

                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 mb-3">
                  Skillset &amp; Tools
                </p>
                <div className="flex flex-wrap gap-2">
                  {box.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-100"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 4. MY CAREER & EDUCATION TIMELINE */}
        <section className="relative mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14 py-14">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              My career <span className="text-[#f59e0b]">&amp;</span> education
            </h2>
          </div>

          <div className="career-timeline relative mx-auto max-w-4xl space-y-7 py-2">
            {TIMELINE.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={`${item.period}-${item.role}`}
                  className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-start pl-12 md:pl-0"
                >
                  {/* Glowing timeline dot */}
                  <span
                    aria-hidden="true"
                    className="absolute left-[11px] md:left-1/2 top-2 md:-translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[#f59e0b] shadow-[0_0_16px_rgba(245,158,11,0.95)] ring-4 ring-[#0c0c10]"
                  />

                  <Reveal
                    delay={idx * 90}
                    className={`${
                      isLeft ? 'md:pr-12 md:text-right' : 'md:col-start-2 md:pl-12 md:text-left'
                    }`}
                  >
                    <div className="font-display text-3xl sm:text-4xl font-bold text-[#f59e0b]">
                      {item.period}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {item.role}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-amber-300">{item.org}</p>
                    <p className="mt-1 font-mono text-[11px] text-zinc-400">
                      {item.meta}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                      {item.desc}
                    </p>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. MY WORK — Efficient 2x2 Bento Grid with Live Interactive Demos */}
        <section
          id="work"
          className="relative mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14 py-14"
        >
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#f59e0b] mb-2">
                Selected Work
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                My <span className="text-[#f59e0b]">Work</span>
              </h2>
            </div>
            <p className="max-w-xs text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Launch any <span className="text-white font-medium">Live Demo</span> directly inside the portfolio or open its case study.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PORTFOLIO.projects.map((project, idx) => {
              const previewImg = project.screenshots?.[0]?.src;
              const isCore = previewImg?.includes('core');
              const isVaultLive = project.id === 'second-brain-vault' && Boolean(project.demoUrl);
              return (
                <Reveal key={project.id} delay={idx * 70}>
                  <article
                    onClick={() => setSelectedProject(project)}
                    className="group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/70 bg-[#14141a]/85 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#f59e0b]/70 hover:bg-[#1b1a22]/95"
                  >
                    {/* Compact Top Visual Strip */}
                    {previewImg ? (
                      <div className="relative h-44 w-full overflow-hidden border-b border-zinc-800/60 bg-[#101015]">
                        <img
                          src={previewImg}
                          alt={`${project.title} preview`}
                          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                            isCore ? 'object-contain bg-[#04101e] p-3' : 'object-cover'
                          }`}
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-[#0c0c10]/80 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#f59e0b] backdrop-blur-md">
                          {project.index}
                        </span>
                      </div>
                    ) : isVaultLive ? (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setDemoProject(project);
                        }}
                        className="relative h-44 w-full overflow-hidden border-b border-zinc-800/60 bg-[#0e0e13]"
                      >
                        <iframe
                          src={project.demoUrl}
                          title="Second Brain 3D Floating Island live preview"
                          sandbox="allow-scripts allow-same-origin"
                          className="h-full w-full border-0 pointer-events-none scale-[1.02]"
                        />
                        <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#0c0c10]/85 via-transparent to-transparent p-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-300 backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                            Live 3D Island
                          </span>
                          <span className="rounded-full bg-[#f59e0b] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0c0c10]">
                            Expand
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-20 items-center justify-between border-b border-zinc-800/60 bg-gradient-to-r from-[#1e1a14] via-[#14141a] to-[#18161d] px-5">
                        <span className="font-display text-3xl font-bold text-[#f59e0b]">
                          {project.index}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-300">
                          {project.category}
                        </span>
                      </div>
                    )}

                    {/* Tight Card Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-amber-300">
                          {project.category}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-white group-hover:text-[#f59e0b] transition-colors">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-300 line-clamp-2">
                        {project.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-zinc-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto pt-5 flex flex-wrap items-center gap-2.5">
                        {project.demoUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDemoProject(project);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#f59e0b] px-4 py-2 text-xs font-semibold text-[#0c0c10] transition hover:bg-white"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            {project.demoLabel ?? 'Live Demo'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProject(project);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-100 transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                        >
                          Details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* 6. MY TECHSTACK — Interactive Physics Skill Balls + Filter & Grid */}
        <section className="relative mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14 py-12">
          <Reveal>
            <div className="text-center mb-6">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#f59e0b] mb-2">
                Technologies &amp; Core CS
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[0.04em] text-white">
                My <span className="text-[#f59e0b]">Techstack</span>
              </h2>
            </div>
            <TechBalls />
          </Reveal>
        </section>

        {/* 7. RESUME SECTION */}
        <section
          id="resume"
          className="relative mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14 py-10"
        >
          <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-[#f59e0b]/30 bg-gradient-to-br from-[#18161d]/90 via-[#14141a]/90 to-[#1e1a14]/90 p-6 sm:p-8 backdrop-blur-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-amber-300 mb-3">
                  Curriculum Vitae · 2026
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Access My <span className="text-[#f59e0b]">Resume</span>
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-zinc-200">
                  Full overview of my BTech CSE academics at Parul University, internships
                  at VIANKS Technology &amp; System Support Cell, SkillSwap, Second Brain
                  Vault, and Project Starlight v5.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f59e0b] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0c0c10] transition hover:bg-white shadow-lg shadow-[#f59e0b]/20"
                >
                  <FileText className="h-4 w-4" />
                  View Resume
                </button>
                <a
                  href="/resume.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition hover:border-amber-400 hover:text-amber-300"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </a>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* 7. CONTACT FOOTER */}
        <footer
          id="contact"
          className="relative mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14 pt-14 pb-12 border-t border-white/10"
        >
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white mb-9">
            Contact<span className="text-[#f59e0b]">.</span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Contact info columns */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 mb-2">
                  Email
                </p>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 text-lg sm:text-xl font-medium text-white hover:text-[#f59e0b] transition"
                >
                  {PORTFOLIO.email}
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-amber-300" />
                  ) : (
                    <Copy className="h-4 w-4 text-zinc-400" />
                  )}
                </button>
              </div>

              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 mb-2">
                  Phone
                </p>
                <a
                  href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`}
                  className="text-lg sm:text-xl font-medium text-white hover:text-[#f59e0b] transition"
                >
                  {PORTFOLIO.phone}
                </a>
              </div>

              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 mb-2">
                  Education &amp; Location
                </p>
                <p className="text-base text-zinc-200">
                  Parul University · BTech CSE (Semester 7)
                </p>
                <p className="text-sm text-zinc-400 mt-1">
                  {PORTFOLIO.location} · Aspiring researcher in Japan
                </p>
              </div>
            </div>

            {/* Clean quick message card */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-white/12 bg-[#14141a]/80 p-6 sm:p-8 backdrop-blur-xl">
                {sent ? (
                  <div className="py-10 text-center">
                    <CheckCircle2 className="h-10 w-10 text-amber-300 mx-auto mb-4" />
                    <h3 className="font-display text-2xl font-bold text-white">
                      Opening your email app
                    </h3>
                    <p className="mt-2 text-sm text-zinc-300">
                      Thanks, {name}. Your message is pre-filled for{' '}
                      <span className="text-amber-300">{PORTFOLIO.email}</span> — just hit Send!
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <a
                        href={buildMailto()}
                        className="rounded-full bg-[#f59e0b] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0c0c10] hover:bg-white transition"
                      >
                        Open Email App
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSent(false);
                          setName('');
                          setEmail('');
                          setMessage('');
                        }}
                        className="rounded-full border border-white/20 px-5 py-2 text-xs font-mono uppercase tracking-[0.14em] text-white hover:border-[#f59e0b]"
                      >
                        New message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-zinc-400 outline-none focus:border-[#f59e0b]"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-zinc-400 outline-none focus:border-[#f59e0b]"
                      />
                    </div>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Say hello, share an internship role, or discuss a project / research idea..."
                      className="w-full resize-none rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-zinc-400 outline-none focus:border-[#f59e0b]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#f59e0b] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0c0c10] transition hover:bg-white"
                    >
                      Send Message
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          <div className="mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
            <span>Designed &amp; Built by Aryan Sawant</span>
            <span>© 2026</span>
          </div>
        </footer>
      </main>

      {/* Case Study Slide-Over Drawer */}
      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onLaunchDemo={(project) => {
          setSelectedProject(null);
          setDemoProject(project);
        }}
      />

      {/* Fullscreen Interactive Live Demo Modal */}
      <DemoModal project={demoProject} onClose={() => setDemoProject(null)} />

      {/* Interactive Resume Viewer Modal */}
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* Smooth Back-to-Top Floating Button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-[#14141a]/90 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-100 backdrop-blur-md shadow-lg transition-all duration-300 hover:border-[#f59e0b] hover:text-[#f59e0b] ${
          showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-3.5 w-3.5" />
        Top
      </button>
    </div>
  );
}

export default App;
