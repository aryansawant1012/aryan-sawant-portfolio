import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Play, Printer } from 'lucide-react';
import { PORTFOLIO, type Project } from './data/portfolio';
import { ProjectDrawer } from './components/ProjectDrawer';
import { DemoModal } from './components/DemoModal';
import { ResumeModal } from './components/ResumeModal';

const STACK_ROWS = [
  { group: 'Languages', items: 'Java · Python · C++ · JavaScript · TypeScript' },
  { group: 'Web', items: 'React.js · Angular · Node.js · Express.js · Tailwind CSS · Three.js' },
  { group: 'Data & APIs', items: 'MongoDB · MySQL · SQLite · FastAPI · REST APIs · Socket.io' },
  { group: 'Auth & Tools', items: 'JWT · bcrypt · Git · GitHub · AES-256-GCM' },
  { group: 'Desktop & AI', items: 'Vosk Speech · Chatterbox TTS · Ollama · PyTorch (CUDA)' },
  { group: 'Coursework', items: 'DSA · OOP · DBMS · OS · Computer Networks · Automata · Compiler Design' },
];

const EXPERIENCE = [
  {
    date: '2026',
    role: 'Junior Engineer Intern',
    org: 'VIANKS TECHNOLOGY',
    span: 'May – Jun 2026',
    note: 'Technical engineering tasks and software development workflows.',
  },
  {
    date: '2024',
    role: 'Lab Technician / System Support Intern',
    org: 'Parul University — System Support Cell',
    span: 'Jul – Nov 2024',
    note: '4 months of lab diagnostics, technical assistance, and academic IT support.',
  },
  {
    date: '2023–',
    role: 'BTech, Computer Science & Engineering',
    org: 'Parul University, Gujarat',
    span: 'Semester 7',
    note: 'Coursework in OS, Networks, DBMS, ML, Automata, Compiler Design & Web Dev.',
  },
  {
    date: '2022–23',
    role: 'HSC (CBSE, 60%) · SSC (Maharashtra, 68%)',
    org: 'Navariman High School · Sacred Heart Convent',
    span: 'Ratnagiri, MH',
    note: 'Foundational schooling in Maharashtra, India.',
  },
];

