// All portfolio content lives here. Edit this file to update the site.

export const SITE_URL = 'https://favouruko.netlify.app'; // change to your real domain before launch

export const profile = {
  name: 'Favour Chijioke M. Uko',
  fullName: 'Favour Chijioke Michael Uko',
  short: 'Favour Uko',
  initials: 'FU',
  roles: ['Software engineer', 'Pharmacist', 'Fashion designer', 'Writer'],
  location: 'Lagos, Nigeria',
  bio: [
    'I build AI and backend systems where being right matters. I trained as a pharmacist, so I understand the science behind the data as well as the code.',
    'My main project, DrugBox, exists because developing a medicine is slow and expensive, and many candidates fail late for reasons that could have been spotted early: the drug will not dissolve well, the body will not absorb it, or the tablet will not stay stable. Give DrugBox a drug name or structure and it predicts how the body will absorb and process it, simulates how a tablet would dissolve and hold up over time, and shows its working. It runs on reference data and is checked against published figures for marketed drugs, so a scientist can trust the numbers before committing to the lab.',
    'I also create interactive 3D websites for businesses, design streetwear, write essays and fiction, and co-founded Longevity Wellness, a health education platform.',
  ],
  photo: '/img/me-1.webp',
  photoAlt: 'Favour smiling, in black and white',
  photo2: '/img/me-2.webp',
  photo2Alt: 'Favour in a navy beanie, smiling',
  email: 'ukofavourchijioke07@yahoo.com',
  phone: '+234 903 481 2418',
  phoneHref: '+2349034812418',
  links: {
    github: 'https://github.com/michaelpapi',
    linkedin: 'https://www.linkedin.com/in/favour-chijioke-uko-23ab94191',
    twitter: 'https://x.com/michaelx_tdp',
    blog: 'https://complexmike.wordpress.com/',
  },
};

export type RoomId = 'software' | 'design' | 'pharmacy' | 'writing' | 'ventures' | 'hobbies';

export interface Room {
  id: RoomId;
  name: string;
  color: string;
  object: string; // what it is in the studio
  line: string;
  title: string; // <title> and share preview
  description: string; // share preview text
  lede: string; // first line under the section heading
}

export const rooms: Room[] = [
  {
    id: 'writing',
    name: 'Writing',
    color: '#c7a6ff',
    object: 'the bookshelf',
    line: 'Essays, short fiction, technical writing and ghostwriting',
    title: 'Writing',
    description: 'Essays and short fiction from Michael’s Pen, technical writing at AddBabbage, and more than five years of ghostwriting for clients.',
    lede: 'I write essays on faith, work and Nigerian life, short fiction, and technical pieces about building software. For more than five years I have also ghostwritten for clients who needed a clear voice on the page.',
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy',
    color: '#34c88a',
    object: 'the medicine cabinet',
    line: 'Hospital pharmacy practice and clinical experience',
    title: 'Pharmacy practice',
    description: 'A pharmacist by training, with hospital experience in insurance-funded care, oncology and compounding, now applied to healthcare software.',
    lede: 'I am a pharmacist by training. I have worked on the hospital floor, in dispensing, oncology and the compounding lab, and I bring that clinical judgement into the healthcare software I build.',
  },
  {
    id: 'ventures',
    name: 'Ventures',
    color: '#a5d86a',
    object: 'the tree and the blocks',
    line: 'Longevity Wellness, Stackd and a creative agency',
    title: 'Ventures',
    description: 'Co-founder of Longevity Wellness, a health education platform, and builder of Stackd, a home for young engineers and creatives.',
    lede: 'The communities and companies I am building: a health education platform, a place for young builders to be seen, and a creative agency.',
  },
  {
    id: 'software',
    name: 'Software',
    color: '#7b96ff',
    object: 'the desk',
    line: 'AI and backend systems, healthcare software and 3D websites',
    title: 'Software engineering',
    description: 'Python AI and backend engineer. DrugBox, a drug discovery platform, Listi, an AI shopping assistant, and interactive 3D websites for businesses.',
    lede: 'I build AI and backend systems in Python for work where the answer has to be right, with a focus on healthcare and drug discovery. I also design and build interactive 3D websites that give a business a storefront people remember.',
  },
  {
    id: 'design',
    name: 'Design',
    color: '#ff6f91',
    object: 'the clothes rail',
    line: 'Streetwear collections, graphics and creative direction',
    title: 'Fashion and graphic design',
    description: 'Streetwear and graphic tees for Misguided Yutes, the Outworld line and more, plus creative direction and online stores.',
    lede: 'I design streetwear and the world around it: the graphics, the lookbook, the store and the launch. From first sketch to drop day, I shape how a collection looks and how it is sold.',
  },
  {
    id: 'hobbies',
    name: 'Hobbies',
    color: '#ffa552',
    object: 'the rug',
    line: 'Chess, reading, basketball, games and one very relaxed cat',
    title: 'Interests',
    description: 'Chess, reading, basketball, video games and a cat.',
    lede: 'What keeps me sharp when I am away from the keyboard.',
  },
];

