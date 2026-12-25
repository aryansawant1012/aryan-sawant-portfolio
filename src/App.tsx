import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Moon, Play, Printer, Sun } from 'lucide-react';
import { PORTFOLIO, type Project } from './data/portfolio';
import { ProjectDrawer } from './components/ProjectDrawer';
import { DemoModal } from './components/DemoModal';
import { ResumeModal } from './components/ResumeModal';

const TOOL_GROUPS = [
  { label: 'Languages', list: 'Java · Python · C++ · JavaScript · TypeScript' },
  { label: 'Web', list: 'React.js · Angular · Node.js · Express.js · Tailwind CSS · Three.js' },
  { label: 'Data & APIs', list: 'MongoDB · MySQL · SQLite · FastAPI · REST APIs · Socket.io' },
  { label: 'Other', list: 'Git / GitHub · JWT · bcrypt · Vosk · Ollama · DSA · OS · DBMS' },
];

const TIMELINE = [
  {
    title: 'Junior Engineer Intern',
    org: 'VIANKS TECHNOLOGY',
    date: 'May – Jun 2026',
    detail: 'Worked on practical engineering and software development tasks.',
  },
  {
    title: 'Lab Technician / System Support Intern',
    org: 'Parul University — System Support Cell',
    date: 'Jul – Nov 2024',
    detail: 'Four months handling lab systems, troubleshooting, and campus IT support.',
  },
  {
    title: 'BTech in Computer Science & Engineering',
    org: 'Parul University, Gujarat (Semester 7)',
    date: '2023 – Present',
    detail: 'Operating Systems, Networks, DBMS, ML, Automata, Compiler Design & Web Dev.',
  },
  {
    title: 'HSC (CBSE, 60%) & SSC (Maharashtra, 68%)',
    org: 'Navariman High School · Sacred Heart Convent',
    date: '2011 – 2023',
    detail: 'Schooling in Ratnagiri, Maharashtra.',
  },
];

