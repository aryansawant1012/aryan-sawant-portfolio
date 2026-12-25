import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Moon, Sun } from 'lucide-react';
import { PORTFOLIO, type Project } from './data/portfolio';
import { ProjectDrawer } from './components/ProjectDrawer';
import { DemoModal } from './components/DemoModal';
import { ResumeModal } from './components/ResumeModal';

function Shot({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-100 dark:border-neutral-800 dark:bg-neutral-900">
      {!loaded && <div className="bone absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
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
    <div className="min-h-screen w-full bg-[#fafaf9] text-stone-900 dark:bg-[#141414] dark:text-neutral-200">
      <div className="mx-auto max-w-[680px] px-5 sm:px-6 py-12 sm:py-16">
        {/* Minimal Header */}
        <header className="flex items-center justify-between gap-4 mb-16">
          <a href="#top" className="text-sm font-medium text-stone-950 dark:text-neutral-100">
            Aryan Sawant
          </a>
          <nav className="flex items-center gap-4 text-sm text-stone-500 dark:text-neutral-400">
            <a href="#projects" className="hover:text-stone-950 dark:hover:text-neutral-100 transition-colors">
              Projects
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="hover:text-stone-950 dark:hover:text-neutral-100 transition-colors"
            >
              Resume
            </button>
            <a href="#contact" className="hover:text-stone-950 dark:hover:text-neutral-100 transition-colors">
              Contact
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="text-stone-500 hover:text-stone-950 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </nav>
        </header>

        <main id="top" className="space-y-20">
          {/* Intro */}
          <section className="space-y-6">
            <div className="flex items-center gap-4">
              <img
                src="/aryan.jpg"
                alt="Aryan Sawant"
                className="h-16 w-16 rounded-full object-cover object-[50%_22%] border border-stone-200 dark:border-neutral-800 shrink-0"
              />
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-neutral-100">
                  Aryan Sawant
                </h1>
                <p className="text-sm text-stone-500 dark:text-neutral-400">
                  BTech CSE (Sem 7), Parul University · Ratnagiri, India
                </p>
              </div>
            </div>

            <div className="space-y-4 text-[15px] leading-relaxed text-stone-700 dark:text-neutral-300">
              <p>
                I&apos;m a Computer Science student who likes building practical software —
                full-stack web apps in React, Angular, Node.js, and MongoDB, plus local
                Python tools and interactive 3D experiments in the browser.
              </p>
              <p>
                Most recently I interned at VIANKS Technology and spent four months
                supporting campus lab systems at Parul University. Right now I&apos;m
                finishing my degree and preparing for higher studies in Japan.
              </p>
            </div>
          </section>

          {/* Projects */}
          <section id="projects" className="space-y-10">
            <h2 className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-neutral-500">
              Projects
            </h2>

            <div className="space-y-14">
              {PORTFOLIO.projects.map((project) => {
                const shot = project.screenshots?.[0]?.src;
                return (
                  <article key={project.id} className="space-y-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-medium text-stone-950 dark:text-neutral-100">
                        {project.title}
                      </h3>
                      <span className="font-mono text-xs text-stone-500 dark:text-neutral-500 shrink-0">
                        {project.year}
                      </span>
                    </div>

                    <p className="text-[15px] leading-relaxed text-stone-600 dark:text-neutral-400">
                      {project.description}
                    </p>

                    {shot && (
                      <button
                        type="button"
                        onClick={() => setDemoProject(project)}
                        className="block w-full text-left"
                        aria-label={`Open ${project.title} demo`}
                      >
                        <Shot src={shot} alt={`${project.title} screenshot`} />
                      </button>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm">
                      <div className="flex items-center gap-4">
                        {project.demoUrl && (
                          <button
                            type="button"
                            onClick={() => setDemoProject(project)}
                            className="underline underline-offset-4 decoration-stone-400 hover:decoration-stone-900 text-stone-900 dark:decoration-neutral-600 dark:text-neutral-100 dark:hover:decoration-neutral-200 transition-colors"
                          >
                            Try demo ↗
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="underline underline-offset-4 decoration-stone-300 hover:decoration-stone-700 text-stone-600 dark:decoration-neutral-700 dark:text-neutral-400 dark:hover:decoration-neutral-300 transition-colors"
                        >
                          Notes
                        </button>
                      </div>
                      <span className="font-mono text-[11px] text-stone-500 dark:text-neutral-500">
                        {project.stack.slice(0, 4).join(', ')}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Experience & Education */}
          <section className="space-y-6">
            <h2 className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-neutral-500">
              Experience &amp; Education
            </h2>

            <ul className="divide-y divide-stone-200 dark:divide-neutral-800/80 border-y border-stone-200 dark:border-neutral-800/80">
              <li className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-4">
                <div>
                  <span className="text-sm font-medium text-stone-900 dark:text-neutral-100">
                    Junior Engineer Intern
                  </span>
                  <span className="text-sm text-stone-500 dark:text-neutral-400">
                    {' '}· VIANKS TECHNOLOGY
                  </span>
                </div>
                <span className="font-mono text-xs text-stone-500 dark:text-neutral-500 shrink-0">
                  May – Jun 2026
                </span>
              </li>
              <li className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-4">
                <div>
                  <span className="text-sm font-medium text-stone-900 dark:text-neutral-100">
                    Lab Technician / System Support Intern
                  </span>
                  <span className="text-sm text-stone-500 dark:text-neutral-400">
                    {' '}· Parul University
                  </span>
                </div>
                <span className="font-mono text-xs text-stone-500 dark:text-neutral-500 shrink-0">
                  Jul – Nov 2024
                </span>
              </li>
              <li className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-4">
                <div>
                  <span className="text-sm font-medium text-stone-900 dark:text-neutral-100">
                    BTech, Computer Science &amp; Engineering
                  </span>
                  <span className="text-sm text-stone-500 dark:text-neutral-400">
                    {' '}· Parul University (Sem 7)
                  </span>
                </div>
                <span className="font-mono text-xs text-stone-500 dark:text-neutral-500 shrink-0">
                  2023 – Present
                </span>
              </li>
              <li className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-4">
                <div>
                  <span className="text-sm font-medium text-stone-900 dark:text-neutral-100">
                    HSC (CBSE, 60%) · SSC (Maharashtra, 68%)
                  </span>
                  <span className="text-sm text-stone-500 dark:text-neutral-400">
                    {' '}· Ratnagiri
                  </span>
                </div>
                <span className="font-mono text-xs text-stone-500 dark:text-neutral-500 shrink-0">
                  2011 – 2023
                </span>
              </li>
            </ul>
          </section>

          {/* Tools */}
          <section className="space-y-4">
            <h2 className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-neutral-500">
              Tools
            </h2>
            <p className="text-[15px] leading-relaxed text-stone-700 dark:text-neutral-300">
              Java, Python, C++, JavaScript, TypeScript, React, Angular, Node.js,
              Express, MongoDB, MySQL, SQLite, FastAPI, Socket.io, Tailwind CSS,
              Three.js, Git, JWT, bcrypt, Vosk, and Ollama.
            </p>
            <p className="text-sm text-stone-500 dark:text-neutral-400">
              Need the formal version?{' '}
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="underline underline-offset-4 decoration-stone-400 text-stone-800 dark:decoration-neutral-600 dark:text-neutral-200"
              >
                Open my one-page resume
              </button>{' '}
              or{' '}
              <a
                href="/resume.html"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 decoration-stone-400 text-stone-800 dark:decoration-neutral-600 dark:text-neutral-200"
              >
                print / save as PDF
              </a>
              .
            </p>
          </section>

          {/* Contact */}
          <section id="contact" className="space-y-6">
            <h2 className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-neutral-500">
              Contact
            </h2>
            <p className="text-[15px] leading-relaxed text-stone-700 dark:text-neutral-300">
              Email me at{' '}
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 underline underline-offset-4 decoration-stone-400 text-stone-950 dark:decoration-neutral-600 dark:text-neutral-100"
              >
                {PORTFOLIO.email}
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3 w-3 opacity-60" />}
              </button>{' '}
              or call{' '}
              <a
                href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`}
                className="underline underline-offset-4 decoration-stone-400 text-stone-950 dark:decoration-neutral-600 dark:text-neutral-100"
              >
                {PORTFOLIO.phone}
              </a>
              .
            </p>

            {sent ? (
              <div className="space-y-3 rounded-lg border border-stone-200 p-5 text-sm dark:border-neutral-800">
                <p className="text-stone-900 dark:text-neutral-100">
                  Draft ready for {PORTFOLIO.email}. If your email app didn&apos;t open, use the link below.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href={buildMailto()}
                    className="underline underline-offset-4 text-stone-950 dark:text-neutral-100"
                  >
                    Open email app ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="text-stone-500 hover:text-stone-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-500"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-500"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a message..."
                  className="w-full resize-none rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-500"
                />
                <button
                  type="submit"
                  className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-300 transition-colors"
                >
                  Send message
                </button>
              </form>
            )}
          </section>
        </main>

        <footer className="mt-20 pt-6 border-t border-stone-200 dark:border-neutral-800/80 flex items-center justify-between text-xs text-stone-500 dark:text-neutral-500">
          <span>Aryan Sawant</span>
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
