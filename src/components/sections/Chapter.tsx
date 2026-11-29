import type { ReactNode } from "react";
import { RevealText } from "@/components/motion/RevealText";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

export type ChapterProps = {
  id?: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  stats?: { value: string; label: string }[];
};

/**
 * A full-height storytelling chapter. Chapters are transparent so the fixed
 * 3D scene behind them is visible; the camera rig moves one shot per chapter.
 */
export function Chapter({ id, index, eyebrow, title, children, align = "left", stats }: ChapterProps) {
  return (
    <section id={id} className="relative flex min-h-[120svh] items-center px-4 py-32 md:px-8">
      <div className={cn("mx-auto flex w-full max-w-7xl", align === "right" && "md:justify-end")}>
        <div className="max-w-xl">
          <Reveal>
            <p className="eyebrow mb-6">
              <span className="text-accent">{index}</span> — {eyebrow}
            </p>
          </Reveal>
          <RevealText as="h2" className="display text-[clamp(2.25rem,5.5vw,4.75rem)]">
            {title}
          </RevealText>
          <RevealText className="mt-6 text-lg text-muted">{children}</RevealText>
          {stats ? (
            <Reveal stagger={0.1} className="mt-12 grid grid-cols-3 gap-6 border-t border-line pt-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="font-mono text-2xl tracking-tight md:text-3xl">{s.value}</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">{s.label}</div>
                </div>
              ))}
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
