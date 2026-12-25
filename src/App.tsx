import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import {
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
    title: 'Junior Engineer Intern',
    place: 'VIANKS TECHNOLOGY',
    period: 'May – Jun 2026',
    text: 'Worked on practical engineering and software development tasks.',
  },
  {
    year: '2024',
    title: 'Lab Technician / System Support Intern',
    place: 'Parul University — System Support Cell',
    period: 'Jul – Nov 2024',
    text: 'Four months handling lab systems, troubleshooting, and day-to-day campus IT support.',
  },
  {
    year: '2023–Now',
    title: 'BTech in Computer Science & Engineering',
    place: 'Parul University, Gujarat',
    period: 'Semester 7',
    text: 'Coursework in OS, Computer Networks, DBMS, Machine Learning, Automata, Compiler Design & Web Dev.',
  },
  {
    year: '2022–23',
    title: 'HSC (CBSE, 60%) & SSC (Maharashtra, 68%)',
    place: 'Navariman High School · Sacred Heart Convent',
    period: 'Ratnagiri, MH',
    text: 'Completed schooling in Maharashtra before starting BTech CSE.',
  },
];

function useTilt(strength = 6) {
  const ref = useRef<HTMLDivElement | null>(null);
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * strength).toFixed(2)}deg) rotateY(${(x * strength).toFixed(2)}deg) translateY(-4px)`;
  };
  const onLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };
  return { ref, onMove, onLeave };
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
  const tilt = useTilt(7);
  const previewImg = project.screenshots?.[0]?.src;
  return (
    <div ref={tilt.ref} onMouseMove={tilt.onMove} onMouseLeave={tilt.onLeave} className="tilt-card h-full rounded-xl">
      <article
        onClick={onSelect}
        className="flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-[#e5e5e0] bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#18181b] dark:hover:border-zinc-600"
      >
        {previewImg ? (
          <div className="h-44 w-full overflow-hidden border-b border-[#e5e5e0] bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
            <img
              src={previewImg}
              alt={`${project.title} preview`}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex h-44 w-full flex-col justify-between border-b border-[#e5e5e0] bg-gradient-to-br from-zinc-900 via-slate-900 to-zinc-800 p-5 text-white dark:border-zinc-800">
            <span className="font-mono text-[11px] text-zinc-300">3D Web App · 6 Island Themes</span>
            <div>
              <div className="text-lg font-semibold">Floating Island Vault</div>
              <div className="mt-1 text-xs text-zinc-300">Tasks · Notes · Habits · Encrypted Safe</div>
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-1 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{project.category}</span>
            <span className="font-mono">{project.year}</span>
          </div>
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">{project.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{project.summary}</p>
          <p className="mt-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {project.stack.slice(0, 4).join(' · ')}
          </p>

          <div className="mt-auto flex items-center gap-2 pt-5">
            {project.demoUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDemo();
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-500"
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
              className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-500"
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

export function App() {
  const [dark, setDark] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [demoProject, setDemoProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const avatarTilt = useTilt(9);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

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
    <div className="min-h-screen w-full bg-[#fafaf8] text-[#18181b] transition-colors duration-300 dark:bg-[#111113] dark:text-[#fafafa]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e5e5e0] bg-[#fafaf8]/90 backdrop-blur-md transition-colors duration-300 dark:border-zinc-800 dark:bg-[#111113]/90">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
          <a href="#top" className="shrink-0 text-sm sm:text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
            Aryan Sawant
          </a>

          <nav className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            <a href="#projects" className="transition hover:text-zinc-950 dark:hover:text-white">
              Projects
            </a>
            <a href="#skills" className="transition hover:text-zinc-950 dark:hover:text-white">
              Skills
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Resume
            </button>
            <a href="#contact" className="hidden sm:inline font-medium text-zinc-900 transition hover:text-blue-600 dark:text-white dark:hover:text-blue-400">
              Contact
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle dark mode"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 text-zinc-700 transition hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-500"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Hero */}
        <section className="fade-up grid grid-cols-1 items-center gap-8 border-b border-[#e5e5e0] py-12 sm:py-16 dark:border-zinc-800 md:grid-cols-12">
          <div className="space-y-5 md:col-span-8">
            <p className="font-mono text-xs text-blue-600 dark:text-blue-400">
              BTech CSE (Sem 7) · Parul University, Gujarat
            </p>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
              Hi, I&apos;m Aryan. I build web apps and desktop tools.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
              I&apos;m a Computer Science student from Ratnagiri working mostly with
              React, Node.js, Angular, MongoDB, and Python. I like building practical
              projects from scratch and I&apos;m planning to pursue higher studies in Japan.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                See my projects
              </a>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 dark:border-zinc-700 dark:bg-[#18181b] dark:text-zinc-100 dark:hover:border-zinc-500"
              >
                <FileText className="h-4 w-4" />
                View resume
              </button>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2.5 text-sm text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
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
          </div>

          {/* 3D tilt avatar */}
          <div className="flex md:col-span-4 md:justify-end">
            <div
              ref={avatarTilt.ref}
              onMouseMove={avatarTilt.onMove}
              onMouseLeave={avatarTilt.onLeave}
              className="tilt-card rounded-2xl border border-[#e5e5e0] bg-[#18181b] p-1 dark:border-zinc-800"
            >
              <img
                src="/avatar.jpg?v=aryan3d"
                alt="Aryan Sawant avatar"
                className="h-56 w-56 rounded-xl object-cover object-[50%_20%] sm:h-64 sm:w-64"
              />
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="fade-up border-b border-[#e5e5e0] py-12 sm:py-14 dark:border-zinc-800">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">Projects</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Interactive demos and snapshots from things I&apos;ve built.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PORTFOLIO.projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={() => setSelectedProject(project)}
                onDemo={() => setDemoProject(project)}
              />
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="fade-up border-b border-[#e5e5e0] py-12 sm:py-14 dark:border-zinc-800">
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">Skills</h2>
          <p className="mb-7 text-sm text-zinc-600 dark:text-zinc-400">
            Languages, frameworks, and CS fundamentals I use regularly.
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKILLS.map((group) => (
              <div
                key={group.group}
                className="rounded-xl border border-[#e5e5e0] bg-white p-5 transition hover:-translate-y-1 hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#18181b] dark:hover:border-zinc-600"
              >
                <h3 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-white">{group.group}</h3>
                <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Experience & Education */}
        <section id="experience" className="fade-up border-b border-[#e5e5e0] py-12 sm:py-14 dark:border-zinc-800">
          <h2 className="mb-7 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Experience &amp; Education
          </h2>

          <div className="divide-y divide-[#e5e5e0] rounded-xl border border-[#e5e5e0] bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#18181b]">
            {EXPERIENCE.map((item) => (
              <div key={`${item.year}-${item.title}`} className="grid grid-cols-1 gap-2 p-5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/40 md:grid-cols-12 md:gap-4">
                <div className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 md:col-span-2">
                  {item.year}
                </div>
                <div className="md:col-span-4">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-white">{item.title}</div>
                  <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{item.place}</div>
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-300 md:col-span-4">{item.text}</div>
                <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400 md:col-span-2 md:text-right">
                  {item.period}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Resume */}
        <section className="fade-up border-b border-[#e5e5e0] py-10 dark:border-zinc-800">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#e5e5e0] bg-white p-6 dark:border-zinc-800 dark:bg-[#18181b] sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Resume</h2>
              <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                One-page CV covering education, internships, skills, and projects.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <FileText className="h-4 w-4" />
                Open Resume
              </button>
              <a
                href="/resume.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-500"
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </a>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="fade-up grid grid-cols-1 gap-8 py-12 sm:py-14 md:grid-cols-12">
          <div className="space-y-5 md:col-span-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">Get in touch</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Open to internships, full-stack projects, and connecting with people in tech.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                <Mail className="h-4 w-4 text-zinc-500" />
                <button type="button" onClick={copyEmail} className="transition hover:text-blue-600 dark:hover:text-blue-400">
                  {PORTFOLIO.email}
                </button>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                <Phone className="h-4 w-4 text-zinc-500" />
                <a href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`} className="transition hover:text-blue-600 dark:hover:text-blue-400">
                  {PORTFOLIO.phone}
                </a>
              </div>
              <div className="pt-1">
                <a
                  href="https://github.com/aryansawant1012/aryan-sawant-portfolio"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  GitHub Repository
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="rounded-xl border border-[#e5e5e0] bg-white p-6 dark:border-zinc-800 dark:bg-[#18181b]">
              {sent ? (
                <div className="space-y-3 py-6 text-center">
                  <div className="text-base font-semibold text-zinc-950 dark:text-white">
                    Your email draft is ready
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    Pre-filled for <span className="font-medium text-zinc-900 dark:text-white">{PORTFOLIO.email}</span>.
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
                      className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200"
                    >
                      Write another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Name</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Email</span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-400"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Message</span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-400"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e5e0] py-6 dark:border-zinc-800">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:px-6 dark:text-zinc-400">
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
    </div>
  );
}

export default App;
