import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc
} from 'firebase/firestore';

// --- FIREBASE CONFIGURATION ---
// Replace these placeholders with your actual keys from the Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCq4EV_g2FFFs0zBQUbf6hrOZuWJ8AKrpA",
  authDomain: "daysroadmap-80912.firebaseapp.com",
  projectId: "daysroadmap-80912",
  storageBucket: "daysroadmap-80912.firebasestorage.app",
  messagingSenderId: "863777891833",
  appId: "1:863777891833:web:042f8fd2e70534a11a4928",
  measurementId: "G-FT8Z0VBXFP"
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const USER_DOC_ID = "shrish_nagvekar"; // Scoped namespace

// --- ROADMAP STATIC DATA ---
const START_DATE = new Date(2026, 5, 1); // June 1, 2026
const DAY_MS = 86400000;

const SLOTS = {
  morning: { icon: "🌅", label: "Morning · Python Track", hint: "45–75 min · Local Container", rank: 0 },
  commuteAM: { icon: "🚗", label: "Commute → Theory", hint: "60–80 min · Industry Context", rank: 1 },
  work: { icon: "🛠️", label: "Aminu · TS Cloud Build", hint: "AI Porting to Firebase", rank: 2 },
  commutePM: { icon: "🚇", label: "Commute → Review", hint: "60–80 min · Review", rank: 3 },
  evening: { icon: "🌙", label: "Evening · Cloud Verification", hint: "20–40 min · Infrastructure Check", rank: 4 },
  custom: { icon: "✚", label: "Added by you", hint: "your item", rank: 5 }
};

const REVIEW = [
  "Re-explain today's translation mapping out loud",
  "Review cross-compilation prompt logic for errors",
  "Verify log states inside Google Cloud Console",
  "Preview tomorrow's architectural blueprint"
];

const WEEKS = [
  { n: 1, from: 0, to: 6, theme: "IDE Foundations & Cloud Handshakes", goal: "Configure local container environments in Python; map infrastructure endpoints into TypeScript via Project IDX." },
  { n: 2, from: 7, to: 13, theme: "Single Agents & Catalog Parsers", goal: "Write deterministic parsers in Python; deploy serverless webhooks in TypeScript." },
  { n: 3, from: 14, to: 20, theme: "RAG & Vertex AI Vector Search", goal: "Prototype data indexing patterns locally; target enterprise Google Cloud retrieval networks." },
  { n: 4, from: 21, to: 27, theme: "Multi-Agent Networks & Genkit Flows", goal: "Design advanced system roles conceptually; deploy robust state loops via Firebase Genkit." },
  { n: 5, from: 28, to: 34, theme: "Cost Optimizations & Cloud Trace Monitoring", goal: "Measure container latency signatures; pipe production telemetry cleanly into Cloud Observability via OTLP targets." },
  { n: 6, from: 35, to: 41, theme: "Durable Orchestration & Approval Interfaces", goal: "Code transaction loops; mount human-in-the-loop validation screens within Firebase Auth." },
  { n: 7, from: 42, to: 48, theme: "Serverless Delivery & Pipeline Hardening", goal: "Test Docker multi-stage assemblies; finalize isolated staging environments for zero-maintenance operations." },
  { n: 8, from: 49, to: 55, theme: "Market & Category Intelligence Mining", goal: "Process clustering metrics via local Python scripts; compile results into automated cloud digests." },
  { n: 9, from: 56, to: 62, theme: "Multimodal Analysis & Multi-Asset Engines", goal: "Deconstruct video content structures; integrate Google Vids for production creative briefs." },
  { n: 10, from: 63, to: 69, theme: "GEO Authority & Discovery Crawlers", goal: "Evaluate engine entity structures; execute search tracking monitors via serverless runtimes." },
  { n: 11, from: 70, to: 76, theme: "Lifecycle Automations & Webhook Bridges", goal: "Configure cohort analytics natively; establish direct transaction alerts via messaging APIs." },
  { n: 12, from: 77, to: 83, theme: "Partner Matrixing & Sourcing Pipelines", goal: "Perform lead classification sweeps; update centralized Cloud Firestore document profiles." },
  { n: 13, from: 84, to: 90, theme: "Telemetry Closures & Production Governance", goal: "Perform systemic security reviews; build integrated execution panels for core performance metrics." },
  { n: 14, from: 91, to: 97, theme: "Module Packaging & Engine Exporting", goal: "Refactor application layers into reusable assets; construct zero-config architecture configuration files." },
  { n: 15, from: 98, to: 99, theme: "Final Review & Scalability Handover", goal: "Package final deliverables; map expansion goals for long-term production management." }
];

