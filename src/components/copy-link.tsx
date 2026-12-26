import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function CopyLink({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={cn(
        "pressable inline-grid min-h-8 items-center rounded-full px-2.5 text-[0.78rem] font-medium text-muted transition-colors duration-150 hover:bg-accent-soft hover:text-ink",
        className,
      )}
      aria-live="polite"
    >
      <span className={cn("col-start-1 row-start-1", copied && "invisible")}>Copy link</span>
      <span className={cn("col-start-1 row-start-1", !copied && "invisible")} aria-hidden={!copied}>
        Copied
      </span>
    </button>
  );
}