export function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [demoProject, setDemoProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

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
    const subject = encodeURIComponent(`Portfolio inquiry from ${name.trim()}`);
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
    <div className="min-h-screen w-full bg-[#0e0e0e] text-[#e8e8e4]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#2a2a2a] bg-[#0e0e0e]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 h-14">
          <a
            href="#top"
            className="font-mono text-xs sm:text-sm font-medium text-white shrink-0"
          >
            aryan.sawant<span className="text-[#e05a2b]">_</span>
          </a>

          <nav className="flex items-center gap-3 sm:gap-6 font-mono text-[11px] sm:text-xs text-[#8c8c86]">
            <a href="#projects" className="hover:text-white transition-colors">
              projects
            </a>
            <a href="#experience" className="hover:text-white transition-colors">
              log
            </a>
            <a href="#stack" className="hover:text-white transition-colors hidden sm:inline">
              stack
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="hover:text-white transition-colors"
            >
              resume
            </button>
            <a href="#contact" className="hover:text-white transition-colors">
              contact
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl border-x border-[#2a2a2a]">
        {/* Hero — Sharp 2-column grid with Avatar */}
        <section className="grid grid-cols-1 md:grid-cols-12 border-b border-[#2a2a2a]">
          <div className="md:col-span-8 p-6 sm:p-10 flex flex-col justify-between gap-8 md:border-r border-[#2a2a2a]">
            <div className="font-mono text-[11px] text-[#8c8c86] flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                <span className="text-[#e05a2b]">●</span> open for internships &amp; roles
              </span>
              <span>parul university · sem 7</span>
              <span>ratnagiri, india</span>
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08]">
                Aryan Sawant
              </h1>
              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#b8b8b2]">
                BTech Computer Science student building full-stack web apps (MEAN/MERN),
                interactive Three.js tools, and local desktop software in Python. Planning
                higher studies and research in Japan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 bg-[#e8e8e4] px-4 py-2.5 font-medium text-[#0e0e0e] hover:bg-white transition-colors"
              >
                view projects
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-2 border border-[#2a2a2a] bg-[#141414] px-4 py-2.5 text-[#e8e8e4] hover:border-[#e8e8e4] transition-colors"
              >
                <FileText className="h-3.5 w-3.5" />
                resume.html
              </button>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-2 border border-[#2a2a2a] px-4 py-2.5 text-[#8c8c86] hover:text-white hover:border-[#e8e8e4] transition-colors"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#e05a2b]" />
                    copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {PORTFOLIO.email}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Avatar Cell — Clean flat border, zero blur/glow/rings */}
          <div className="md:col-span-4 border-t md:border-t-0 border-[#2a2a2a] bg-[#141414] flex flex-col">
            <div className="flex-1 overflow-hidden bg-[#0b080c] flex items-center justify-center">
              <img
                src="/avatar.jpg?v=aryan3d"
                alt="Aryan Sawant avatar"
                className="w-full h-72 sm:h-80 md:h-full object-cover object-[50%_20%]"
              />
            </div>
            <div className="flex items-center justify-between border-t border-[#2a2a2a] px-4 py-2 font-mono text-[10px] text-[#8c8c86]">
              <span>avatar.jpg</span>
              <span>2026</span>
            </div>
          </div>
        </section>

        {/* Projects — Sharp bordered grid with raw screenshots & live demos */}
        <section id="projects" className="border-b border-[#2a2a2a]">
          <div className="flex items-center justify-between border-b border-[#2a2a2a] px-6 py-4 bg-[#141414]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-white">
              /projects
            </h2>
            <span className="font-mono text-[11px] text-[#8c8c86]">
              {PORTFOLIO.projects.length} live builds
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3">
            {PORTFOLIO.projects.map((project, idx) => {
              const previewImg = project.screenshots?.[0]?.src;
              const isVaultLive = project.id === 'second-brain-vault' && Boolean(project.demoUrl);
              return (
                <article
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`flex flex-col cursor-pointer bg-[#0e0e0e] hover:bg-[#141414] transition-colors ${
                    idx > 0 ? 'border-t md:border-t-0 md:border-l border-[#2a2a2a]' : ''
                  }`}
                >
                  {/* Raw un-cropped screenshot / live preview */}
                  {previewImg ? (
                    <div className="h-44 border-b border-[#2a2a2a] bg-[#090909] overflow-hidden">
                      <img
                        src={previewImg}
                        alt={`${project.title} screenshot`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : isVaultLive ? (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setDemoProject(project);
                      }}
                      className="relative h-44 border-b border-[#2a2a2a] bg-[#090909] overflow-hidden"
                    >
                      <iframe
                        src={project.demoUrl}
                        title="Second Brain 3D Floating Island live preview"
                        sandbox="allow-scripts allow-same-origin"
                        className="h-full w-full border-0 pointer-events-none"
                      />
                      <span className="absolute bottom-2 left-2 bg-[#0e0e0e] border border-[#2a2a2a] px-2 py-0.5 font-mono text-[10px] text-[#e05a2b]">
                        ● live 3d
                      </span>
                    </div>
                  ) : null}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#8c8c86] mb-2">
                      <span>[{project.index}]</span>
                      <span>{project.year}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#b8b8b2]">
                      {project.summary}
                    </p>
                    <p className="mt-4 font-mono text-[10px] leading-relaxed text-[#8c8c86]">
                      {project.stack.slice(0, 4).join(' · ')}
                    </p>

                    <div className="mt-auto pt-5 flex items-center gap-2 font-mono text-[11px]">
                      {project.demoUrl && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDemoProject(project);
                          }}
                          className="inline-flex items-center gap-1.5 bg-[#e8e8e4] px-3 py-1.5 font-medium text-[#0e0e0e] hover:bg-white"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          run demo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(project);
                        }}
                        className="inline-flex items-center gap-1 border border-[#2a2a2a] px-3 py-1.5 text-[#e8e8e4] hover:border-[#e8e8e4]"
                      >
                        notes
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Experience & Education Ledger */}
        <section id="experience" className="border-b border-[#2a2a2a]">
          <div className="flex items-center justify-between border-b border-[#2a2a2a] px-6 py-4 bg-[#141414]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-white">
              /experience &amp; education
            </h2>
            <span className="font-mono text-[11px] text-[#8c8c86]">log</span>
          </div>

          <div className="divide-y divide-[#2a2a2a]">
            {EXPERIENCE.map((item) => (
              <div
                key={`${item.date}-${item.role}`}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 hover:bg-[#141414] transition-colors"
              >
                <div className="md:col-span-2 font-mono text-xs text-[#e05a2b]">{item.date}</div>
                <div className="md:col-span-4">
                  <div className="text-sm font-medium text-white">{item.role}</div>
                  <div className="font-mono text-[11px] text-[#8c8c86] mt-0.5">{item.org}</div>
                </div>
                <div className="md:col-span-4 text-sm text-[#b8b8b2]">{item.note}</div>
                <div className="md:col-span-2 md:text-right font-mono text-[11px] text-[#8c8c86]">
                  {item.span}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Technical Stack Table */}
        <section id="stack" className="border-b border-[#2a2a2a]">
          <div className="flex items-center justify-between border-b border-[#2a2a2a] px-6 py-4 bg-[#141414]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-white">/stack</h2>
            <span className="font-mono text-[11px] text-[#8c8c86]">tools &amp; fundamentals</span>
          </div>

          <div className="divide-y divide-[#2a2a2a]">
            {STACK_ROWS.map((row) => (
              <div
                key={row.group}
                className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 px-6 py-3.5"
              >
                <div className="sm:col-span-3 font-mono text-xs text-[#8c8c86]">{row.group}</div>
                <div className="sm:col-span-9 font-mono text-xs sm:text-[13px] text-[#e8e8e4] leading-relaxed">
                  {row.items}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Resume Strip */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a2a2a] bg-[#141414] px-6 py-5">
          <div>
            <div className="font-mono text-xs text-white">curriculum_vitae_2026.html</div>
            <div className="text-xs text-[#8c8c86] mt-0.5">
              Printable one-page CV covering BTech CSE, internships, and all 3 projects.
            </div>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex items-center gap-1.5 bg-[#e8e8e4] px-4 py-2 font-medium text-[#0e0e0e] hover:bg-white"
            >
              <FileText className="h-3.5 w-3.5" />
              open
            </button>
            <a
              href="/resume.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#2a2a2a] bg-[#0e0e0e] px-4 py-2 text-[#e8e8e4] hover:border-[#e8e8e4]"
            >
              <Printer className="h-3.5 w-3.5" />
              print / pdf
            </a>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 p-6 sm:p-8 md:border-r border-[#2a2a2a] flex flex-col justify-between gap-6">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-white mb-4">
                /contact
              </h2>
              <p className="text-sm leading-relaxed text-[#b8b8b2]">
                Reach out for internships, full-stack work, or project collaborations.
              </p>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              <div>
                <span className="text-[#8c8c86] block text-[10px] uppercase mb-0.5">email</span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="text-white hover:text-[#e05a2b] inline-flex items-center gap-2"
                >
                  {PORTFOLIO.email}
                  {copiedEmail ? <Check className="h-3 w-3 text-[#e05a2b]" /> : <Copy className="h-3 w-3 text-[#8c8c86]" />}
                </button>
              </div>
              <div>
                <span className="text-[#8c8c86] block text-[10px] uppercase mb-0.5">phone</span>
                <a href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`} className="text-white hover:text-[#e05a2b]">
                  {PORTFOLIO.phone}
                </a>
              </div>
              <div>
                <span className="text-[#8c8c86] block text-[10px] uppercase mb-0.5">github</span>
                <a
                  href="https://github.com/aryansawant1012/aryan-sawant-portfolio"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white hover:text-[#e05a2b] inline-flex items-center gap-1"
                >
                  aryansawant1012/aryan-sawant-portfolio
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 border-t md:border-t-0 border-[#2a2a2a] p-6 sm:p-8 bg-[#141414]">
            {sent ? (
              <div className="py-8 font-mono text-xs space-y-3">
                <div className="text-[#e05a2b]">✓ email draft prepared</div>
                <p className="text-[#b8b8b2] font-sans text-sm">
                  Your message is pre-filled for {PORTFOLIO.email}. If your mail client
                  didn&apos;t open automatically, click below.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href={buildMailto()}
                    className="bg-[#e8e8e4] px-4 py-2 font-medium text-[#0e0e0e] hover:bg-white"
                  >
                    open email app
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="border border-[#2a2a2a] px-4 py-2 text-[#e8e8e4] hover:border-[#e8e8e4]"
                  >
                    reset
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="name"
                    className="w-full border border-[#2a2a2a] bg-[#0e0e0e] px-3 py-2.5 font-mono text-xs text-white placeholder:text-[#666] outline-none focus:border-[#e8e8e4]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email"
                    className="w-full border border-[#2a2a2a] bg-[#0e0e0e] px-3 py-2.5 font-mono text-xs text-white placeholder:text-[#666] outline-none focus:border-[#e8e8e4]"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="message..."
                  className="w-full resize-none border border-[#2a2a2a] bg-[#0e0e0e] px-3 py-2.5 font-mono text-xs text-white placeholder:text-[#666] outline-none focus:border-[#e8e8e4]"
                />
                <button
                  type="submit"
                  className="bg-[#e8e8e4] px-5 py-2.5 font-mono text-xs font-medium text-[#0e0e0e] hover:bg-white transition-colors"
                >
                  send message →
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-5 font-mono text-[11px] text-[#8c8c86]">
        <span>aryan sawant · ratnagiri / vadodara</span>
        <span>2026</span>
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
