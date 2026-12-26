import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ScrollFade({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ overflow: false, scrolled: false, end: true });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const overflow = max > 4;
      setEdge({
        overflow,
        scrolled: overflow && el.scrollLeft > 4,
        end: !overflow || el.scrollLeft >= max - 4,
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "scroll-fade-x",
        edge.overflow && "is-overflow",
        edge.scrolled && "is-scrolled",
        edge.end && "is-end",
        className,
      )}
    >
      {children}
    </div>
  );
}
