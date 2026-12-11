import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { PRACTICE_QUESTIONS } from "@/lib/questions";
import { sharedStorageMissing } from "@/lib/redis";
import { currentTeacher, teacherModeEnabled } from "@/lib/teacher";
import TeacherApp, { type TeacherQuestion } from "./TeacherApp";
import TeacherLogin from "./TeacherLogin";
import "./teacher.css";

export const metadata: Metadata = {
  title: "Teacher mode | MarkMyAnswer",
  robots: { index: false, follow: false },
};

export default function TeacherPage() {
  return (
    <Suspense fallback={<main className="page"><p className="hint center">Loading…</p></main>}>
      <TeacherGate />
    </Suspense>
  );
}

async function TeacherGate() {
  // Read the password setting and sign-in at request time, not when the site is built.
  await connection();
  if (!teacherModeEnabled()) {
    return (
      <main className="page">
        <section className="card">
          <h1 className="teacher-title">Teacher mode</h1>
          <p>Teacher mode isn&apos;t switched on yet. Add a <strong>TEACHER_PASSWORD</strong> (at least 8 characters) in the Vercel project settings, then redeploy. Teachers use it as the sign-up code to create their own accounts.</p>
        </section>
      </main>
    );
  }

  if (sharedStorageMissing()) {
    return (
      <main className="page">
        <section className="card">
          <h1 className="teacher-title">Teacher mode</h1>
          <p>Teacher accounts are saved in the site&apos;s Upstash database, but it isn&apos;t connected to this site yet. In Vercel, open the project, go to <strong>Storage</strong>, connect the Upstash database, then redeploy.</p>
        </section>
      </main>
    );
  }

  const teacher = await currentTeacher();
  if (!teacher) return <TeacherLogin />;

  // Only what the teacher page needs: no case studies or mark schemes.
  const questions: TeacherQuestion[] = PRACTICE_QUESTIONS.map((q) => ({
    id: q.id,
    theme: q.theme,
    section: q.section,
    featured: q.featured,
    marks: q.marks,
    type: q.type,
    question: q.question,
  }));
  return <TeacherApp questions={questions} username={teacher} />;
}