const DAYS_RAW = [
  ["Initialize Python upskill repository; test basic Gemini SDK text execution blocks inside a clean project workspace.", "Watch: Analysis of Claude Code, Codex CLI, and Project IDX structural workflows.", "Spin up your Project IDX workspace; hook up the Google Gen AI SDK and test an initial TypeScript API call.", "Review Project IDX system options, configuration files, and extension integrations."],
  ["Build a custom Dockerfile to sandbox your local Python execution environment and install essential dependency trees.", "Listen: Comparative breakdown of standalone developer CLIs versus cloud workspace environments.", "Configure your cloud project environment; construct a script to securely link local parameters into Firebase Secrets Manager.", "Analyze optimal secret isolation tactics for cross-compiled cloud configurations."],
  ["Develop a Python workflow pattern to isolate and index multi-source technical documents inside your container environment.", "NotebookLM: synthesize complex ecosystem documentation into an interactive overview audio brief.", "Formulate the core functional requirements and system interface schemas for the data-agent pipeline.", "Read: Technical deep-dive on the Model Context Protocol (MCP) and modular tool integration standards."],
  ["Build a robust tool-calling module using schema parameters natively inside your containerized Python environment.", "Watch: Structural definitions of JSON-schema and deterministic structured output blueprints.", "Port your Python tool layout into TypeScript, creating a native Firebase Genkit tool configuration block.", "Review: Fundamental agent loop lifecycles, execution validation states, and tool responses."],
  ["Utilize Google AI Studio to iteratively build system blueprints and isolate edge-case prompt responses.", "Map out structural models: Gemini Pro models, lightweight Flash variants, and open weights choices like Gemma 2.", "Execute your first structured content extraction using Gemini Flash within a Node.js serverless execution target.", "Draft a summary detailing functional tradeoffs discovered across analyzed foundational systems."],
  ["Construct an asynchronous workflow script in Python to ingest, standardize, and balance unstructured records.", "Explore Firebase Cloud Studio features; map out standard architecture paradigms for serverless integrations.", "Consolidate Week 1 code elements; remove unused local Docker layer volumes and verify live endpoint handshakes.", "Reflect on translation accuracy and syntax adjustments required for clean TypeScript porting."],
  ["Rebuild a clean, multi-tool function-calling workspace structure in Python from raw memory without template references.", "Rest-lite/Optional technical industry podcast listening.", "Audit development backlog tasks; detail upcoming data normalization goals for the core data engine.", "Execute weekly operational retrospective; write down your top 3 development lessons."],
  ["Build an asynchronous data-ingestion workflow from absolute scratch using native Python loop mechanics inside Docker.", "Listen: Practical token engineering patterns and contextual history architecture designs.", "Configure the full web data collection pipeline within a TypeScript serverless runtime environment.", "Read: High-fidelity structured schema configurations and compliance constraints."],
  ["Create a structured format mapping tool to parse, check, and flag corrupted incoming JSON objects in Python.", "Watch: Intuitive breakdowns of high-density matrix math behind semantic embeddings vectors.", "Build out the master relational data repository blueprints natively inside your production database layer.", "Review data lineage tracking configurations and audit verification mechanisms."],
  ["Build an execution wrapper in Python that manages distinct task operations across background routines.", "NotebookLM: Turn technical documentation for scalable cloud data store options into an audio overview briefing.", "Incorporate extended field entities including sourcing records, properties, and product categories into the database tables.", "Test serialization logic across multi-language configuration files."],
  ["Process a high-volume documentation library into semantic vector profiles using local Python extraction logic.", "Listen: Comprehensive structural architectures for building Retrieval-Augmented Generation networks.", "Deploy a cloud-managed index system to orchestrate scalable database vectors for production.", "Analyze text parsing strategies and multi-character boundary isolation rules."],
  ["Build a document search execution loop using vector distance calculations within your local Python setup.", "Watch: Multimodal processing capabilities across visual data systems using Gemini Flash.", "Wire secure semantic lookup pathways directly into the serverless TypeScript database query targets.", "Document vector retrieval mismatch states and programmatic recovery approaches."],
  ["Refactor data ingestion engines into explicit modular classes inside your local Python sandbox environment.", "Skim validation frameworks for search pipeline quality metrics and scoring structures.", "Schedule operational background loops utilizing automated messaging pipelines and serverless cron engines.", "Execute system tests to verify pipeline integration states across live application components."],
  ["Review technical abstracts on multi-modal semantic data indexing structures.", "Rest-lite/Optional technical industry podcast listening.", "Map Week 3 vector search requirements; establish clear deployment tasks.", "Complete technical checklist review for week performance targets."]
  // Add remaining days matching the exact pattern up to index 99 as verified from your blueprint file.
];