function Shot({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-stone-200/80 bg-stone-100 dark:border-neutral-800 dark:bg-neutral-900">
      {!loaded && <div className="bone absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-[1.02] ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export function App() {
  const [dark, setDark] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [demoProject, setDemoProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const buildMailto = () => {
    const subject = encodeURIComponent(`Message from ${name.trim()}`);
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
    <div className="min-h-screen w-full bg-[#f6f5f2] text-stone-900 dark:bg-[#111113] dark:text-[#ececec]">
      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-[#f6f5f2]/90 backdrop-blur-md dark:border-neutral-800/90 dark:bg-[#111113]/90">
        <div className="mx-auto flex h-14 max-w-[780px] items-center justify-between gap-4 px-5 sm:px-6">
          <a href="#top" className="text-sm font-semibold tracking-tight text-stone-950 dark:text-white">
            Aryan Sawant
          </a>
          <nav className="flex items-center gap-4 text-sm text-stone-600 dark:text-neutral-400">
            <a href="#projects" className="hover:text-stone-950 dark:hover:text-white transition-colors">
              Projects
            </a>
            <a href="#experience" className="hidden sm:inline hover:text-stone-950 dark:hover:text-white transition-colors">
              Experience
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="hover:text-stone-950 dark:hover:text-white transition-colors"
            >
              Resume
            </button>
            <a href="#contact" className="hover:text-stone-950 dark:hover:text-white transition-colors">
              Contact
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 hover:border-stone-500 dark:border-neutral-700 dark:bg-[#1b1b1f] dark:text-neutral-200 dark:hover:border-neutral-500 transition-colors"
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[780px] px-5 sm:px-6 py-12 sm:py-16">
        <main id="top" className="space-y-16">
          {/* Intro */}
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <img
                src="/aryan.jpg"
                alt="Aryan Sawant"
                className="h-20 w-20 rounded-2xl object-cover object-[50%_22%] border border-stone-300 shadow-sm dark:border-neutral-700 shrink-0"
              />
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-950 dark:text-white">
                  Aryan Sawant
                </h1>
                <p className="text-sm sm:text-[15px] text-stone-600 dark:text-neutral-300">
                  BTech CSE (Semester 7), Parul University · Ratnagiri, India
                </p>
                <p className="inline-flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400 pt-0.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Open for internships &amp; junior developer roles
                </p>
              </div>
            </div>

            <p className="text-[15.5px] sm:text-base leading-[1.7] text-stone-700 dark:text-neutral-200">
              I&apos;m a Computer Science student who builds practical software — full-stack
              web apps in React, Angular, Node.js, and MongoDB, local Python tools, and
              interactive 3D projects in the browser. Recently I interned at{' '}
              <strong className="font-medium text-stone-950 dark:text-white">VIANKS Technology</strong>{' '}
              and supported campus lab systems at{' '}
              <strong className="font-medium text-stone-950 dark:text-white">Parul University</strong>.
              I&apos;m currently finishing my degree and preparing for higher studies in Japan.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors"
              >
                <FileText className="h-4 w-4" />
                View Resume
              </button>
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:border-stone-500 dark:border-neutral-700 dark:bg-[#1b1b1f] dark:text-neutral-100 dark:hover:border-neutral-500 transition-colors"
              >
                See Projects
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm text-stone-600 hover:text-stone-950 dark:text-neutral-400 dark:hover:text-white transition-colors"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Email copied' : PORTFOLIO.email}
              </button>
            </div>
          </section>

          {/* Projects */}
          <section id="projects" className="space-y-6">
            <div className="border-b border-stone-200 pb-3 dark:border-neutral-800">
              <h2 className="text-xl font-semibold tracking-tight text-stone-950 dark:text-white">
                Projects
              </h2>
              <p className="text-sm text-stone-600 dark:text-neutral-400 mt-0.5">
                Working demos and snapshots from projects I&apos;ve built.
              </p>
            </div>

            <div className="space-y-6">
              {PORTFOLIO.projects.map((project) => {
                const shot = project.screenshots?.[0]?.src;
                return (
                  <article
                    key={project.id}
                    className="group space-y-4 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md dark:border-neutral-800 dark:bg-[#19191d] dark:hover:border-neutral-700"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-stone-950 dark:text-white">
                          {project.title}
                        </h3>
                        <p className="text-xs text-stone-500 dark:text-neutral-400 mt-0.5">
                          {project.category}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-stone-500 dark:text-neutral-400">
                        {project.year}
                      </span>
                    </div>

                    <p className="text-[15px] leading-[1.65] text-stone-700 dark:text-neutral-300">
                      {project.description}
                    </p>

                    {shot ? (
                      <button
                        type="button"
                        onClick={() => setDemoProject(project)}
                        className="block w-full text-left"
                        aria-label={`Open ${project.title} demo`}
                      >
                        <Shot src={shot} alt={`${project.title} screenshot`} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDemoProject(project)}
                        className="flex aspect-[16/7] w-full flex-col justify-between rounded-lg border border-stone-200 bg-gradient-to-br from-neutral-900 to-neutral-800 p-5 text-left text-white transition hover:opacity-95 dark:border-neutral-800"
                      >
                        <span className="font-mono text-xs text-neutral-300">
                          Interactive 3D Workspace · 6 Island Themes
                        </span>
                        <div>
                          <div className="text-xl font-semibold">Floating Island Vault</div>
                          <div className="text-sm text-neutral-300 mt-1">
                            Daily tasks, notes, habits, encrypted safe &amp; weekly reports
                          </div>
                        </div>
                      </button>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2.5">
                        {project.demoUrl && (
                          <button
                            type="button"
                            onClick={() => setDemoProject(project)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-stone-700 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-300 transition-colors"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            Open Demo
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 hover:border-stone-500 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-neutral-500 transition-colors"
                        >
                          Details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-[11px] text-stone-500 dark:text-neutral-400">
                        {project.stack.slice(0, 4).join(' · ')}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Experience & Education */}
          <section id="experience" className="space-y-5">
            <div className="border-b border-stone-200 pb-3 dark:border-neutral-800">
              <h2 className="text-xl font-semibold tracking-tight text-stone-950 dark:text-white">
                Experience &amp; Education
              </h2>
            </div>

            <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-[#19191d]">
              {TIMELINE.map((item) => (
                <div key={item.title} className="p-5 sm:px-6 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h3 className="text-[15px] font-semibold text-stone-950 dark:text-white">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-stone-500 dark:text-neutral-400 shrink-0">
                      {item.date}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 dark:text-neutral-300">{item.org}</p>
                  <p className="text-sm leading-relaxed text-stone-500 dark:text-neutral-400 pt-0.5">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Tools & Skills */}
          <section className="space-y-5">
            <div className="border-b border-stone-200 pb-3 dark:border-neutral-800">
              <h2 className="text-xl font-semibold tracking-tight text-stone-950 dark:text-white">
                Skills &amp; Tools
              </h2>
            </div>

            <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-[#19191d]">
              {TOOL_GROUPS.map((g) => (
                <div key={g.label} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-5 sm:px-6 py-4">
                  <span className="sm:col-span-3 text-sm font-medium text-stone-950 dark:text-white">
                    {g.label}
                  </span>
                  <span className="sm:col-span-9 text-sm leading-relaxed text-stone-700 dark:text-neutral-300">
                    {g.list}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:px-6 dark:border-neutral-800 dark:bg-[#19191d]">
              <div>
                <p className="text-sm font-semibold text-stone-950 dark:text-white">
                  One-page Resume
                </p>
                <p className="text-xs text-stone-500 dark:text-neutral-400 mt-0.5">
                  Clean printable PDF-ready CV.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-stone-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Open
                </button>
                <a
                  href="/resume.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-800 hover:border-stone-500 dark:border-neutral-700 dark:text-neutral-200"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / PDF
                </a>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section id="contact" className="space-y-5">
            <div className="border-b border-stone-200 pb-3 dark:border-neutral-800">
              <h2 className="text-xl font-semibold tracking-tight text-stone-950 dark:text-white">
                Contact
              </h2>
              <p className="text-sm text-stone-600 dark:text-neutral-400 mt-1">
                Reach out at{' '}
                <button
                  type="button"
                  onClick={copyEmail}
                  className="font-medium underline underline-offset-4 text-stone-950 dark:text-white"
                >
                  {PORTFOLIO.email}
                </button>{' '}
                or{' '}
                <a
                  href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`}
                  className="font-medium underline underline-offset-4 text-stone-950 dark:text-white"
                >
                  {PORTFOLIO.phone}
                </a>
                .
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#19191d]">
              {sent ? (
                <div className="space-y-3 py-4 text-sm">
                  <p className="font-medium text-stone-950 dark:text-white">
                    Your email draft is ready for {PORTFOLIO.email}.
                  </p>
                  <p className="text-stone-600 dark:text-neutral-300">
                    If your mail app didn&apos;t open automatically, click below.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={buildMailto()}
                      className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white dark:bg-white dark:text-neutral-950"
                    >
                      Open email app
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-medium text-stone-700 dark:border-neutral-700 dark:text-neutral-200"
                    >
                      Write another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-stone-700 dark:text-neutral-300">
                        Name
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-700 dark:border-neutral-700 dark:bg-[#111113] dark:text-white dark:focus:border-neutral-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-stone-700 dark:text-neutral-300">
                        Email
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-700 dark:border-neutral-700 dark:bg-[#111113] dark:text-white dark:focus:border-neutral-400"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-stone-700 dark:text-neutral-300">
                      Message
                    </span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message..."
                      className="w-full resize-none rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-700 dark:border-neutral-700 dark:bg-[#111113] dark:text-white dark:focus:border-neutral-400"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors"
                  >
                    Send message
                  </button>
                </form>
              )}
            </div>
          </section>
        </main>

        <footer className="mt-16 pt-6 border-t border-stone-200 dark:border-neutral-800 flex items-center justify-between text-xs text-stone-500 dark:text-neutral-500">
          <span>Aryan Sawant · Ratnagiri, Maharashtra</span>
          <span>2026</span>
        </footer>
      </div>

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
