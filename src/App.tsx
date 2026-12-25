import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  Phone,
  Play,
  Printer,
} from 'lucide-react';
import { PORTFOLIO, type Project } from './data/portfolio';
import { ProjectDrawer } from './components/ProjectDrawer';
import { DemoModal } from './components/DemoModal';
import { ResumeModal } from './components/ResumeModal';

const SKILLS = [
  {
    group: 'Languages',
    items: ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript'],
  },
  {
    group: 'Web Development',
    items: ['HTML / CSS', 'React.js', 'Angular', 'Node.js', 'Express.js', 'Tailwind CSS'],
  },
  {
    group: 'Databases & APIs',
    items: ['MongoDB', 'MySQL', 'SQLite', 'REST APIs', 'FastAPI', 'Socket.io'],
  },
  {
    group: 'Tools & CS Basics',
    items: ['Git / GitHub', 'JWT / bcrypt', 'Three.js', 'DSA', 'OOP', 'DBMS', 'OS', 'Networks'],
  },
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
    <div className="min-h-screen w-full bg-[#fafaf8] text-[#18181b]">
      {/* Clean Header */}
      <header className="sticky top-0 z-40 border-b border-[#e5e5e0] bg-[#fafaf8]/95">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#top" className="text-sm sm:text-base font-semibold tracking-tight text-zinc-900 shrink-0">
            Aryan Sawant
          </a>

          <nav className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm text-zinc-600">
            <a href="#projects" className="hover:text-zinc-950 transition-colors">
              Projects
            </a>
            <a href="#experience" className="hover:text-zinc-950 transition-colors hidden sm:inline">
              Experience
            </a>
            <a href="#skills" className="hover:text-zinc-950 transition-colors">
              Skills
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="hover:text-zinc-950 transition-colors"
            >
              Resume
            </button>
            <a href="#contact" className="hover:text-blue-600 font-medium text-zinc-900 transition-colors">
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Hero */}
        <section className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 py-12 sm:py-16 border-b border-[#e5e5e0]">
          <div className="md:col-span-8 space-y-5">
            <p className="font-mono text-xs text-blue-600">
              BTech CSE (Sem 7) · Parul University, Gujarat
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 leading-[1.1]">
              Hi, I&apos;m Aryan. I build web apps and desktop tools.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-zinc-600">
              I&apos;m a Computer Science student from Ratnagiri working mostly with
              React, Node.js, Angular, MongoDB, and Python. I like building practical
              projects from scratch and I&apos;m planning to pursue higher studies in Japan.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
              >
                See my projects
              </a>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 hover:border-zinc-500 transition-colors"
              >
                <FileText className="h-4 w-4" />
                View resume
              </button>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2.5 text-sm text-zinc-600 hover:text-zinc-950 transition-colors"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-blue-600" />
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

          <div className="md:col-span-4 flex md:justify-end">
            <img
              src="/avatar.jpg?v=aryan3d"
              alt="Aryan Sawant avatar"
              className="h-56 w-56 sm:h-64 sm:w-64 rounded-2xl border border-[#e5e5e0] object-cover object-[50%_20%] bg-[#18181b] shadow-sm"
            />
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="py-12 sm:py-14 border-b border-[#e5e5e0]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950">Projects</h2>
              <p className="text-sm text-zinc-600 mt-1">
                Interactive demos and snapshots from things I&apos;ve built.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PORTFOLIO.projects.map((project) => {
              const previewImg = project.screenshots?.[0]?.src;
              return (
                <article
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className="group flex flex-col cursor-pointer overflow-hidden rounded-xl border border-[#e5e5e0] bg-white transition hover:border-zinc-400"
                >
                  {previewImg ? (
                    <div className="h-44 w-full overflow-hidden border-b border-[#e5e5e0] bg-zinc-100">
                      <img
                        src={previewImg}
                        alt={`${project.title} preview`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-44 w-full flex-col justify-between border-b border-[#e5e5e0] bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white">
                      <span className="font-mono text-[11px] text-slate-300">
                        3D Web App · 6 Island Themes
                      </span>
                      <div>
                        <div className="text-lg font-semibold">Floating Island Vault</div>
                        <div className="text-xs text-slate-300 mt-1">
                          Tasks · Notes · Habits · Encrypted Safe
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                      <span>{project.category}</span>
                      <span className="font-mono">{project.year}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-950">{project.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {project.summary}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-zinc-500">
                      {project.stack.slice(0, 4).join(' · ')}
                    </p>

                    <div className="mt-auto pt-5 flex items-center gap-2">
                      {project.demoUrl && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDemoProject(project);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Open Demo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(project);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-500 transition-colors"
                      >
                        Details
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Skills (Clean Human Grid — no physics balls) */}
        <section id="skills" className="py-12 sm:py-14 border-b border-[#e5e5e0]">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 mb-2">Skills</h2>
          <p className="text-sm text-zinc-600 mb-7">
            Languages, frameworks, and CS fundamentals I use regularly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SKILLS.map((group) => (
              <div
                key={group.group}
                className="rounded-xl border border-[#e5e5e0] bg-white p-5"
              >
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">{group.group}</h3>
                <ul className="space-y-1.5 text-sm text-zinc-600">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Experience & Education */}
        <section id="experience" className="py-12 sm:py-14 border-b border-[#e5e5e0]">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 mb-7">
            Experience &amp; Education
          </h2>

          <div className="divide-y divide-[#e5e5e0] rounded-xl border border-[#e5e5e0] bg-white">
            {EXPERIENCE.map((item) => (
              <div
                key={`${item.year}-${item.title}`}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 p-5"
              >
                <div className="md:col-span-2 font-mono text-xs text-blue-600 font-medium">
                  {item.year}
                </div>
                <div className="md:col-span-4">
                  <div className="text-sm font-semibold text-zinc-900">{item.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{item.place}</div>
                </div>
                <div className="md:col-span-4 text-sm text-zinc-600">{item.text}</div>
                <div className="md:col-span-2 md:text-right font-mono text-xs text-zinc-500">
                  {item.period}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Resume Strip */}
        <section className="py-10 border-b border-[#e5e5e0]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#e5e5e0] bg-white p-6">
            <div>
              <h2 className="text-lg font-semibold text-zinc-950">Resume</h2>
              <p className="text-sm text-zinc-600 mt-0.5">
                One-page CV covering education, internships, skills, and projects.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
              >
                <FileText className="h-4 w-4" />
                Open Resume
              </button>
              <a
                href="/resume.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-500 transition-colors"
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </a>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="grid grid-cols-1 md:grid-cols-12 gap-8 py-12 sm:py-14">
          <div className="md:col-span-5 space-y-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950">Get in touch</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Open to internships, full-stack projects, and connecting with people in tech.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-zinc-700">
                <Mail className="h-4 w-4 text-zinc-500" />
                <button type="button" onClick={copyEmail} className="hover:text-blue-600">
                  {PORTFOLIO.email}
                </button>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-700">
                <Phone className="h-4 w-4 text-zinc-500" />
                <a href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`} className="hover:text-blue-600">
                  {PORTFOLIO.phone}
                </a>
              </div>
              <div className="pt-1">
                <a
                  href="https://github.com/aryansawant1012/aryan-sawant-portfolio"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
                >
                  GitHub Repository
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="rounded-xl border border-[#e5e5e0] bg-white p-6">
              {sent ? (
                <div className="space-y-3 py-6 text-center">
                  <div className="text-base font-semibold text-zinc-950">
                    Your email draft is ready
                  </div>
                  <p className="text-sm text-zinc-600">
                    Pre-filled for <span className="font-medium text-zinc-900">{PORTFOLIO.email}</span>.
                    If your email app didn&apos;t open automatically, click below.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <a
                      href={buildMailto()}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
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
                      className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-500"
                    >
                      Write another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-zinc-700">Name</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-zinc-700">Email</span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-zinc-700">Message</span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-600"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e5e0] py-6">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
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
