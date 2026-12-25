import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  Moon,
  Phone,
  Play,
  Printer,
  Sun,
} from 'lucide-react';
import { PORTFOLIO, type Project } from './data/portfolio';
import { ProjectDrawer } from './components/ProjectDrawer';
import { DemoModal } from './components/DemoModal';
import { ResumeModal } from './components/ResumeModal';

const SKILLS = [
  { group: 'Languages', items: ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript'] },
  { group: 'Web Development', items: ['HTML / CSS', 'React.js', 'Angular', 'Node.js', 'Express.js', 'Tailwind CSS'] },
  { group: 'Databases & APIs', items: ['MongoDB', 'MySQL', 'SQLite', 'REST APIs', 'FastAPI', 'Socket.io'] },
  { group: 'Tools & CS Basics', items: ['Git / GitHub', 'JWT / bcrypt', 'Three.js', 'DSA', 'OOP', 'DBMS', 'OS', 'Networks'] },
];

const EXPERIENCE = [
  {
    year: '2026',
    badge: 'Internship',
    title: 'Junior Engineer Intern',
    place: 'VIANKS TECHNOLOGY',
    period: 'May – Jun 2026',
    text: 'Worked on practical engineering and software development tasks.',
  },
  {
    year: '2024',
    badge: 'Internship',
    title: 'Lab Technician / System Support Intern',
    place: 'Parul University — System Support Cell',
    period: 'Jul – Nov 2024',
    text: 'Four months handling lab systems, troubleshooting, and day-to-day campus IT support.',
  },
  {
    year: '2023–Now',
    badge: 'Current',
    title: 'BTech in Computer Science & Engineering',
    place: 'Parul University, Gujarat',
    period: 'Semester 7',
    text: 'Coursework in OS, Computer Networks, DBMS, Machine Learning, Automata, Compiler Design & Web Dev.',
  },
  {
    year: '2022–23',
    badge: '',
    title: 'HSC (CBSE, 60%) & SSC (Maharashtra, 68%)',
    place: 'Navariman High School · Sacred Heart Convent',
    period: 'Ratnagiri, MH',
    text: 'Completed schooling in Maharashtra before starting BTech CSE.',
  },
];

function useTilt(strength = 7) {
  const ref = useRef<HTMLDivElement | null>(null);
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * strength).toFixed(2)}deg) rotateY(${(x * strength).toFixed(2)}deg) translateY(-5px)`;
  };
  const onLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };
  return { ref, onMove, onLeave };
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

function BoneImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative h-full w-full overflow-hidden">
      {!loaded && <div className="bone absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}

function Cube3D() {
  return (
    <div className="scene-3d" aria-hidden="true">
      <div className="cube-3d">
        <span className="cube-face front" />
        <span className="cube-face back" />
        <span className="cube-face right" />
        <span className="cube-face left" />
        <span className="cube-face top" />
        <span className="cube-face bottom" />
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  onSelect,
  onDemo,
}: {
  project: Project;
  onSelect: () => void;
  onDemo: () => void;
}) {
  const tilt = useTilt(8);
  const previewImg = project.screenshots?.[0]?.src;
  return (
    <div ref={tilt.ref} onMouseMove={tilt.onMove} onMouseLeave={tilt.onLeave} className="tilt-card h-full rounded-xl">
      <article
        onClick={onSelect}
        className="flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-zinc-300 border-t-2 border-t-blue-600 bg-white shadow-sm transition-colors hover:border-blue-500 dark:border-[#3B3B5E] dark:border-t-[#D5B0B0] dark:bg-[#252752] dark:hover:border-[#D5B0B0]"
      >
        {previewImg ? (
          <div className="h-44 w-full overflow-hidden border-b border-[#e5e5e0] bg-zinc-100 dark:border-[#3B3B5E] dark:bg-[#1A1D46]">
            <BoneImage
              src={previewImg}
              alt={`${project.title} preview`}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex h-44 w-full flex-col justify-between border-b border-[#e5e5e0] bg-gradient-to-br from-[#1A1D46] via-[#262854] to-[#3B3B5E] p-5 text-white dark:border-[#3B3B5E]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-zinc-300">3D Web App · 6 Islands</span>
              <Cube3D />
            </div>
            <div>
              <div className="text-lg font-semibold">Floating Island Vault</div>
              <div className="mt-1 text-xs text-zinc-300">Tasks · Notes · Habits · Encrypted Safe</div>
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-1 flex items-center justify-between text-xs text-zinc-500 dark:text-[#C4BED0]">
            <span>{project.category}</span>
            <span className="font-mono">{project.year}</span>
          </div>
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-[#F4F0EB]">{project.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-[#E5DFD8]">{project.summary}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-[#3B3B5E] dark:bg-[#1A1D46]/80 dark:text-[#E5DFD8]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-center gap-2 pt-5">
            {project.demoUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDemo();
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#D5B0B0] px-3 py-1.5 text-xs font-semibold text-[#1A1D46] transition hover:bg-[#F4F0EB]"
              >
                <Play className="h-3 w-3 fill-current" />
                Open Demo
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-500 dark:border-[#3B3B5E] dark:text-[#F4F0EB] dark:hover:border-zinc-500"
            >
              Details
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

function SkillCard({ group, items }: { group: string; items: string[] }) {
  const tilt = useTilt(6);
  return (
    <div
      ref={tilt.ref}
      onMouseMove={tilt.onMove}
      onMouseLeave={tilt.onLeave}
      className="tilt-card rounded-xl border border-zinc-300 bg-white p-5 shadow-sm hover:border-blue-500 dark:border-[#3B3B5E] dark:bg-[#252752] dark:hover:border-[#D5B0B0]"
    >
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-[#F4F0EB]">
        <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-[#D5B0B0]" />
        {group}
      </h3>
      <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-[#E5DFD8]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function App() {
  const [dark, setDark] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [demoProject, setDemoProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [activeNav, setActiveNav] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const avatarTilt = useTilt(10);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollPct(Math.min(100, Math.max(0, (y / max) * 100)));
      setShowTop(y > 420);

      const mid = y + window.innerHeight * 0.35;
      const ids = ['contact', 'experience', 'skills', 'projects'];
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && mid >= el.offsetTop) {
          current = id;
          break;
        }
      }
      setActiveNav(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    const subject = encodeURIComponent(`Hello Aryan — message from ${name.trim()}`);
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
    <div className="min-h-screen w-full bg-[#fafaf8] text-[#18181b] transition-colors duration-300 dark:bg-[#1A1D46] dark:text-[#F4F0EB]">
      {/* Scroll progress hairline */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-[2px] pointer-events-none">
        <div
          className="h-full bg-blue-600 transition-[width] duration-100 dark:bg-[#D5B0B0]"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e5e5e0] bg-[#fafaf8]/90 backdrop-blur-md transition-colors duration-300 dark:border-[#3B3B5E] dark:bg-[#1A1D46]/90">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
          <a href="#top" className="shrink-0 text-sm sm:text-base font-semibold tracking-tight text-zinc-900 dark:text-[#F4F0EB]">
            Aryan Sawant
          </a>

          <nav className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm text-zinc-600 dark:text-[#C4BED0]">
            <a
              href="#projects"
              className={`transition hover:text-zinc-950 dark:hover:text-white ${
                activeNav === 'projects' ? 'font-medium text-blue-600 dark:text-[#D5B0B0]' : ''
              }`}
            >
              Projects
            </a>
            <a
              href="#skills"
              className={`transition hover:text-zinc-950 dark:hover:text-white ${
                activeNav === 'skills' ? 'font-medium text-blue-600 dark:text-[#D5B0B0]' : ''
              }`}
            >
              Skills
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Resume
            </button>
            <a
              href="#contact"
              className={`hidden sm:inline font-medium transition hover:text-blue-600 dark:hover:text-[#D5B0B0] ${
                activeNav === 'contact' ? 'text-blue-600 dark:text-[#D5B0B0]' : 'text-zinc-900 dark:text-[#F4F0EB]'
              }`}
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle dark mode"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 text-zinc-700 transition hover:border-zinc-500 dark:border-[#3B3B5E] dark:text-[#F4F0EB] dark:hover:border-zinc-500"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Hero */}
        <section className="grid grid-cols-1 items-center gap-8 border-b border-[#e5e5e0] py-12 sm:py-16 dark:border-[#3B3B5E] md:grid-cols-12">
          <Reveal className="space-y-5 md:col-span-8">
            <div className="flex items-center gap-3">
              <Cube3D />
              <p className="font-mono text-xs text-blue-600 dark:text-[#D5B0B0]">
                BTech CSE (Sem 7) · Parul University, Gujarat
              </p>
            </div>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-zinc-950 dark:text-[#F4F0EB] sm:text-5xl">
              Hi, I&apos;m Aryan. I build web apps and desktop tools.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-zinc-600 dark:text-[#E5DFD8]">
              I&apos;m a Computer Science student from Ratnagiri working mostly with
              React, Node.js, Angular, MongoDB, and Python. I like building practical
              projects from scratch and I&apos;m planning to pursue higher studies in Japan.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-[#F4F0EB] dark:text-[#1A1D46] dark:hover:bg-[#D5B0B0]"
              >
                See my projects
              </a>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:-translate-y-0.5 hover:border-zinc-500 dark:border-[#3B3B5E] dark:bg-[#252752] dark:text-zinc-100 dark:hover:border-zinc-500"
              >
                <FileText className="h-4 w-4" />
                View resume
              </button>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2.5 text-sm text-zinc-600 transition hover:text-zinc-950 dark:text-[#C4BED0] dark:hover:text-white"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-blue-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    {PORTFOLIO.email}
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 font-mono text-[11px] text-zinc-500 dark:text-[#C4BED0]">
              <span><strong className="text-zinc-900 dark:text-[#F4F0EB]">3</strong> Live Demos</span>
              <span>·</span>
              <span><strong className="text-zinc-900 dark:text-[#F4F0EB]">2</strong> Internships</span>
              <span>·</span>
              <span><strong className="text-zinc-900 dark:text-[#F4F0EB]">Sem 7</strong> BTech CSE</span>
            </div>
          </Reveal>

          {/* 3D tilt avatar with bone loader */}
          <Reveal delay={100} className="flex md:col-span-4 md:justify-end">
            <div
              ref={avatarTilt.ref}
              onMouseMove={avatarTilt.onMove}
              onMouseLeave={avatarTilt.onLeave}
              className="tilt-card rounded-2xl border border-[#e5e5e0] bg-[#18181b] p-1 dark:border-[#3B3B5E]"
            >
              <div className="relative h-56 w-56 overflow-hidden rounded-xl sm:h-64 sm:w-64">
                {!avatarLoaded && <div className="bone absolute inset-0" />}
                <img
                  src="/avatar.jpg?v=aryan3d"
                  alt="Aryan Sawant avatar"
                  onLoad={() => setAvatarLoaded(true)}
                  className={`h-full w-full object-cover object-[50%_20%] transition-opacity duration-500 ${
                    avatarLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            </div>
          </Reveal>
        </section>

        {/* Projects */}
        <section id="projects" className="border-b border-[#e5e5e0] py-12 sm:py-14 dark:border-[#3B3B5E]">
          <Reveal className="mb-8">
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-blue-600 dark:text-[#D5B0B0] mb-1.5">
              01 · Featured Work
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-[#F4F0EB]">
              Projects
            </h2>
            <div className="mt-2 h-1 w-10 rounded-full bg-blue-600 dark:bg-[#D5B0B0]" />
            <p className="mt-3 text-sm text-zinc-600 dark:text-[#C4BED0]">
              Interactive demos and snapshots from things I&apos;ve built.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PORTFOLIO.projects.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 80} className="h-full">
                <ProjectCard
                  project={project}
                  onSelect={() => setSelectedProject(project)}
                  onDemo={() => setDemoProject(project)}
                />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="border-b border-[#e5e5e0] py-12 sm:py-14 dark:border-[#3B3B5E]">
          <Reveal>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-blue-600 dark:text-[#D5B0B0] mb-1.5">
              02 · Stack
            </p>
            <h2 className="mb-2 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-[#F4F0EB]">
              Skills
            </h2>
            <div className="mb-3 h-1 w-10 rounded-full bg-blue-600 dark:bg-[#D5B0B0]" />
            <p className="mb-7 text-sm text-zinc-600 dark:text-[#C4BED0]">
              Languages, frameworks, and CS fundamentals I use regularly.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKILLS.map((group, idx) => (
              <Reveal key={group.group} delay={idx * 60}>
                <SkillCard group={group.group} items={group.items} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Experience & Education */}
        <section id="experience" className="border-b border-[#e5e5e0] py-12 sm:py-14 dark:border-[#3B3B5E]">
          <Reveal>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-blue-600 dark:text-[#D5B0B0] mb-1.5">
              03 · Background
            </p>
            <h2 className="mb-2 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-[#F4F0EB]">
              Experience &amp; Education
            </h2>
            <div className="mb-7 h-1 w-10 rounded-full bg-blue-600 dark:bg-[#D5B0B0]" />
          </Reveal>

          <Reveal delay={60}>
            <div className="divide-y divide-[#e5e5e0] rounded-xl border border-zinc-300 bg-white shadow-sm dark:divide-[#3B3B5E] dark:border-[#3B3B5E] dark:bg-[#252752]">
              {EXPERIENCE.map((item) => (
                <div key={`${item.year}-${item.title}`} className="grid grid-cols-1 gap-2 p-5 transition-colors hover:bg-zinc-50 dark:hover:bg-[#3B3B5E]/50 md:grid-cols-12 md:gap-4">
                  <div className="font-mono text-xs font-semibold text-blue-600 dark:text-[#D5B0B0] md:col-span-2">
                    {item.year}
                  </div>
                  <div className="md:col-span-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-950 dark:text-[#F4F0EB]">{item.title}</span>
                      {item.badge && (
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-700 dark:bg-[#D5B0B0]/15 dark:text-[#D5B0B0]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500 dark:text-[#C4BED0]">{item.place}</div>
                  </div>
                  <div className="text-sm text-zinc-600 dark:text-[#E5DFD8] md:col-span-4">{item.text}</div>
                  <div className="font-mono text-xs text-zinc-500 dark:text-[#C4BED0] md:col-span-2 md:text-right">
                    {item.period}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Resume */}
        <section className="border-b border-[#e5e5e0] py-10 dark:border-[#3B3B5E]">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-300 border-l-4 border-l-blue-600 bg-white p-6 shadow-sm dark:border-[#3B3B5E] dark:border-l-[#D5B0B0] dark:bg-[#252752] sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-widest text-blue-600 dark:text-[#D5B0B0] mb-1">
                  04 · Curriculum Vitae
                </p>
                <h2 className="text-xl font-bold text-zinc-950 dark:text-[#F4F0EB]">Resume</h2>
                <p className="mt-0.5 text-sm text-zinc-600 dark:text-[#C4BED0]">
                  One-page CV covering education, internships, skills, and projects.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-[#F4F0EB] dark:text-[#1A1D46] dark:hover:bg-[#D5B0B0]"
                >
                  <FileText className="h-4 w-4" />
                  Open Resume
                </button>
                <a
                  href="/resume.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:-translate-y-0.5 hover:border-zinc-500 dark:border-[#3B3B5E] dark:text-[#F4F0EB] dark:hover:border-zinc-500"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </a>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Contact */}
        <section id="contact" className="grid grid-cols-1 gap-8 py-12 sm:py-14 md:grid-cols-12">
          <Reveal className="space-y-5 md:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-blue-600 dark:text-[#D5B0B0] mb-1.5">
                05 · Contact
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-[#F4F0EB]">
                Get in touch
              </h2>
              <div className="mt-2 h-1 w-10 rounded-full bg-blue-600 dark:bg-[#D5B0B0]" />
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-[#C4BED0]">
                Open to internships, full-stack projects, and connecting with people in tech.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-zinc-700 dark:text-[#E5DFD8]">
                <Mail className="h-4 w-4 text-zinc-500" />
                <button type="button" onClick={copyEmail} className="transition hover:text-blue-600 dark:hover:text-[#D5B0B0]">
                  {PORTFOLIO.email}
                </button>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-700 dark:text-[#E5DFD8]">
                <Phone className="h-4 w-4 text-zinc-500" />
                <a href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`} className="transition hover:text-blue-600 dark:hover:text-[#D5B0B0]">
                  {PORTFOLIO.phone}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80} className="md:col-span-7">
            <div className="rounded-xl border border-[#e5e5e0] bg-white p-6 dark:border-[#3B3B5E] dark:bg-[#252752]">
              {sent ? (
                <div className="space-y-3 py-6 text-center">
                  <div className="text-base font-semibold text-zinc-950 dark:text-[#F4F0EB]">
                    Your email draft is ready
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-[#E5DFD8]">
                    Pre-filled for <span className="font-medium text-zinc-900 dark:text-[#F4F0EB]">{PORTFOLIO.email}</span>.
                    If your email app didn&apos;t open automatically, click below.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <a
                      href={buildMailto()}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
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
                      className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-500 dark:border-[#3B3B5E] dark:text-[#F4F0EB]"
                    >
                      Write another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-zinc-700 dark:text-[#E5DFD8]">Name</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600 dark:border-[#3B3B5E] dark:bg-[#1A1D46] dark:text-[#F4F0EB] dark:focus:border-[#D5B0B0]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-zinc-700 dark:text-[#E5DFD8]">Email</span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600 dark:border-[#3B3B5E] dark:bg-[#1A1D46] dark:text-[#F4F0EB] dark:focus:border-[#D5B0B0]"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-zinc-700 dark:text-[#E5DFD8]">Message</span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600 dark:border-[#3B3B5E] dark:bg-[#1A1D46] dark:text-[#F4F0EB] dark:focus:border-[#D5B0B0]"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-[#F4F0EB] dark:text-[#1A1D46] dark:hover:bg-[#D5B0B0]"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-[#e5e5e0] py-6 dark:border-[#3B3B5E]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:px-6 dark:text-[#C4BED0]">
          <span>Aryan Sawant · Ratnagiri, Maharashtra</span>
          <span>2026</span>
        </div>
      </footer>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onLaunchDemo={(project) => {
          setSelectedProject(null);
          setDemoProject(project);
        }}
      />
      <DemoModal project={demoProject} onClose={() => setDemoProject(null)} />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* Back to top pill */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed bottom-5 right-5 z-30 inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white/95 px-3.5 py-2 font-mono text-[11px] text-zinc-800 shadow-md backdrop-blur-md transition-all duration-300 hover:border-blue-500 hover:text-blue-600 dark:border-[#3B3B5E] dark:bg-[#252752]/95 dark:text-[#F4F0EB] dark:hover:border-[#D5B0B0] dark:hover:text-[#D5B0B0] ${
          showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-3.5 w-3.5" />
        Top
      </button>
    </div>
  );
}

export default App;
