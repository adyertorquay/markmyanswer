"use client";

import QRCode from "qrcode";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Feedback } from "@/lib/marker";
import { LIMITS, QUESTION_TYPES, type QuestionType } from "@/lib/spec";
import MarkedAnswer from "../MarkedAnswer";
import Scanner from "./Scanner";
import { decrypt, encrypt, forgetKey, storedKey } from "./vaultCrypto";

export interface TeacherQuestion {
  id: string;
  theme?: 1 | 2;
  section?: string;
  featured?: boolean;
  marks: number;
  type: QuestionType;
  question: string;
  // Only on the teacher's own questions (read from a photo), which are kept
  // on this device and sent in full with each answer to mark.
  context?: string;
  custom?: boolean;
}

interface Student {
  code: string;
  name: string;
}

interface ClassList {
  id: string;
  name: string;
  students: Student[];
}

interface MarkResult {
  code: string;
  name?: string;
  questionId: string;
  answer: string;
  feedback: Feedback;
  marks: number[];
}

type View = "mark" | "classes" | "overview";
type PrintJob = { kind: "label"; result: MarkResult } | { kind: "sheet"; classList: ClassList; svgs: Record<string, string> } | null;

// Before teacher accounts, class lists and own questions were kept only in
// this browser. They are moved into the account on first sign-in.
const CLASSES_KEY = "mma_teacher_classes_v1";
const SETTINGS_KEY = "mma_teacher_settings_v1";
const QUESTIONS_KEY = "mma_teacher_questions_v1";
const NEW_QUESTION = "__new";
// Matches STUDENT_CODE on the server: no 0/O or 1/I/L.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_RE = /^(?:[A-HJ-KM-NP-Z2-9]{6}|TP-[A-Z0-9]{4,16})$/;
const QR_PREFIX = "MMA:";

function newCode(taken: Set<string>): string {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    const code = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
    if (!taken.has(code)) {
      taken.add(code);
      return code;
    }
  }
}

function parseScan(text: string): string | null {
  const raw = text.trim().toUpperCase();
  // Toilet Pass Tracker QR codes are used as they are (TP-XXXXXXXX).
  const code = raw.startsWith("TP-") ? raw : raw.replace(/^MMA[:-]?/, "");
  return CODE_RE.test(code) ? code : null;
}

// Small CSV reader for the Toilet Pass Tracker export (quoted fields allowed).
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r" && c !== "\uFEFF") field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

function shortQuestion(q: TeacherQuestion, length = 90) {
  const line = q.question.split("\n")[0];
  return line.length > length ? `${line.slice(0, length - 1)}…` : line;
}

// Same as the student page: phone photos are shrunk before upload.
async function shrinkPhoto(file: File): Promise<{ mediaType: "image/jpeg"; data: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { mediaType: "image/jpeg", data: canvas.toDataURL("image/jpeg", 0.85).split(",")[1] };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function useStored<T>(key: string, initial: T): [T, (value: T) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after hydration
      if (raw) setValue(JSON.parse(raw));
    } catch {
      // Ignore unreadable storage.
    }
    setLoaded(true);
  }, [key]);
  const save = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or blocked: keep it for this visit only.
    }
  };
  return [value, save, loaded];
}

interface VaultData {
  classes: ClassList[];
  questions: TeacherQuestion[];
}

type SyncStatus = "loading" | "saved" | "saving" | "error" | "locked";