export const roomById = (id: RoomId) => rooms.find((r) => r.id === id)!;

/* ------------------------------------------------------------------ */
/* Software                                                             */
/* ------------------------------------------------------------------ */

export type Status = 'live' | 'demo' | 'code' | 'demo-soon' | 'private';

export const statusLabel: Record<Status, string> = {
  live: 'Live',
  demo: 'Live demo',
  code: 'Code on GitHub',
  'demo-soon': 'Demo coming soon',
  private: 'Private code',
};

export interface Project {
  slug: string;
  name: string;
  kind: string;
  status: Status[];
  summary: string;
  story?: string[]; // a few paragraphs on what it is and why it exists
  features?: { title: string; text: string }[]; // what a visitor can do with it
  highlights: string[]; // how it is built
  stack: string[];
  repo?: string;
  live?: string;
  featured?: boolean;
  page?: boolean; // has its own shareable page
}

export const projects: Project[] = [
  {
    slug: 'drugbox',
    name: 'DrugBox',
    kind: 'Drug discovery and simulation platform',
    status: ['demo', 'private'],
    live: 'https://drugbox-mvp.netlify.app/',
    featured: true,
    page: true,
    summary:
      'DrugBox helps scientists find out, before they spend months in the lab, whether a drug is likely to work as a medicine. Enter a drug name or structure, and it predicts how the body will handle the drug, how fast a tablet made from it would dissolve, and how long that tablet would last.',
    story: [
      'The problem: developing a medicine is slow and expensive, and many candidates fail late for reasons that were visible earlier. The drug does not dissolve well, the body does not absorb it, or the tablet breaks down on the shelf. The checks that would have caught this are spread across separate tools, papers and spreadsheets.',
      'What DrugBox does: it brings those checks into one place. It gathers what is known about a drug, predicts how the body will absorb and process it, compares it with similar drugs, and simulates the tablet. Every result shows how it was worked out and how certain it is.',
      'Why it can be trusted: I built it as a pharmacist would want it. Values for approved drugs, such as half-life, come from reference lookups and not from guesses, and I have checked the platform against published figures for marketed drugs.',
    ],
    features: [
      { title: 'Look up any drug', text: 'Type a name or paste a structure. DrugBox collects its properties, how it carries charge at different acidity levels and how well it dissolves, and cross-checks them against PubChem and ChEMBL.' },
      { title: 'Predict how the body handles it', text: 'Estimates absorption, distribution, metabolism, excretion and toxicity (ADMET), with a simple plot that shows whether a drug is likely to be absorbed from the gut or to reach the brain.' },
      { title: 'Compare with similar drugs', text: 'Group drugs by shared core structure and structural fingerprint, and compare a new candidate with drugs you already know, including a library of your own.' },
      { title: 'Simulate the tablet', text: 'Model how fast a tablet dissolves, how a formulation behaves and how long it stays stable, with a range of likely outcomes and a check on whether lab testing could be waived (a BCS biowaiver).' },
      { title: 'Handle combination products', text: 'Medicines that combine two or more ingredients, such as amlodipine and telmisartan, are split into their parts, and each part goes through the same checks.' },
      { title: 'Ask in plain language', text: 'A built-in assistant answers questions about your results using drug reference sources (PubChem and DailyMed), and asks for your go-ahead before it runs any analysis.' },
    ],
    highlights: [
      'Layered FastAPI backend (routers, services, repositories) with async SQLAlchemy, PostgreSQL, explicit transaction control, Pydantic v2 and Alembic migrations.',
      'Next.js and TypeScript frontend with a predictions dashboard, molecular profile, ADMET, scaffold and fingerprint comparison, and D3 charts.',
      'LangGraph agent on a FastAPI WebSocket, with RAG over a pgvector knowledge base, web search, tool calls against project results and a human-in-the-loop confirmation gate.',
      'Literature-based accuracy audits across marketed drugs, which traced and fixed correctness bugs in units, solubility corrections and ionisation handling.',
      'Containerised with Docker: backend and frontend images, Postgres, Redis and a Celery worker, with Cloudflare R2 object storage.',
    ],
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'RDKit', 'LangGraph', 'Celery', 'Next.js', 'TypeScript', 'D3', 'Docker'],
  },
  {
    slug: 'listi',
    name: 'Listi',
    kind: 'Shopping expense tracker with AI agents',
    status: ['demo', 'private'],
    live: 'https://listi-buy.netlify.app/',
    featured: true,
    page: true,
    summary:
      'Listi helps shoppers in Nigeria plan a market trip, track what they actually spend and see where impulse buying creeps in. Two AI agents, a Shopping Copilot and a Nutritionist, build lists and meal plans from a simple chat.',
    story: [
      'It started with a question I had about my own money: where does it actually go? Listi turns that into a routine. You plan the trip, shop, then reconcile what you paid against what you planned, and the app shows the gap.',
      'I built the whole backend from scratch and added the agents for Google’s All Things Agentic hackathon. They are not a gimmick bolted on the side: the Copilot works with your real lists and spending history, and the Nutritionist turns your goals into a meal plan that arrives as a notification when it is ready.',
    ],
    features: [
      { title: 'Plan the trip', text: 'Build a shopping list with prices and a budget, then work through it as you shop.' },
      { title: 'Reconcile the invoice', text: 'Compare what you planned with what you actually paid, and see the difference.' },
      { title: 'Spot impulse buys', text: 'Analytics show which purchases were never on your list, and where your money really goes.' },
      { title: 'Shopping Copilot', text: 'Ask it to plan groceries for the week or tell you how much you have spent this month, and it works from your own data.' },
      { title: 'Nutritionist', text: 'Ask for a high-protein meal plan. It builds the plan in the background and notifies you when it is ready.' },
      { title: 'Stay on track', text: 'Earn XP for good habits and see where you rank on the leaderboard.' },
    ],
    highlights: [
      'FastAPI backend built from scratch with async SQLAlchemy, PostgreSQL, Celery, Redis and Brevo email.',
      'Hybrid cookie and Bearer JWT auth, with device-tracked refresh tokens and database-backed OTP.',
      'A shopping list state machine, invoice reconciliation, impulse-buy analytics with pandas, and an XP and leaderboard system.',
      'Two Google ADK agents routed by an orchestrator and streamed token by token over WebSocket.',
      'Next.js (App Router, TypeScript, Tailwind) frontend, and a Docker setup behind nginx.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Celery', 'Redis', 'Google ADK', 'Next.js', 'Docker'],
  },
  {
    slug: 'medtrack',
    name: 'MedTrack',
    kind: 'Dispensary management with an AI pharmacist',
    status: ['code'],
    page: true,
    repo: 'https://github.com/michaelpapi/MedTrack',
    summary:
      'A dispensary management system with a built-in AI pharmacist. It tracks medication stock and staff, reports performance, and answers everyday pharmaceutical questions using retrieval over trusted sources.',
    highlights: [
      'Multi-domain RAG that answers questions across dosage forms, drug interactions and clinical FAQs.',
      'A LLaMA-based router classifies each question and sends it to the matching vector store.',
      'Live web search (Tavily) brings in current drug information, regulatory updates and safety data.',
      'Inventory with expiry monitoring and low-stock alerts, role-based access, and an admin KPI dashboard.',
    ],
    stack: ['Python', 'FastAPI', 'LLaMA', 'RAG', 'Vector DB', 'TypeScript', 'Docker', 'Nginx'],
  },
  {
    slug: 'yapa',
    name: 'Yapa',
    kind: 'E-commerce web application',
    status: ['code'],
    page: true,
    repo: 'https://github.com/michaelpapi/Yapa',
    summary:
      'A complete online shop built with Django: catalogue, cart, orders, Stripe payments, coupons and product recommendations.',
    highlights: [
      'Session-based cart, order workflow and an extended Django admin with CSV export.',
      'Stripe payments with webhooks that update order status, and coupons that carry into checkout.',
      'Background tasks with Celery and RabbitMQ, monitored with Flower; PDF invoices with WeasyPrint.',
      'Product recommendations powered by Redis, and multi-language support.',
    ],
    stack: ['Python', 'Django', 'Celery', 'RabbitMQ', 'Redis', 'Stripe'],
  },
  {
    slug: 'pharmasafe-8',
    name: 'PharmaSafe-8',
    kind: 'LLM evaluation benchmark for clinical pharmacy',
    status: [],
    page: true,
    summary:
      'A benchmark of eight clinical decision cases, each with a rubric and a check for critical errors, that compares how Groq- and Gemini-hosted models handle real dispensing decisions.',
    highlights: [
      'Every expected answer checked against product labels (SmPCs) and guidance by a pharmacist.',
      'An LLM judge grades each answer; I reviewed the judgements by hand and flagged unsafe ones it missed.',
      'Small, finishable design: a runner script and a JSON task file.',
    ],
    stack: ['Python', 'Groq', 'Gemini', 'LLM evaluation'],
  },
  {
    slug: 'mes-analytics',
    name: 'MES Analytics',
    kind: 'Manufacturing analytics and predictive maintenance',
    status: ['code'],
    page: true,
    repo: 'https://github.com/michaelpapi/MES-Analytics',
    summary:
      'A manufacturing analytics and predictive maintenance platform: a data warehouse, ETL pipelines and an analytics API that serves factory KPIs.',
    highlights: [
      'Docker-based ETL with Apache Airflow feeding two PostgreSQL databases.',
      'FastAPI analytics API with Redis-cached KPI scorecards and materialized views.',
      'Predictive maintenance models with scikit-learn and a Streamlit dashboard.',
    ],
    stack: ['Python', 'FastAPI', 'Airflow', 'PostgreSQL', 'Redis', 'scikit-learn', 'Streamlit', 'Docker'],
  },
  {
    slug: 'resume-optimizer',
    name: 'Resume Optimizer',
    kind: 'LangChain and LangGraph workflow',
    status: ['code'],
    repo: 'https://github.com/michaelpapi/LANGCHAIN-LANGGRAPH-RESUME-OPTIMIZER',
    summary: 'A resume optimisation workflow built with LangChain and LangGraph.',
    highlights: [],
    stack: ['Python', 'LangChain', 'LangGraph'],
  },
  {
    slug: 'swc-football',
    name: 'SWC football data',
    kind: 'Data pipeline, API and app',
    status: ['code'],
    repo: 'https://github.com/michaelpapi/swc-airflow-pipeline',
    summary: 'A football data pipeline orchestrated with Airflow, with an API and an app on top.',
    highlights: [],
    stack: ['Python', 'Airflow', 'FastAPI'],
  },
];