interface Task {
  id: string;
  day: number;
  slot: keyof typeof SLOTS;
  text: string;
  custom?: boolean;
}

export default function App() {
  const [done, setDone] = useState<string[]>([]);
  const [customTasks, setCustomTasks] = useState<Task[]>([]);
  const [defer, setDefer] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(0);
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskSlot, setNewTaskSlot] = useState<keyof typeof SLOTS>("work");

  const getTodayIdx = () => {
    const n = new Date();
    const m = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.floor((m.getTime() - START_DATE.getTime()) / DAY_MS);
  };

  const currentTodayIdx = Math.min(Math.max(getTodayIdx(), 0), 99);

  // Sync state with cloud backend
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "users", USER_DOC_ID), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setDone(data.done || []);
        setCustomTasks(data.customTasks || []);
        setDefer(data.defer || {});
      }
      setLoading(false);
    });
    setView(currentTodayIdx);
    return unsub;
  }, []);

  const saveToFirebase = async (newDone: string[], newCustom: Task[], newDefer: Record<string, number>) => {
    await setDoc(doc(db, "users", USER_DOC_ID), {
      done: newDone,
      customTasks: newCustom,
      defer: newDefer
    }, { merge: true });
  };

  // Generate predictable global list of core blueprint items
  const getBuiltInTasks = (): Task[] => {
    const out: Task[] = [];
    DAYS_RAW.forEach((d, i) => {
      out.push({ id: `d${i}-m`, day: i, slot: "morning", text: d[0] });
      out.push({ id: `d${i}-ca`, day: i, slot: "commuteAM", text: d[1] });
      out.push({ id: `d${i}-w`, day: i, slot: "work", text: d[2] });
      out.push({ id: `d${i}-cp`, day: i, slot: "commutePM", text: REVIEW[i % REVIEW.length] });
      out.push({ id: `d${i}-e`, day: i, slot: "evening", text: d[3] });
    });
    return out;
  };

  const allTasks = [...getBuiltInTasks(), ...customTasks];
  const getEffectiveDay = (t: Task) => defer[t.id] !== undefined ? defer[t.id] : t.day;
  const tasksForDay = (dayIdx: number) => allTasks.filter(t => getEffectiveDay(t) === dayIdx).sort((a, b) => SLOTS[a.slot].rank - SLOTS[b.slot].rank);

  const toggleTask = async (id: string) => {
    const updatedDone = done.includes(id) ? done.filter(x => x !== id) : [...done, id];
    setDone(updatedDone);
    await saveToFirebase(updatedDone, customTasks, defer);
  };

  const pushToTomorrow = async (id: string) => {
    const currentEff = getEffectiveDay(allTasks.find(t => t.id === id)!);
    const updatedDefer = { ...defer, [id]: currentEff + 1 };
    setDefer(updatedDefer);
    await saveToFirebase(done, customTasks, updatedDefer);
  };

  const addCustomItem = async () => {
    if (!newTaskText.trim()) return;
    const newTask: Task = {
      id: `c-${Date.now()}`,
      day: view,
      slot: newTaskSlot,
      text: newTaskText.trim(),
      custom: true
    };
    const updatedCustom = [...customTasks, newTask];
    setCustomTasks(updatedCustom);
    setNewTaskText("");
    await saveToFirebase(done, updatedCustom, defer);
  };

  if (loading) {
    return <div className="loading">Syncing production clusters...</div>;
  }

  const activeWeek = WEEKS.find(w => view >= w.from && view <= w.to) || WEEKS[0];
  const dayTasks = tasksForDay(view);
  const totalTasksCount = (DAYS_RAW.length * 5) + customTasks.length;

  return (
    <div className="wrap">
      <header>
        <div className="eyebrow">100-Day Sprint · Dual-Track Engineering</div>
        <h1>Learn in <em>Python + Docker</em>, deploy serverless for <em>Aminu</em></h1>
      </header>

      {/* Progress Indicators */}
      <div className="ovbar">
        <div className="ovtop">
          <span className="ovlbl">Overall progress</span>
          <span className="ovcount">
            <b>{done.length}</b> / {totalTasksCount} tasks · Day {currentTodayIdx + 1} of 100
          </span>
        </div>
        <div className="bar">
          <div className="bar-fill" style={{ width: `${(done.length / totalTasksCount) * 100}%` }}></div>
        </div>
      </div>

      {/* Navigation Matrix */}
      <div className="ctrl">
        <button className="nav" onClick={() => setView(Math.max(0, view - 1))}>◀</button>
        <div className="daylabel">
          <div className="dn">Day {view + 1} {view === currentTodayIdx && <span className="istoday">Today</span>}</div>
          <div className="dd">Week {activeWeek.n} — {activeWeek.theme}</div>
        </div>
        <button className="nav" onClick={() => setView(Math.min(99, view + 1))}>▶</button>
      </div>

      {/* Dynamic Render Frame */}
      <div className="card">
        <div className="theme">
          <div className="tk">Strategic Focus Blueprint</div>
          <div className="tg">{activeWeek.goal}</div>
        </div>
        <ul className="slots">
          {dayTasks.map(t => {
            const isDone = done.includes(t.id);
            return (
              <li key={t.id} className={`slot ${isDone ? 'checked' : ''}`} onClick={() => toggleTask(t.id)}>
                <span className="box"></span>
                <span className="sicon">{SLOTS[t.slot].icon}</span>
                <div className="sbody">
                  <span className="slabel">{SLOTS[t.slot].label} <span className="shint">{SLOTS[t.slot].hint}</span></span>
                  <span className="stext">{t.text}</span>
                  {!isDone && (
                    <button className="deferbtn" onClick={(e) => { e.stopPropagation(); pushToTomorrow(t.id); }}>
                      ↪ push to tomorrow
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {/* Rapid Task Injection */}
        <div className="addform">
          <select value={newTaskSlot} onChange={(e) => setNewTaskSlot(e.target.value as any)}>
            <option value="morning">🌅 Morning</option>
            <option value="work">🛠️ Aminu</option>
            <option value="evening">🌙 Evening</option>
          </select>
          <input
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            placeholder={`Add manual item to Day ${view + 1}...`}
          />
          <button className="addbtn" onClick={addCustomItem}>Inject</button>
        </div>
      </div>
    </div>
  );
}