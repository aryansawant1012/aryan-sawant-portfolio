export interface Project {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  description: string;
  role: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  stack: string[];
  accent: string;
  gradient: string;
  demoUrl?: string;
  demoLabel?: string;
  demoNote?: string;
  runCommand?: string;
  screenshots?: { src: string; caption: string }[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface Capability {
  index: string;
  title: string;
  description: string;
  tags: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  details: string;
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  note: string;
}

export const PORTFOLIO = {
  brand: 'ARYAN SAWANT',
  name: 'Aryan Sawant',
  role: 'BTech Computer Science & Engineering Student',
  university: 'Parul University, Gujarat',
  semester: 'Semester 7',
  location: 'Ratnagiri, Maharashtra, India',
  timezone: 'IST / UTC+5:30',
  email: 'aryansawant192@gmail.com',
  phone: '+91 7709080011',
  availability: 'BTech CSE (Sem 7) · Open for Roles & Research — 2026',
  socials: [
    { label: 'Email', href: 'mailto:aryansawant192@gmail.com' },
    { label: 'Call', href: 'tel:+917709080011' },
  ],
  hero: {
    eyebrow: 'Parul University · BTech CSE · Full-Stack & 3D Web',
    titleLine1: 'Building',
    titleAccent: 'modern',
    titleLine2: 'web & AI apps.',
    subtitle:
      'I’m Aryan Sawant, a Computer Science student building full-stack platforms, 3D interactive web apps, and desktop AI assistants — aiming for higher studies and research in Japan.',
  },
  projects: [
    {
      id: 'skillswap-platform',
      index: '01',
      title: 'SkillSwap India',
      category: 'Full-Stack + FastAPI AI',
      year: '2025–26',
      summary:
        'AI-powered peer-to-peer skill exchange platform with credit wallet, mentor matching, and live sessions.',
      description:
        'Full-stack monorepo combining a React/TypeScript frontend, Node.js/Express REST & Socket.io backend with MongoDB, and a Python FastAPI AI microservice for skill matching, gap analysis, roadmap generation, moderation, and SkillBot chat.',
      role: 'Full-Stack & AI Engineer',
      highlights: [
        'Credit-based peer learning economy with bookings, wallet ledger, ratings & penalties',
        'Python FastAPI AI service: matcher, gap analyzer, roadmap builder & SkillBot',
        'Secured authentication with JWT, bcrypt, Firebase & Socket.io real-time updates',
        'Includes interactive client demo and captured production dashboard screenshots',
      ],
      metrics: [
        { label: 'Frontend', value: 'React 18' },
        { label: 'AI Layer', value: 'FastAPI' },
        { label: 'Auth', value: 'JWT' },
      ],
      stack: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'FastAPI', 'Socket.io', 'JWT'],
      accent: '#22d3ee',
      gradient: 'from-cyan-500/25 via-sky-500/15 to-indigo-500/20',
      demoUrl: '/demos/skillswap/index.html',
      demoLabel: 'Launch App',
      demoNote: 'Running the built SkillSwap React client. For full backend + AI APIs, run start-all.js in projects/jod.',
      runCommand: 'cd "projects/jod" && npm start',
      screenshots: [
        { src: '/demos/skillswap/snaps/Fig_4_9_User_Dashboard.png', caption: 'User Dashboard' },
        { src: '/demos/skillswap/snaps/Fig_4_10_Session_Management_Interface.png', caption: 'Session Management' },
        { src: '/demos/skillswap/snaps/Fig_4_11_Mentor_Dashboard.png', caption: 'Mentor Dashboard' },
        { src: '/demos/skillswap/snaps/Fig_4_12_Credit_Transaction_Interface.png', caption: 'Credit Transactions' },
      ],
    },
    {
      id: 'second-brain-vault',
      index: '02',
      title: 'Second Brain Vault',
      category: '3D Floating Island App',
      year: '2026',
      summary:
        'Local-first 3D floating island second brain with 6 switchable worlds, tasks, habits, notes & private safe.',
      description:
        'Interactive Three.js workspace turning personal knowledge management into a living 3D floating island. Features 6 switchable worlds (Study, Zen Sakura, Sky Observatory, Lighthouse, Oasis Pyramid, Crystal Glacier), day/night cosmic toggle, encrypted private safe, and weekly reports backed by localStorage or SQLite.',
      role: 'Creator & 3D Web Developer',
      highlights: [
        '6 switchable 3D island worlds with matched atmospheric particles & lighting',
        'Daily tasks, reflections, habits matrix, notes library & AES-256-GCM safe',
        'Multi-vault support with camera presets (Room, Island, Mind Map) & Ctrl+K search',
        'Runs fully live right here in browser using offline localStorage mode',
      ],
      metrics: [
        { label: 'Worlds', value: '6 Islands' },
        { label: 'Security', value: 'AES-256' },
        { label: 'Storage', value: 'SQLite' },
      ],
      stack: ['JavaScript', 'Three.js', 'WebGL', 'HTML/CSS', 'Python SQLite'],
      accent: '#38bdf8',
      gradient: 'from-sky-500/25 via-cyan-400/15 to-emerald-500/20',
      demoUrl: '/demos/second-brain/index.html',
      demoLabel: 'Launch 3D Island',
      demoNote: 'Fully interactive 3D Floating Island Vault running live in-browser (localStorage mode).',
      runCommand: 'cd "projects/New folder (5)" && python server.py',
    },
    {
      id: 'project-starlight',
      index: '03',
      title: 'Project Starlight v5',
      category: 'AI Desktop Voice Assistant',
      year: '2026',
      summary:
        'Blue-glass Windows AI assistant with offline Vosk speech, GPU Chatterbox TTS & OpenUltron safety layer.',
      description:
        'Privacy-focused Windows desktop assistant featuring a translucent blue-glass HUD, offline English speech recognition (Vosk), optional speaker verification, local GPU-accelerated Chatterbox TTS (CUDA 12.8 on RTX 5050), live weather, web search, dynamic app launching, and automated secret redaction.',
      role: 'Creator & Systems Engineer',
      highlights: [
        'Offline Vosk speech recognition, speaker verification & Ctrl+Alt+S global hotkey',
        'Chatterbox AI GPU TTS (turbo/nano/multilingual Hinglish) with SAPI5 fallback',
        'OpenUltron safety module redacting API keys, OTPs, passwords & card numbers',
        'Try the self-contained Starlight 05 Blue Glass HUD interactive demo right here',
      ],
      metrics: [
        { label: 'Voice', value: 'Vosk' },
        { label: 'TTS GPU', value: 'CUDA 12.8' },
        { label: 'Safety', value: 'Redaction' },
      ],
      stack: ['Python 3.11', 'Vosk', 'Chatterbox TTS', 'PyTorch', 'Ollama', 'DDGS'],
      accent: '#818cf8',
      gradient: 'from-indigo-500/25 via-cyan-500/15 to-blue-500/20',
      demoUrl: '/demos/starlight/index.html',
      demoLabel: 'Launch HUD Demo',
      demoNote: 'Interactive Starlight 5.5 HUD simulation with live timer, routines, animated core, system monitor & command bar.',
      runCommand: 'cd "projects/Starlight-Windows-v5" && Start.bat',
      screenshots: [
        { src: '/demos/starlight/starlight_hud.jpg', caption: 'Starlight 5.5 3D HUD' },
        { src: '/demos/starlight/core400.png', caption: 'Blue Glass HUD Core' },
        { src: '/demos/starlight/core_starlight.png', caption: 'Starlight Orbit Core' },
        { src: '/demos/starlight/core_amber.png', caption: 'Amber Energy Core' },
      ],
    },
  ] as Project[],
  capabilities: [
    {
      index: '01',
      title: 'Languages & Core CS',
      description:
        'Strong foundation in DSA, OOP, DBMS, Operating Systems, Computer Networks, Automata, and Compiler Design.',
      tags: ['Java', 'Python', 'C++', 'TypeScript'],
    },
    {
      index: '02',
      title: 'Full-Stack Web (MEAN / MERN)',
      description:
        'End-to-end applications with Angular, React.js, Node.js, Express.js, REST APIs, real-time Socket.io, and MySQL/MongoDB.',
      tags: ['React.js', 'Angular', 'Node.js', 'MongoDB'],
    },
    {
      index: '03',
      title: 'Auth & Systems Design',
      description:
        'JWT/bcrypt authentication flows, REST API architecture, automated secret redaction, and clean ER/DFD/UML documentation.',
      tags: ['JWT', 'bcrypt', 'REST APIs', 'ER / DFD'],
    },
    {
      index: '04',
      title: 'Experience & Education',
      description:
        'Junior Engineer Intern at VIANKS Technology (2026) & System Support Intern at Parul University (2024). BTech CSE (Sem 7), aiming for research in Japan.',
      tags: ['Parul Univ', 'Sem 7', 'Japan Research', 'Git / GitHub'],
    },
  ] as Capability[],
  experience: [
    {
      period: 'May – Jun 2026',
      role: 'Junior Engineer Intern',
      org: 'VIANKS TECHNOLOGY',
      details: 'Practical exposure to technical engineering and software-related tasks.',
    },
    {
      period: 'Jul – Nov 2024',
      role: 'Lab Technician / System Support Intern',
      org: 'Parul University – System Support Cell',
      details: 'Four-month internship in laboratory, system support, and academic infrastructure.',
    },
  ] as ExperienceItem[],
  education: [
    {
      period: '2023 – Present',
      degree: 'BTech, Computer Science & Engineering',
      institution: 'Parul University, Gujarat, India',
      note: 'Current: Semester 7',
    },
    {
      period: '2022 – 2023',
      degree: 'Higher Secondary Certificate (12th)',
      institution: 'Navariman High School, CBSE Board',
      note: '60%',
    },
    {
      period: '2011 – 2022',
      degree: 'Secondary School Certificate (10th)',
      institution: 'Sacred Heart Convent High School, Maharashtra Board',
      note: '68%',
    },
  ] as EducationItem[],
  marquee: [
    'SKILLSWAP',
    'SECOND BRAIN 3D',
    'PROJECT STARLIGHT',
    'REACT.JS',
    'THREE.JS',
    'NODE.JS',
    'FASTAPI',
    'PYTHON',
    'TYPESCRIPT',
    'MONGODB',
  ],
};

export const SCENES = [
  { id: 'intro', index: '01', label: 'Profile' },
  { id: 'work', index: '02', label: 'Live Projects' },
  { id: 'craft', index: '03', label: 'Skills & Path' },
  { id: 'contact', index: '04', label: 'Contact' },
] as const;
