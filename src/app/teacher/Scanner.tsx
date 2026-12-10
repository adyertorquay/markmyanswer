"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";

// Reads a QR code from the phone's back camera. Uses the built-in
// BarcodeDetector where the browser has one (Android Chrome), otherwise jsQR
// (iPhone Safari).
export default function Scanner({ onScan }: { onScan: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const onScanRef = useRef(onScan);
  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    type Detector = { detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]> };
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    let detector: Detector | null = null;
    try {
      detector = BD ? new BD({ formats: ["qr_code"] }) : null;
    } catch {
      detector = null;
    }
    let frame = 0;

    // jsQR works everywhere; every other frame it also tries light-on-dark codes.
    function readWithJsQR(video: HTMLVideoElement): string | null {
      if (!ctx) return null;
      const scale = Math.min(1, 800 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return jsQR(image.data, image.width, image.height, { inversionAttempts: frame % 2 ? "attemptBoth" : "dontInvert" })?.data ?? null;
    }

    async function tick() {
      const video = videoRef.current;
      if (stopped || !video) return;
      if (video.readyState >= 2 && video.videoWidth) {
        let text: string | null = null;
        frame++;
        // The built-in detector is fast where it works, but on some browsers
        // it exists and never finds anything, so jsQR always runs as well.
        if (detector) {
          try {
            // Some iPhones have a detector that never answers; give up on it if so.
            const found = await Promise.race([
              detector.detect(video),
              new Promise<never>((_, reject) => setTimeout(() => reject(new Error("slow")), 600)),
            ]);
            text = found[0]?.rawValue ?? null;
          } catch {
            detector = null;
          }
        }
        if (!text) {
          try {
            text = readWithJsQR(video);
          } catch {
            // Try again on the next frame.
          }
        }
        if (text && !stopped) {
          onScanRef.current(text);
          return;
        }
      }
      timer = setTimeout(tick, 150);
    }

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play().catch(() => {});
        // Ask for continuous focus where the camera supports it, so close-up codes are sharp.
        const track = stream.getVideoTracks()[0];
        const caps = (track.getCapabilities?.() ?? {}) as { focusMode?: string[] };
        if (caps.focusMode?.includes("continuous")) {
          track.applyConstraints({ advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet] }).catch(() => {});
        }
        tick();
      } catch {
        setError("The camera couldn't be opened. Allow camera access for this site in your browser settings, or choose the student from the list below.");
      }
    })();

    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="scanner">
      {error ? (
        <p className="error" role="alert">{error}</p>
      ) : (
        <>
          <video ref={videoRef} playsInline muted autoPlay />
          <div className="scanner-frame" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