export const liveSites = [
  {
    name: 'Mike’s Sneaks',
    url: 'https://mike-sneakes.netlify.app',
    img: '/img/sites/sneaks.webp',
    line: 'Sneaker store with a 3D shoe arc, a pair wall and WhatsApp orders.',
  },
  {
    name: 'Tia’s Hair Place',
    url: 'https://tiashairplace.netlify.app',
    img: '/img/sites/tia.webp',
    line: 'A wig shop laid out like a fashion magazine, with a 3D salon shelf.',
  },
  {
    name: 'Scents by Rhem',
    url: 'https://scentsbyrhem.netlify.app',
    img: '/img/sites/scents.webp',
    line: 'Perfume bottles that float in 3D; tap one and it steps forward.',
  },
  {
    name: 'Misguided Yutes',
    url: 'https://mgy-store.netlify.app',
    img: '/img/sites/mgy.webp',
    line: 'Streetwear drop with a countdown gate, lookbook and shop.',
  },
  {
    name: 'Rain G’s Place',
    url: 'https://raing.netlify.app',
    img: '/img/sites/raing.webp',
    line: 'Barber and beauty studio with a ribbon-cutting intro and bookings.',
  },
  {
    name: 'Lowkey Cutz',
    url: 'https://lowkey-cutz.netlify.app',
    img: '/img/sites/lowkey.webp',
    line: 'Home-service barber: pick styles, pick a time, confirm on WhatsApp.',
  },
  {
    name: 'Bukky Bakes',
    url: 'https://bukkybakes.netlify.app',
    img: '/img/sites/bukky.webp',
    line: 'Bakery menu with a 3D cake hero and WhatsApp ordering.',
  },
];

