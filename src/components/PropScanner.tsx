import { useEffect, useRef, useState } from "react";

export default function PropScanner({ onScan }: { onScan: (value: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let closed = false;
    let controls: { stop(): void } | undefined;

    async function start() {
      const { BrowserMultiFormatReader } = await import("@zxing/browser");
      if (closed || !video.current) return;
      controls = await new BrowserMultiFormatReader().decodeFromConstraints(
        { audio: false, video: { facingMode: { ideal: "environment" } } },
        video.current,
        (result, _error, scanner) => {
          const value = result?.getText().trim();
          if (!closed && value) {
            closed = true;
            scanner.stop();
            onScan(value);
          }
        },
      );
      if (closed) controls.stop();
    }

    start().catch(() => {
      if (!closed) setFailed(true);
    });
    return () => {
      closed = true;
      controls?.stop();
    };
  }, [onScan]);

  return (
    <div className="lookup-camera">
      {failed
        ? <p role="alert">Camera unavailable. Allow camera access or enter the prop ID.</p>
        : <video ref={video} autoPlay muted playsInline aria-label="Camera scanner" />}
    </div>
  );
}