function mergeById<T extends { id: string }>(a: T[], b: T[]): T[] {
  return [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
}

// The teacher's class lists and own questions, kept in their account so they
// appear on every device they sign in on. Encrypted before it leaves the
// browser (see vaultCrypto.ts).
function useVault(username: string) {
  const [data, setData] = useState<VaultData>({ classes: [], questions: [] });
  const [status, setStatus] = useState<SyncStatus>("loading");
  const latest = useRef(data);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const key = useRef<string | null>(null);

  const push = useRef(async () => {
    if (!key.current) return;
    try {
      const body = await encrypt(key.current, latest.current);
      const res = await fetch("/api/teacher/vault", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.status === 401) return setStatus("locked");
      setStatus(res.ok ? "saved" : "error");
    } catch {
      setStatus("error");
    }
  });

  const pull = useRef(async (migrate: boolean) => {
    key.current = storedKey(username);
    if (!key.current) return setStatus("locked");
    try {
      const res = await fetch("/api/teacher/vault", { cache: "no-store" });
      if (res.status === 401) return setStatus("locked");
      if (!res.ok) throw new Error("load failed");
      const { vault } = await res.json();
      let next: VaultData = vault ? await decrypt<VaultData>(key.current, vault) : { classes: [], questions: [] };
      if (migrate) {
        const read = <T,>(k: string): T[] => {
          try {
            return JSON.parse(localStorage.getItem(k) ?? "[]");
          } catch {
            return [];
          }
        };
        const oldClasses = read<ClassList>(CLASSES_KEY);
        const oldQuestions = read<TeacherQuestion>(QUESTIONS_KEY);
        if (oldClasses.length || oldQuestions.length) {
          next = { classes: mergeById(next.classes, oldClasses), questions: mergeById(next.questions, oldQuestions) };
          latest.current = next;
          await push.current();
          localStorage.removeItem(CLASSES_KEY);
          localStorage.removeItem(QUESTIONS_KEY);
        }
      }
      latest.current = next;
      setData(next);
      setStatus("saved");
    } catch {
      // Can't be decrypted with this device's key (e.g. a different password).
      setStatus(key.current ? "error" : "locked");
    }
  });

  useEffect(() => {
    pull.current(true);
    // Pick up changes made on another device when coming back to this tab.
    const onShow = () => {
      if (document.visibilityState === "visible" && !pending.current) pull.current(false);
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, []);

  const update = (patch: Partial<VaultData>) => {
    latest.current = { ...latest.current, ...patch };
    setData(latest.current);
    setStatus("saving");
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      pending.current = null;
      push.current();
    }, 600);
  };

  return { data, status, update };
}

export default function TeacherApp({ questions: practice, username }: { questions: TeacherQuestion[]; username: string }) {
  const vault = useVault(username);
  const { classes, questions: ownQuestions } = vault.data;
  const setClasses = (c: ClassList[]) => vault.update({ classes: c });
  const setOwnQuestions = (q: TeacherQuestion[]) => vault.update({ questions: q });
  const loaded = vault.status !== "loading" && vault.status !== "locked";
  const questions = useMemo(() => [...ownQuestions, ...practice], [ownQuestions, practice]);
  const [settings, setSettings] = useStored<{ classId?: string; questionId?: string }>(SETTINGS_KEY, {});
  const [view, setView] = useState<View>("mark");
  const [printJob, setPrintJob] = useState<PrintJob>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const questionId = settings.questionId && questions.some((q) => q.id === settings.questionId) ? settings.questionId : questions[0]?.id;
  const classList = classes.find((c) => c.id === settings.classId) ?? classes[0];

  const nameFor = (code: string) => {
    for (const c of classes) {
      const s = c.students.find((st) => st.code === code);
      if (s) return s.name;
    }
    return undefined;
  };

  // Render the print copy synchronously, size the page to it, then print,
  // all inside the tap so phone browsers allow the print dialog.
  function print(job: NonNullable<PrintJob>) {
    flushSync(() => setPrintJob(job));
    document.querySelectorAll("style[data-print-page]").forEach((el) => el.remove());
    const style = document.createElement("style");
    style.dataset.printPage = "";
    if (job.kind === "label") {
      const mm = (printRef.current?.scrollHeight ?? 400) * (25.4 / 96);
      style.textContent = `@page { size: 62mm ${Math.ceil(mm + 6)}mm; margin: 3mm 2mm; }`;
    } else {
      style.textContent = "@page { size: A4 portrait; margin: 10mm; }";
    }
    document.head.appendChild(style);
    document.documentElement.classList.add("printing");
    const done = () => {
      style.remove();
      document.documentElement.classList.remove("printing");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    // Some phone browsers return before printing and never fire afterprint.
    setTimeout(done, 60_000);
  }

  async function signOut() {
    forgetKey();
    await fetch("/api/teacher/login", { method: "DELETE" }).catch(() => {});
    window.location.reload();
  }

  return (
    <>
      <main className="page teacher">
        <header className="teacher-head">
          <h1 className="teacher-title">Teacher mode</h1>
          <span className="teacher-user">
            <span className={`sync sync-${vault.status}`}>
              {{ loading: "Loading…", saved: "Saved", saving: "Saving…", error: "Not saved", locked: "" }[vault.status]}
            </span>
            {username} · <button className="link" onClick={signOut}>Sign out</button>
          </span>
        </header>

        {vault.status === "locked" && (
          <section className="card">
            <p>Please sign in again on this device to unlock your classes.</p>
            <button className="primary" onClick={signOut}>Sign in again</button>
          </section>
        )}
        {vault.status === "error" && (
          <p className="error" role="alert">
            Your classes couldn&apos;t be loaded or saved. Check your connection. If you&apos;ve changed devices, sign out and in again.
          </p>
        )}

        <div className="tabs" role="tablist">
          {(["mark", "classes", "overview"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} className={view === v ? "tab active" : "tab"} onClick={() => setView(v)}>
              {v === "mark" ? "Mark" : v === "classes" ? "Classes & QR codes" : "Class overview"}
            </button>
          ))}
        </div>

        {loaded && view === "mark" && (
          <MarkView
            questions={questions}
            questionId={questionId}
            setQuestionId={(id) => setSettings({ ...settings, questionId: id })}
            classList={classList}
            classes={classes}
            setClassId={(id) => setSettings({ ...settings, classId: id })}
            nameFor={nameFor}
            onPrint={(result) => print({ kind: "label", result })}
            goToClasses={() => setView("classes")}
            addQuestion={(q) => {
              setOwnQuestions([q, ...ownQuestions]);
              setSettings({ ...settings, questionId: q.id });
            }}
            deleteQuestion={(id) => {
              setOwnQuestions(ownQuestions.filter((q) => q.id !== id));
              setSettings({ ...settings, questionId: undefined });
            }}
          />
        )}
        {loaded && view === "classes" && (
          <ClassesView classes={classes} setClasses={setClasses} ownQuestions={ownQuestions} setOwnQuestions={setOwnQuestions} onPrintSheet={(c, svgs) => print({ kind: "sheet", classList: c, svgs })} />
        )}
        {loaded && view === "overview" && (
          <OverviewView
            questions={questions}
            classes={classes}
            classList={classList}
            setClassId={(id) => setSettings({ ...settings, classId: id })}
          />
        )}
      </main>

      <div className="print-root" ref={printRef} aria-hidden="true">
        {printJob?.kind === "label" && (
          <Label result={printJob.result} question={questions.find((q) => q.id === printJob.result.questionId)} />
        )}
        {printJob?.kind === "sheet" && <QrSheet classList={printJob.classList} svgs={printJob.svgs} />}
      </div>
    </>
  );
}

function QuestionSelect({ questions, value, onChange }: { questions: TeacherQuestion[]; value?: string; onChange: (id: string) => void }) {
  const groups = useMemo(() => {
    const out: { label: string; questions: TeacherQuestion[] }[] = [];
    const own = questions.filter((q) => q.custom);
    if (own.length) out.push({ label: "Your questions", questions: own });
    const featured = questions.filter((q) => !q.custom && q.featured);
    if (featured.length) out.push({ label: "⭐ Featured questions", questions: featured });
    for (const theme of [1, 2] as const) {
      const themeLabel = theme === 1 ? "Theme 1: Investigating small business" : "Theme 2: Building a business";
      const inTheme = questions.filter((q) => !q.custom && !q.featured && q.theme === theme);
      const general = inTheme.filter((q) => !q.section);
      if (general.length) out.push({ label: themeLabel, questions: general });
      for (const section of [...new Set(inTheme.map((q) => q.section).filter((s): s is string => !!s))]) {
        out.push({ label: `Theme ${theme}: ${section}`, questions: inTheme.filter((q) => q.section === section) });
      }
    }
    return out;
  }, [questions]);

  return (
    <label className="field">
      <span>Question</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value={NEW_QUESTION}>➕ Add a question from a photo…</option>
        {groups.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.questions.map((q) => (
              <option key={q.id} value={q.id}>{q.featured ? "⭐ " : ""}({q.marks}) {shortQuestion(q, 80)}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

function AddQuestion({ onSave, onCancel }: { onSave: (q: TeacherQuestion) => void; onCancel: () => void }) {
  const [photos, setPhotos] = useState<{ mediaType: "image/jpeg"; data: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [type, setType] = useState<QuestionType>("justify");
  const [marks, setMarks] = useState(9);
  const [read, setRead] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const typeInfo = QUESTION_TYPES.find((t) => t.type === type)!;

  async function addPhoto(file: File) {
    const photo = await shrinkPhoto(file).catch(() => null);
    if (photoRef.current) photoRef.current.value = "";
    if (photo) setPhotos((p) => [...p, photo].slice(0, 3));
    else setError("That photo couldn't be opened. Please take it again.");
  }

  async function readPhotos() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/teacher/read-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos }),
      });
      if (res.status === 401) return window.location.reload();
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      const q = data.question as { question: string; context: string; type: QuestionType; marks: number | null };
      const info = QUESTION_TYPES.find((t) => t.type === q.type) ?? typeInfo;
      setQuestion(q.question);
      setContext(q.context);
      setType(info.type);
      setMarks(q.marks && info.marks.includes(q.marks) ? q.marks : info.marks[0]);
      setRead(true);
    } catch {
      setError("Couldn't reach MarkMyAnswer. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function save() {
    onSave({
      id: `c-${crypto.randomUUID()}`,
      custom: true,
      question: question.trim(),
      context: context.trim() || undefined,
      type,
      marks,
    });
  }

  return (
    <div className="add-question">
      <h2>Add a question from a photo</h2>
      <p className="hint">
        Photograph the question, and the case study if there is one (up to 3 photos). You only need to do this once: the
        question is saved on this phone for the whole class.
      </p>
      <input ref={photoRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) addPhoto(f); }} />
      <div className="actions">
        <button className="secondary" disabled={busy || photos.length >= 3} onClick={() => photoRef.current?.click()}>
          📷 {photos.length ? "Add another photo" : "Photograph the question"}
        </button>
        {photos.length > 0 && <span className="hint">{photos.length} {photos.length === 1 ? "photo" : "photos"} <button className="link" onClick={() => setPhotos([])}>Clear</button></span>}
      </div>
      {photos.length > 0 && (
        <button className="primary read" disabled={busy} onClick={readPhotos}>{busy ? "Reading the question…" : "Read the question"}</button>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      {(read || photos.length === 0) && (
        <>
          {read && <p className="hint">Check the question below and fix anything that was misread.</p>}
          <label className="field">
            <span>Question {!read && <em>(or type it in)</em>}</span>
            <textarea rows={3} maxLength={LIMITS.question} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <label className="field">
            <span>Case study <em>(leave empty if there isn&apos;t one)</em></span>
            <textarea rows={5} maxLength={LIMITS.context} value={context} onChange={(e) => setContext(e.target.value)} />
          </label>
          <div className="row">
            <label className="field">
              <span>Question type</span>
              <select value={type} onChange={(e) => { const t = QUESTION_TYPES.find((x) => x.type === e.target.value)!; setType(t.type); setMarks(t.marks[0]); }}>
                {QUESTION_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
              </select>
            </label>
            <label className="field narrow">
              <span>Marks</span>
              <select value={marks} onChange={(e) => setMarks(Number(e.target.value))}>
                {typeInfo.marks.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
          </div>
          <button className="primary" disabled={question.trim().length < 5} onClick={save}>Save question</button>
        </>
      )}
      <button className="secondary next" onClick={onCancel}>Cancel</button>
    </div>
  );
}

function MarkView(props: {
  questions: TeacherQuestion[];
  questionId?: string;
  setQuestionId: (id: string) => void;
  classList?: ClassList;
  classes: ClassList[];
  setClassId: (id: string) => void;
  nameFor: (code: string) => string | undefined;
  onPrint: (result: MarkResult) => void;
  goToClasses: () => void;
  addQuestion: (q: TeacherQuestion) => void;
  deleteQuestion: (id: string) => void;
}) {
  const { questions, questionId, classList, classes, nameFor } = props;
  const [student, setStudent] = useState<{ code: string; name?: string } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MarkResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [fixText, setFixText] = useState("");
  const [adding, setAdding] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const question = questions.find((q) => q.id === questionId);

  function choose(code: string) {
    setStudent({ code, name: nameFor(code) });
    setScanning(false);
    setResult(null);
    setError(null);
    // Follow the student into their class, if it's a different one.
    const owner = classes.find((c) => c.students.some((s) => s.code === code));
    if (owner && owner.id !== classList?.id) props.setClassId(owner.id);
  }

  function onScan(text: string) {
    const code = parseScan(text);
    if (code) {
      navigator.vibrate?.(80);
      choose(code);
    } else {
      setScanning(false);
      const shown = text.trim().slice(0, 40);
      setError(`That QR code isn't a student code (it says "${shown}"). Try another, or choose the student from the list.`);
    }
  }

  async function send(payload: Record<string, unknown>, label: string) {
    if (!student || !question) return;
    setBusy(label);
    setError(null);
    try {
      const res = await fetch("/api/teacher/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: student.code,
          ...(question.custom
            ? { custom: { id: question.id, question: question.question, context: question.context, type: question.type, marks: question.marks } }
            : { questionId: question.id }),
          ...payload,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!data) {
        // Not our JSON: usually the server ran out of time.
        setError(
          res.status === 504
            ? "Marking took too long that time. Please try again."
            : `The server had a problem (error ${res.status}). Please try again.`,
        );
        return;
      }
      if (res.status === 401) {
        window.location.reload();
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setResult({ code: student.code, name: student.name, questionId: question.id, answer: data.answer, feedback: data.feedback, marks: data.marks });
      setFixText(data.answer);
      setRemaining(data.remainingToday ?? null);
    } catch {
      setError("Couldn't reach MarkMyAnswer. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  async function markPhoto(file: File) {
    const photo = await shrinkPhoto(file).catch(() => null);
    if (photoRef.current) photoRef.current.value = "";
    if (!photo) {
      setError("That photo couldn't be opened. Please take it again.");
      return;
    }
    await send({ photo }, "Reading the handwriting and marking… (about 20 seconds)");
  }

  function nextStudent() {
    setStudent(null);
    setResult(null);
    setError(null);
    setScanning(true);
  }

  if (adding) {
    return (
      <section className="card">
        <AddQuestion
          onCancel={() => setAdding(false)}
          onSave={(q) => {
            props.addQuestion(q);
            setAdding(false);
            setResult(null);
          }}
        />
      </section>
    );
  }

  return (
    <>
      <section className="card">
        <QuestionSelect
          questions={questions}
          value={questionId}
          onChange={(id) => {
            if (id === NEW_QUESTION) setAdding(true);
            else props.setQuestionId(id);
            setResult(null);
          }}
        />
        {question?.custom && (
          <details className="case-study own-question">
            <summary>Your question{question.context ? " and case study" : ""}</summary>
            <p>{question.question}</p>
            {question.context?.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
            <p>
              <button className="link danger" onClick={() => confirm("Delete this question from this phone? Marks already given stay saved.") && props.deleteQuestion(question.id)}>
                Delete this question
              </button>
            </p>
          </details>
        )}

        {!student && (
          <>
            {scanning ? (
              <>
                <Scanner onScan={onScan} />
                <button className="secondary" onClick={() => setScanning(false)}>Stop scanning</button>
              </>
            ) : (
              <button className="primary" onClick={() => { setError(null); setScanning(true); }}>Scan student QR code</button>
            )}
            {classList ? (
              <label className="field pick-student">
                <span>Or choose a student{classes.length > 1 ? "" : ` from ${classList.name}`}</span>
                {classes.length > 1 && (
                  <select value={classList.id} onChange={(e) => props.setClassId(e.target.value)}>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                )}
                <select value="" onChange={(e) => e.target.value && choose(e.target.value)}>
                  <option value="">Choose a student…</option>
                  {classList.students.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
                </select>
              </label>
            ) : (
              <p className="hint">
                No classes on this phone yet. <button className="link" onClick={props.goToClasses}>Add a class</button> to make QR codes.
              </p>
            )}
          </>
        )}

        {student && (
          <div className="student-bar">
            <div>
              <strong>{student.name ?? "Student"}</strong> <span className="code">{student.code}</span>
              {!student.name && <p className="hint">This code isn&apos;t in a class on this phone, so the label will show the code only.</p>}
            </div>
            <button className="link" onClick={nextStudent} disabled={!!busy}>Change</button>
          </div>
        )}

        {student && !result && (
          <>
            <input ref={photoRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) markPhoto(f); }} />
            <button className="primary" disabled={!!busy || !question} onClick={() => photoRef.current?.click()}>
              {busy ?? "📷 Photograph their answer"}
            </button>
            {!busy && <p className="hint center">Make sure the photo doesn&apos;t include the student&apos;s name.</p>}
          </>
        )}

        {error && <p className="error" role="alert">{error}</p>}
      </section>

      {result && question && (
        <section className="card">
          <h2 className="label-heading">Label preview</h2>
          <div className="label-preview">
            <Label result={result} question={question} />
          </div>
          <button className="primary" onClick={() => props.onPrint(result)}>🖨️ Print label</button>
          <button className="secondary next" onClick={nextStudent}>Next student</button>
          {remaining !== null && <p className="hint center">{remaining} teacher marks left today</p>}

          <div className="teacher-feedback">
            <p>{result.feedback.summary}</p>
            {result.feedback.since_last_attempt && <p className="since">{result.feedback.since_last_attempt}</p>}
            {!result.feedback.is_genuine_attempt && (
              <p className="warning">This doesn&apos;t look like a genuine answer to the question, so it hasn&apos;t been given credit.</p>
            )}
            <MarkedAnswer answer={result.answer} markup={result.feedback.answer_markup} />
          </div>

          <details className="case-study">
            <summary>What the marker read (fix any misread words)</summary>
            <textarea rows={8} value={fixText} onChange={(e) => setFixText(e.target.value)} />
            <button className="secondary" disabled={!!busy || !fixText.trim() || fixText === result.answer} onClick={() => send({ answer: fixText, correction: true }, "Re-marking…")}>
              {busy ?? "Fix and re-mark"}
            </button>
          </details>
        </section>
      )}
    </>
  );
}

function Label({ result, question }: { result: MarkResult; question?: TeacherQuestion }) {
  const f = result.feedback;
  const previous = result.marks.length > 1 ? result.marks.at(-2) : undefined;
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <div className="label">
      <div className="label-top">
        <strong>{result.name ?? result.code}</strong>
        <span>{date}</span>
      </div>
      {question && <p className="label-q">({question.marks}) {shortQuestion(question)}</p>}
      <p className="label-mark">
        {previous !== undefined ? `${previous}/${f.max_mark} → ${f.mark}/${f.max_mark}` : `${f.mark}/${f.max_mark}`}
        {f.level ? <span> Level {f.level}</span> : null}
      </p>
      {f.since_last_attempt && <p className="label-change">{f.since_last_attempt}</p>}
      {f.summary && <p>{f.summary}</p>}
      {f.what_earned_marks.length > 0 && (
        <>
          <p className="label-sub"><strong>What went well:</strong></p>
          <ul>{f.what_earned_marks.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
      {f.how_to_improve.length > 0 && (
        <>
          <p className="label-sub"><strong>Next steps:</strong></p>
          <ol>{f.how_to_improve.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </>
      )}
      {f.model_upgrade && (
        <div className="label-upgrade">
          <p className="label-sub"><strong>Make it better:</strong></p>
          <p><em>You wrote:</em> &ldquo;{f.model_upgrade.original}&rdquo;</p>
          <p><em>Try:</em> &ldquo;{f.model_upgrade.improved}&rdquo;</p>
        </div>
      )}
      {f.examiner_tip && <p><strong>Examiner tip:</strong> {f.examiner_tip}</p>}
      <p className="label-foot">MarkMyAnswer · {result.code}</p>
    </div>
  );
}

function ClassesView({ classes, setClasses, ownQuestions, setOwnQuestions, onPrintSheet }: { classes: ClassList[]; setClasses: (c: ClassList[]) => void; ownQuestions: TeacherQuestion[]; setOwnQuestions: (q: TeacherQuestion[]) => void; onPrintSheet: (c: ClassList, svgs: Record<string, string>) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newStudents, setNewStudents] = useState("");
  const [addNames, setAddNames] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const restoreRef = useRef<HTMLInputElement>(null);
  const toiletRef = useRef<HTMLInputElement>(null);
  const [toiletMessage, setToiletMessage] = useState<string | null>(null);

  // Import the "Export for MarkMyAnswer" file from Toilet Pass Tracker: one
  // class per class name, using the students' existing QR codes.
  async function importToiletPass(file: File) {
    try {
      const [header, ...rows] = parseCsv(await file.text()).filter((r) => r.some((c) => c.trim()));
      const col = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
      const [first, last, cls, qr] = ["first_name", "last_name", "class_name", "qr_code"].map(col);
      if (qr < 0 || first < 0) throw new Error("not a toilet pass export");
      const byClass = new Map<string, Student[]>();
      for (const r of rows) {
        const code = (r[qr] ?? "").trim().toUpperCase();
        const name = `${(r[first] ?? "").trim()} ${(r[last] ?? "").trim()}`.trim();
        if (!CODE_RE.test(code) || !name) continue;
        const className = (r[cls] ?? "").trim() || "Imported";
        byClass.set(className, [...(byClass.get(className) ?? []), { code, name }]);
      }
      let next = [...classes];
      let count = 0;
      for (const [name, students] of byClass) {
        count += students.length;
        const existing = next.find((c) => c.name === name);
        if (existing) {
          // Update names and add new students; keep anyone already there.
          const merged = existing.students.map((s) => students.find((x) => x.code === s.code) ?? s);
          merged.push(...students.filter((x) => !existing.students.some((s) => s.code === x.code)));
          next = next.map((c) => (c.id === existing.id ? { ...c, students: merged } : c));
        } else {
          next.push({ id: crypto.randomUUID(), name, students });
        }
      }
      setClasses(next);
      setToiletMessage(`Imported ${count} students in ${byClass.size} ${byClass.size === 1 ? "class" : "classes"} from Toilet Pass Tracker. They can use the QR codes they already have.`);
    } catch {
      setToiletMessage("That file couldn't be read. In Toilet Pass Tracker, go to Admin → Students and tap Export for MarkMyAnswer, then choose that file here.");
    } finally {
      if (toiletRef.current) toiletRef.current.value = "";
    }
  }

  const taken = () => new Set(classes.flatMap((c) => c.students.map((s) => s.code)));
  const parseNames = (text: string) => text.split("\n").map((n) => n.trim()).filter(Boolean).slice(0, 200);

  function create() {
    const codes = taken();
    const c: ClassList = { id: crypto.randomUUID(), name: newName.trim(), students: parseNames(newStudents).map((name) => ({ name, code: newCode(codes) })) };
    setClasses([...classes, c]);
    setNewName("");
    setNewStudents("");
    setOpenId(c.id);
  }

  function update(c: ClassList) {
    setClasses(classes.map((x) => (x.id === c.id ? c : x)));
  }

  function backup() {
    const blob = new Blob([JSON.stringify({ version: 1, classes, questions: ownQuestions }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "markmyanswer-classes.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function restore(file: File) {
    try {
      const data = JSON.parse(await file.text());
      const incoming: ClassList[] = (data.classes ?? []).filter(
        (c: ClassList) => c && typeof c.name === "string" && Array.isArray(c.students) && c.students.every((s) => CODE_RE.test(s.code) && typeof s.name === "string"),
      );
      const merged = [...classes.filter((c) => !incoming.some((i) => i.id === c.id)), ...incoming];
      setClasses(merged);
      const types = new Set(QUESTION_TYPES.map((t) => t.type as string));
      const incomingQs: TeacherQuestion[] = (Array.isArray(data.questions) ? data.questions : []).filter(
        (q: TeacherQuestion) => q && /^c-[a-z0-9-]{8,40}$/.test(q.id) && typeof q.question === "string" && types.has(q.type) && Number.isInteger(q.marks),
      ).map((q: TeacherQuestion) => ({ ...q, custom: true }));
      setOwnQuestions([...incomingQs, ...ownQuestions.filter((q) => !incomingQs.some((i) => i.id === q.id))]);
      setMessage(`Restored ${incoming.length} ${incoming.length === 1 ? "class" : "classes"} and ${incomingQs.length} ${incomingQs.length === 1 ? "question" : "questions"}.`);
    } catch {
      setMessage("That file couldn't be read. Choose the markmyanswer-classes.json file you saved.");
    } finally {
      if (restoreRef.current) restoreRef.current.value = "";
    }
  }

  const open = classes.find((c) => c.id === openId);
  const svgs = useQrCodes(open);
  const qrReady = !!open && open.students.every((s) => svgs[s.code]);

  return (
    <>
      {open ? (
        <section className="card">
          <button className="link" onClick={() => setOpenId(null)}>← All classes</button>
          <h2>{open.name}</h2>
          <button className="primary" disabled={!open.students.length || !qrReady} onClick={() => onPrintSheet(open, svgs)}>🖨️ Print QR code sheet (A4)</button>
          <p className="hint">Print on A4 paper or sticker sheets, cut out, and have students stick their code inside the front of their book.</p>
          <ul className="student-list">
            {open.students.map((s) => (
              <li key={s.code}>
                <span>{s.name}</span>
                <span className="code">{s.code}</span>
                <button className="link danger" onClick={() => confirm(`Remove ${s.name}? Their QR code will stop showing their name on this phone.`) && update({ ...open, students: open.students.filter((x) => x.code !== s.code) })}>Remove</button>
              </li>
            ))}
          </ul>
          <label className="field">
            <span>Add students <em>(one name per line)</em></span>
            <textarea rows={3} value={addNames} onChange={(e) => setAddNames(e.target.value)} />
          </label>
          <button className="secondary" disabled={!addNames.trim()} onClick={() => {
            const codes = taken();
            update({ ...open, students: [...open.students, ...parseNames(addNames).map((name) => ({ name, code: newCode(codes) }))] });
            setAddNames("");
          }}>Add students</button>
          <p>
            <button className="link danger" onClick={() => {
              if (confirm(`Delete ${open.name} from this phone? Their marks stay saved, but you won't see names for them.`)) {
                setClasses(classes.filter((c) => c.id !== open.id));
                setOpenId(null);
              }
            }}>Delete this class</button>
          </p>
        </section>
      ) : (
        <>
          {classes.length > 0 && (
            <section className="card">
              <h2>Your classes</h2>
              <ul className="class-list">
                {classes.map((c) => (
                  <li key={c.id}>
                    <button className="link" onClick={() => setOpenId(c.id)}>{c.name}</button>
                    <span className="hint">{c.students.length} students</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="card">
            <h2>New class</h2>
            <label className="field">
              <span>Class name</span>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. 10B Business" />
            </label>
            <label className="field">
              <span>Students <em>(one name per line; first names are enough)</em></span>
              <textarea rows={8} value={newStudents} onChange={(e) => setNewStudents(e.target.value)} />
            </label>
            <button className="primary" disabled={!newName.trim() || !newStudents.trim()} onClick={create}>Create class and QR codes</button>
          </section>
        </>
      )}

      <section className="card">
        <h2>Use your Toilet Pass Tracker QR codes</h2>
        <p className="hint">
          In Toilet Pass Tracker, go to Admin → Students, choose a class (or all classes) and tap <strong>Export for MarkMyAnswer</strong>.
          Then choose that file here. Students can then use the QR code they already have, with no new stickers.
        </p>
        <button className="secondary" onClick={() => toiletRef.current?.click()}>Import from Toilet Pass Tracker</button>
        <input ref={toiletRef} type="file" accept=".csv,text/csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importToiletPass(f); }} />
        {toiletMessage && <p className="hint">{toiletMessage}</p>}
      </section>

      <section className="card">
        <h2>Keep your class lists safe</h2>
        <p className="hint">
          Your classes and questions are saved to your account, so they appear on every device you sign in on. Student names are
          locked with your password before they leave this device, so MarkMyAnswer only ever sees the codes. If you forget your
          password the names can&apos;t be recovered, so it&apos;s worth saving a backup file too.
        </p>
        <div className="actions">
          <button className="secondary" disabled={!classes.length} onClick={backup}>Save backup file</button>
          <button className="secondary" onClick={() => restoreRef.current?.click()}>Restore from backup</button>
          <input ref={restoreRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) restore(f); }} />
        </div>
        {message && <p className="hint">{message}</p>}
      </section>
    </>
  );
}

// Inline SVG, so the sheet prints straight away without waiting for images.
function useQrCodes(classList?: ClassList): Record<string, string> {
  const [svgs, setSvgs] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!classList) return;
    let live = true;
    Promise.all(
      classList.students.map(async (s) => [s.code, await QRCode.toString(QR_PREFIX + s.code, { type: "svg", margin: 1, errorCorrectionLevel: "M" })] as const),
    ).then((pairs) => live && setSvgs(Object.fromEntries(pairs)));
    return () => {
      live = false;
    };
  }, [classList]);
  return svgs;
}

function QrSheet({ classList, svgs }: { classList: ClassList; svgs: Record<string, string> }) {
  return (
    <div className="qr-sheet">
      {classList.students.map((s) => (
        <div key={s.code} className="qr-cell">
          <div className="qr" dangerouslySetInnerHTML={{ __html: svgs[s.code] ?? "" }} />
          <strong>{s.name}</strong>
          <span>{classList.name} · {s.code}</span>
        </div>
      ))}
    </div>
  );
}

interface OverviewData {
  students: Record<string, Record<string, { marks: number[]; max: number; last?: string }>>;
}

function OverviewView({ questions, classes, classList, setClassId }: { questions: TeacherQuestion[]; classes: ClassList[]; classList?: ClassList; setClassId: (id: string) => void }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!classList?.students.length) return;
    let live = true;
    fetch("/api/teacher/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codes: classList.students.map((s) => s.code) }),
    })
      .then(async (res) => {
        const json = await res.json();
        if (!live) return;
        if (res.ok) {
          setData(json);
          setError(null);
        } else setError(json.error ?? "The overview couldn't be loaded.");
      })
      .catch(() => live && setError("Couldn't reach MarkMyAnswer. Check your connection and try again."));
    return () => {
      live = false;
    };
  }, [classList]);

  if (!classList) return <section className="card"><p>Add a class first, then marks will appear here.</p></section>;

  const attempted = questions.filter((q) => classList.students.some((s) => data?.students[s.code]?.[q.id]));

  return (
    <section className="card">
      {classes.length > 1 && (
        <label className="field">
          <span>Class</span>
          <select value={classList.id} onChange={(e) => { setData(null); setClassId(e.target.value); }}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      )}
      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="hint">Loading…</p>}
      {data && attempted.length === 0 && <p>No marks yet for {classList.name}.</p>}
      {attempted.map((q) => {
        const rows = classList.students.map((s) => ({ s, r: data!.students[s.code]?.[q.id] }));
        const missing = rows.filter((x) => !x.r).map((x) => x.s.name);
        return (
          <div key={q.id} className="overview-q">
            <h3>({q.marks}) {shortQuestion(q)}</h3>
            <table className="overview">
              <thead><tr><th>Student</th><th>Drafts</th><th>Change</th></tr></thead>
              <tbody>
                {rows.filter((x) => x.r).map(({ s, r }) => {
                  const change = r!.marks.at(-1)! - r!.marks[0];
                  return (
                    <tr key={s.code}>
                      <td>{s.name}</td>
                      <td>{r!.marks.join(" → ")} <span className="hint">/ {r!.max}</span></td>
                      <td className={change > 0 ? "up" : change < 0 ? "down" : ""}>{r!.marks.length > 1 ? (change > 0 ? `+${change}` : change) : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {missing.length > 0 && <p className="hint">Not marked yet: {missing.join(", ")}</p>}
          </div>
        );
      })}
    </section>
  );
}
