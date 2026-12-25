import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Copy, Check, Phone, Send } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export function ContactScene() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('Software Internship / Role');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const scopes = [
    'Software Internship / Role',
    'Full-Stack Project',
    'Research Collaboration',
    'Higher Studies / Japan',
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col justify-center px-6 sm:px-10 lg:px-12 py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left copy framing the floating 3D bot */}
        <div className="lg:col-span-5 text-white">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400 mb-3">
            04 / Get In Touch
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-white">
            Let&apos;s connect &amp; build{' '}
            <span className="text-accent">what&apos;s next.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300 max-w-md">
            Interested in software engineering roles, full-stack MEAN/MERN projects,
            cybersecurity &amp; AI research collaborations, and graduate study opportunities
            in Japan.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-start gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group inline-flex items-center gap-2.5 rounded-full border border-slate-700 bg-slate-900/75 px-4 py-2.5 text-sm text-white backdrop-blur-md transition hover:border-cyan-400/70"
            >
              <span className="font-mono text-xs">{PORTFOLIO.email}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-slate-400 group-hover:text-cyan-300" />
              )}
            </button>

            <a
              href={`tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/75 px-4 py-2.5 text-xs font-mono text-slate-200 backdrop-blur-md transition hover:border-cyan-400/70"
            >
              <Phone className="h-3.5 w-3.5 text-cyan-400" />
              {PORTFOLIO.phone}
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-5">
            {PORTFOLIO.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="group inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-slate-300 transition hover:text-cyan-300"
              >
                {social.label}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        </div>

        {/* Right high-contrast frosted contact form */}
        <div className="lg:col-span-7">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-9 text-white">
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/40">
                  <CheckCircle2 className="h-7 w-7 text-emerald-400" />
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight">
                  Message received
                </h3>
                <p className="mt-2 max-w-sm text-sm sm:text-base text-slate-300">
                  Thanks, {name}. I&apos;ve captured your note regarding{' '}
                  <span className="text-cyan-300">{scope}</span> and will reply to{' '}
                  <span className="text-white">{email}</span> soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="mt-7 rounded-full border border-slate-600 px-5 py-2.5 text-xs font-mono uppercase tracking-[0.14em] text-slate-200 transition hover:border-cyan-400 hover:text-white"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="mb-2 block font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                      Your Name
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Recruiter / Collaborator Name"
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm sm:text-[15px] text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm sm:text-[15px] text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400"
                    />
                  </label>
                </div>

                <div>
                  <span className="mb-2 block font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                    Inquiry Topic
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {scopes.map((item) => {
                      const active = scope === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setScope(item)}
                          className={`rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-medium transition border ${
                            active
                              ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                              : 'border-slate-700 bg-slate-950/50 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block">
                  <span className="mb-2 block font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                    Message
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share role details, project goals, or research collaboration ideas..."
                    className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm sm:text-[15px] text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="font-mono text-xs text-slate-400">
                    {PORTFOLIO.location} · {PORTFOLIO.timezone}
                  </span>
                  <button
                    type="submit"
                    className="group inline-flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Send Message
                    <Send className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