export const toolbox = [
  { group: 'Languages and frameworks', items: 'Python, TypeScript, FastAPI, Django, Pydantic v2, SQLAlchemy, Alembic, Celery, Next.js, Astro, Three.js, Tailwind, D3' },
  { group: 'AI and machine learning', items: 'LangChain, LangGraph, RAG with pgvector, LLM tool calling, Google ADK, Hugging Face, scikit-learn, TensorFlow, pandas, NumPy, LLM evaluation' },
  { group: 'Data and infrastructure', items: 'PostgreSQL, Redis, vector databases, Docker, Airflow, AWS S3, Cloudflare R2, REST and WebSocket APIs, Git' },
  { group: 'Scientific', items: 'RDKit, ADMET modelling, cheminformatics, pharmacokinetics, pharmacovigilance, clinical decision support' },
];

/* ------------------------------------------------------------------ */
/* Design                                                               */
/* ------------------------------------------------------------------ */

export interface Piece {
  name: string;
  img: string;
  back?: string;
  note?: string;
}

export const collections: { name: string; about: string; link?: { label: string; url: string }; pieces: Piece[] }[] = [
  {
    name: 'Misguided Yutes',
    about: 'Graphics and garments for the Misguided Yutes streetwear label. I also designed and built their online store.',
    link: { label: 'Visit the MGY store', url: 'https://mgy-store.netlify.app' },
    pieces: [
      { name: 'Masked face tee', img: '/img/designs/mgy-mask-tee-front.webp', back: '/img/designs/mgy-mask-tee-back.webp' },
      { name: 'Wordmark tee', img: '/img/designs/mgy-wordmark-tee.webp' },
      { name: 'Vinyl tee', img: '/img/designs/mgy-vinyl-tee.webp' },
      { name: 'Star joggers', img: '/img/designs/mgy-star-joggers.webp' },
    ],
  },
  {
    name: 'Outworld',
    about: 'Tees built around the Outworld ambigram, where the lettering is part of the artwork.',
    pieces: [
      { name: 'Attack Panic tee', img: '/img/designs/attack-panic-tee-front.webp', back: '/img/designs/attack-panic-tee-back.webp' },
      { name: 'Final Act tee', img: '/img/designs/final-act-tee-front.webp', back: '/img/designs/final-act-tee-back.webp' },
    ],
  },
  {
    name: 'Statement tees',
    about: 'One-off concept graphics built on wordplay, borrowed logos and classical art.',
    pieces: [
      { name: 'See No Evil tee', img: '/img/designs/see-no-evil-front.webp', back: '/img/designs/see-no-evil-back.webp' },
      { name: 'Don’t Do It tee', img: '/img/designs/dont-do-it-front.webp', back: '/img/designs/dont-do-it-back.webp' },
      { name: 'Yaweh: The Fall tee', img: '/img/designs/yaweh-front.webp', back: '/img/designs/yaweh-back.webp' },
      { name: 'Woke Up in Vans tee', img: '/img/designs/vans-front.webp', back: '/img/designs/vans-back.webp' },
    ],
  },
  {
    name: 'Joggers',
    about: 'Joggers with placement prints that run down the leg.',
    pieces: [
      { name: 'Expressions joggers', img: '/img/designs/expressions-joggers.webp' },
      { name: 'J2 joggers', img: '/img/designs/j2-joggers.webp' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Pharmacy                                                             */
/* ------------------------------------------------------------------ */

export const pharmacyRoles = [
  {
    role: 'Registered Pharmacist',
    place: 'University of Uyo Teaching Hospital, Akwa Ibom',
    when: 'Jan 2025 to Nov 2025',
    points: [
      'Managed pharmaceutical services for the National Health Insurance Authority (NHIA) unit, in line with federal standards and medication safety protocols.',
      'Medication reconciliation and therapeutic drug monitoring; identified and resolved drug therapy problems, including contraindications, interactions and adverse reactions.',
      'Gave evidence-based recommendations to multidisciplinary teams from patient histories and clinical data.',
      'Counselled patients on therapy, adherence and adverse reactions, and recommended cost-effective, formulary-aligned alternatives to physicians.',
      'Kept dispensing logs, patient records and adverse event reports to pharmacovigilance requirements, and ran inventory audits to prevent stockouts.',
    ],
  },
  {
    role: 'Intern Pharmacist',
    place: 'University of Port Harcourt Teaching Hospital, Rivers State',
    when: 'Jul 2023 to Jul 2024',
    points: [
      'Rotated through general pharmacy, oncology and the compounding laboratory.',
      'Verified prescriptions for accuracy, appropriateness and contraindications before dispensing.',
      'Prepared sterile and extemporaneous compounds, including chemotherapy agents, using aseptic technique and hazardous-materials safety practice.',
      'Monitored oncology medication storage, preparation and administration during chemotherapy sessions.',
      'Provided drug information consultations, applying pharmacokinetic and pharmacodynamic principles to dosing.',
    ],
  },
];

export const pharmacyIntro = [
  'I qualified as a pharmacist at the University of Nigeria, Nsukka, and went on to work in two university teaching hospitals. I spent time in general dispensing, oncology and the compounding laboratory, and ran the National Health Insurance Authority (NHIA) pharmacy unit at the University of Uyo Teaching Hospital.',
  'That experience is why the healthcare software I build starts from how pharmacy really works: how a prescription is checked, why a dose is changed, what a safe answer looks like and what a stockout costs.',
];

export const pharmacyExpertise = [
  { group: 'Clinical', items: 'Drug therapy problems, medication reconciliation, drug interactions, toxicology and overdose management, evidence-based therapeutics, formulary management' },
  { group: 'Regulatory and quality', items: 'FDA, WHO and NAFDAC guidelines, pharmacovigilance and adverse reaction reporting, GMP and quality control, medication safety protocols' },
  { group: 'Sciences', items: 'Pharmacokinetics and pharmacodynamics, medicinal chemistry and SAR, formulation and drug delivery, pharmaceutical calculations, clinical trial interpretation' },
];

/* ------------------------------------------------------------------ */
/* Writing                                                              */
/* ------------------------------------------------------------------ */

export const posts = [
  { title: 'We need to become Role Models', date: 'Jan 2026', url: 'https://complexmike.wordpress.com/2026/01/11/we-need-to-become-role-models/', note: 'A family of four, a hard economy, and who children learn from.' },
  { title: 'It’s not always goodbye, but see you again', date: 'Nov 2025', url: 'https://complexmike.wordpress.com/2025/11/13/830/', note: 'Packing up after a year’s posting in Uyo.' },
  { title: 'When you die, what would you be remembered for', date: 'Jul 2025', url: 'https://complexmike.wordpress.com/2025/07/13/when-you-die-what-would-you-be-remembered-for/', note: 'Legacy, written as Nigeria reacted to a former president’s death.' },
  { title: 'Addiction & Man’s Search for God', date: 'Apr 2025', url: 'https://complexmike.wordpress.com/2025/04/03/addiction-mans-search-for-god/', note: 'Carl Jung’s idea of addiction as a misdirected search.' },
  { title: 'I’m an Imposter', date: 'Oct 2024', url: 'https://complexmike.wordpress.com/2024/10/05/im-an-imposter/', note: 'The self-doubt that shows up whenever the work matters.' },
  { title: 'Dear Men,', date: 'Jun 2024', url: 'https://complexmike.wordpress.com/2024/06/19/dear-men/', note: 'An open letter on direction, faith and responsibility.' },
  { title: 'The Illusion of Consistency', date: 'Jan 2024', url: 'https://complexmike.wordpress.com/2024/01/07/the-illusion-of-consistency/', note: 'Questioning the 10,000-hours idea of mastery.' },
  { title: 'The Heart of the Nigerian Big Man', date: 'Nov 2023', url: 'https://complexmike.wordpress.com/2023/11/05/the-heart-of-the-nigerian-big-man/', note: 'Power, flattery and inherited privilege.' },
  { title: 'JuJu in Your Mouth', date: 'May 2023', url: 'https://complexmike.wordpress.com/2023/05/08/juju-in-your-mouth/', note: 'Short story: romance, mystery and superstition.' },
  { title: 'The Cancer of Celebrity Worship', date: 'Apr 2023', url: 'https://complexmike.wordpress.com/2023/04/04/the-cancer-of-celebrity-worship/', note: 'Celebrity worship syndrome, by way of the series Swarm.' },
];

export const techPosts = [
  { title: 'Finding Y', date: 'Nov 2025', url: 'https://addbabbage.wordpress.com/2025/11/19/finding-y/', note: 'Problems as the start of every invention, and the story behind MedTrack.' },
  { title: 'AI took my job so I’m stuck building it', date: 'Sep 2025', url: 'https://addbabbage.wordpress.com/2025/09/07/ai-took-my-job-so-im-stuck-building-it/', note: 'On working alongside the technology that changes the job.' },
];

/* ------------------------------------------------------------------ */
/* Beyond and hobbies                                                   */
/* ------------------------------------------------------------------ */

export const beyond = [
  {
    name: 'Longevity Wellness',
    handle: '@longevity_wellness',
    status: 'Running now',
    about:
      'A health education platform I co-founded. Short, practical videos explain medicines and long-term health in plain language, and anyone who reaches out can get a free consultation with a pharmacist.',
    where: 'On all major social platforms',
  },
  {
    name: 'Stackd',
    status: 'Coming soon',
    about: 'A home for young engineers and creatives to show their work, learn from one another and get noticed.',
  },
  {
    name: 'A creative agency',
    status: 'In the works',
    about: 'An advertising and creative agency that brings design, writing and code under one roof. More details soon.',
  },
];

export const hobbies = [
  { name: 'Chess', line: 'My favourite way to think slowly. If you play, challenge me.' },
  { name: 'Reading', line: 'Where most of my writing starts: essays, fiction and anything that makes me argue with the page.' },
  { name: 'Basketball', line: 'On the court whenever I can get a game.' },
  { name: 'Video games', line: 'Story-driven games, competitive nights and a good soundtrack.' },
  { name: 'My cat', line: 'Resident supervisor of the studio. Tap the cat to say hello.' },
];

export const softwareExperience = [
  { role: 'Freelance software engineer and developer', place: 'Independent', when: '2021 to present', line: 'Designing and building software for clients: backend and AI systems in Python, and interactive 3D websites for businesses.' },
  { role: 'AI data annotation and fact-checking evaluator', place: 'Outlier', when: '2025 to 2026', line: 'Judging AI outputs and video content for factual accuracy against detailed guidelines, with a focus on health and pharmacy topics.' },
  { role: 'Backend software engineering programme', place: 'ALX Africa', when: '2023 to 2024', line: 'A year-long programme covering backend engineering, systems and DevOps fundamentals.' },
];

export const pharmacyEducation = [
  { what: 'Bachelor of Pharmacy (B.Pharm)', where: 'University of Nigeria, Nsukka', when: 'Graduated Dec 2022' },
];

export const outreach = 'Medical outreaches in rural communities in Rivers State and Akwa Ibom.';

/* 3D models used in the studio, with the credit their licences ask for */
export interface ModelCredit {
  name: string;
  where: string;
  author: string;
  authorUrl?: string;
  licence: string;
  licenceUrl?: string;
  source?: string;
}
const ccby = { licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' };
const sfStd = { licence: 'Sketchfab Standard', licenceUrl: 'https://sketchfab.com/licenses' };
const sf = (u: string) => `https://sketchfab.com/${u}`;
const m = (id: string) => `https://sketchfab.com/3d-models/${id}`;
export const modelCredits: ModelCredit[] = [
  { name: 'Work Desk (Meja Belajar)', where: 'Software', author: 'henrysetyawan42', authorUrl: sf('henrysetyawan42'), ...ccby, source: m('work-desk-meja-belajar-4c4d72de19354c69b02d76379c54d0b2') },
  { name: 'Low-Poly curved Gaming Monitor', where: 'Software', author: 'FrieDev', authorUrl: sf('FrieDev'), ...ccby, source: m('low-poly-curved-gaming-monitor-1cd647c8621b4c67946a6448a2b5b09c') },
  { name: 'Ergonomic mesh office chair', where: 'Software', author: 'guillaumecrz', authorUrl: sf('guillaumecrz'), ...ccby, source: m('ergonomic-mesh-office-chair-cd5ef0305d8545dd8cd934ebb99cf7d5') },
  { name: 'Gondola', where: 'Pharmacy', author: 'DZigner', authorUrl: sf('safwandzigner'), ...ccby, source: m('gondola-002beccda1f94ecdadfccf4cf13b74dc') },
  { name: 'Wooden Bookshelf', where: 'Writing', author: 'assetfactory', authorUrl: sf('assetfactory'), ...sfStd, source: m('wooden-bookshelf-1a3b0a1ec8c349a5be20cf66ee2a1d92') },
  { name: 'Typewriter', where: 'Writing', author: 'freddy1231', authorUrl: sf('freddy1231'), ...ccby, source: m('typewriter-0b6766c2df0e4901b8c387283d544027') },
  { name: 'Potted Tree', where: 'Ventures', author: 'dylanheyes', authorUrl: sf('dylanheyes'), ...ccby, source: m('potted-tree-dd6c9d90421b4a99acdfebbddd4ccf75') },
  { name: 'Coffee Table', where: 'Hobbies', author: 'assetfactory', authorUrl: sf('assetfactory'), ...sfStd, source: m('coffee-table-a9f982cc65f5438e859ab3f7d67ffae5') },
  { name: 'Marble Chess Board', where: 'Hobbies', author: 'Foggy_123', authorUrl: sf('foggy_123'), ...ccby, source: m('marble-chess-board-1d06ba8ef476420094ec09e818bbebb7') },
  { name: 'Basketball', where: 'Hobbies', author: 'ikagogava', authorUrl: sf('ikagogava'), ...ccby, source: m('basketball-bb2896720a1e4aefba3ab381d4b4554e') },
  { name: 'ps5 controller', where: 'Hobbies', author: 'Fred Drabble', authorUrl: sf('FredDrabble'), ...ccby, source: m('ps5-controller-f75caead1dc1474195eb32a7f4c71117') },
  { name: 'Beanbag chair', where: 'Hobbies', author: 'Jasper', authorUrl: sf('JasperRamune'), ...ccby, source: m('beanbag-chair-beccd2f9e8724ca6844a458376ebd2d8') },
  { name: 'House Door', where: 'Entrance', author: 'Mário Mendes', authorUrl: sf('mariomendesdeveloper'), ...ccby, source: m('house-door-8082816a90904e76b45bc6751435412b') },
  { name: 'Mechanical Keyboard - Aesthetic', where: 'Software', author: 'M.Reslan', authorUrl: sf('mreslan'), ...ccby, source: m('mechanical-keyboard-aesthetic-44bb12d306864e2cb4256a61d4168942') },
  { name: 'PC Mouse type-R', where: 'Software', author: 'rubykamen', authorUrl: sf('rubykamen'), ...ccby, source: m('pc-mouse-type-r-b782768a5ec1453fb2587bd9d82aaf7e') },
  { name: 'Coffee Mug', where: 'Software', author: 'The Lister', authorUrl: sf('MortemNightshade'), ...ccby, source: m('coffee-mug-6c95897de04143aeb5c75b7630707d27') },
  { name: 'Headphones', where: 'Software', author: 'QuickDriftVR', authorUrl: sf('QuickDriftVR'), ...ccby, source: m('headphones-2f54d1c5d3c943bfadc72ab656587c90') },
  { name: 'Single spiral notepad', where: 'Software', author: 'Sousinho', authorUrl: sf('sousinho'), ...ccby, source: m('single-spiral-notepad-80299283fefc44649ae00bf4992b7ba2') },
  { name: 'Pen', where: 'Software', author: 'Chad', authorUrl: sf('cpenfold'), ...ccby, source: m('pen-76d3050b6c2646278feaa28007d180cb') },
  { name: 'An Animated Cat', where: 'Hobbies', author: 'Evil_Katz', authorUrl: sf('Evil_Katz'), ...ccby, source: m('an-animated-cat-aec25699660043a29595f9572149d1e8') },
  { name: 'Aim Pendant Light', where: 'Ceiling', author: 'Gov3dstudio', authorUrl: sf('gov3dstudio'), ...ccby, source: m('aim-pendant-light-5edba31f2fc44062a3c53efae30e8345') },
  // TODO: add author, licence and link once known
  { name: 'Clothing rack', where: 'Design', author: 'Unknown', licence: 'To confirm' },
  { name: 'Mannequin', where: 'Design', author: 'Unknown', licence: 'To confirm' },
];
