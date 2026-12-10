import Image from "next/image";
import Marker from "./Marker";
import { PRACTICE_QUESTIONS } from "@/lib/questions";

export default function Home() {
  return (
    <main className="page">
      <header className="hero">
        <h1>
          <Image className="logo" src="/logo.png" alt="MarkMyAnswer" width={521} height={301} priority />
        </h1>
      </header>

      <Marker questions={PRACTICE_QUESTIONS} />

      <footer className="footer">
        <p><a href="/teacher">Teachers: scan, mark and print feedback labels</a></p>
      </footer>
    </main>
  );
}
