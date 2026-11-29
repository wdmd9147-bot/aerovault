"use client";

import { useState } from "react";
import { Gauge, Move3d, Satellite, Sparkles } from "lucide-react";
import { ShowcaseScene } from "@/components/canvas/lazy";
import type { Hotspot } from "@/components/canvas/scenes/ShowcaseScene";
import type { SpacecraftFinish } from "@/components/canvas/objects/Spacecraft";
import { RevealText } from "@/components/motion/RevealText";
import { Reveal } from "@/components/motion/Reveal";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/cn";

const FINISHES: { id: SpacecraftFinish; label: string }[] = [
  { id: "gold", label: "Gold MLI" },
  { id: "titanium", label: "Titanium" },
  { id: "stealth", label: "Stealth" },
];

const HOTSPOTS: (Hotspot & { body: string })[] = [
  { id: "antenna", label: "High-gain antenna", position: [0, 1.3, 0.05], body: "1.1 m Ka-band dish, 600 Mbps downlink to deep-space network." },
  { id: "array", label: "Solar arrays", position: [1.9, 0, 0], body: "Triple-junction GaAs cells, 4.2 kW at 1 AU, single-axis tracking." },
  { id: "engine", label: "Main engine", position: [0, -1.25, 0], body: "Bipropellant 440 N engine, 321 s specific impulse." },
];

/** Interactive product section: DOM controls drive the 3D scene via props. */
export function ProductShowcase() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [finish, setFinish] = useState<SpacecraftFinish>("gold");
  const [deployed, setDeployed] = useState(true);
  const [thrust, setThrust] = useState(0.6);
  const [hotspot, setHotspot] = useState<string | null>("array");
  const active = HOTSPOTS.find((h) => h.id === hotspot);

  return (
    <section id="showcase" className="relative bg-bg px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal>
              <p className="eyebrow mb-6">
                <span className="text-accent">03</span> — Hardware
              </p>
            </Reveal>
            <RevealText as="h2" className="display text-[clamp(2.25rem,5.5vw,4.75rem)]">
              AV-1 <em className="serif-accent">orbital</em> module
            </RevealText>
          </div>
          <Reveal className="flex items-center gap-2 text-sm text-muted">
            <Move3d className="size-4" /> Drag to inspect
          </Reveal>
        </div>

        <div ref={ref} className="relative overflow-hidden rounded-[2rem] border border-line">
          <div className="aspect-[4/5] w-full sm:aspect-[16/10]">
            <ShowcaseScene
              finish={finish}
              deploy={deployed ? 1 : 0}
              thrust={thrust}
              hotspots={HOTSPOTS}
              activeHotspot={hotspot}
              onHotspot={setHotspot}
              active={inView}
            />
          </div>

          {active ? (
            <div className="glass pointer-events-none absolute left-4 top-4 max-w-xs rounded-2xl p-5 md:left-6 md:top-6">
              <div className="eyebrow mb-2 text-accent">{active.label}</div>
              <p className="text-sm text-fg/90">{active.body}</p>
            </div>
          ) : null}

          <div className="glass absolute inset-x-4 bottom-4 flex flex-col gap-4 rounded-2xl p-4 md:inset-x-auto md:right-6 md:bottom-6 md:w-96">
            <fieldset>
              <legend className="eyebrow mb-2 flex items-center gap-2">
                <Sparkles className="size-3.5" /> Finish
              </legend>
              <div className="grid grid-cols-3 gap-1 rounded-full border border-line p-1">
                {FINISHES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinish(f.id)}
                    aria-pressed={finish === f.id}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs transition-colors",
                      finish === f.id ? "bg-fg text-bg" : "text-muted hover:text-fg",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center justify-between gap-4">
              <label className="flex flex-1 items-center gap-3 text-xs text-muted">
                <Gauge className="size-4 shrink-0" />
                Thrust
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={thrust}
                  onChange={(e) => setThrust(Number(e.target.value))}
                  className="range flex-1"
                />
              </label>
              <button
                type="button"
                onClick={() => setDeployed((d) => !d)}
                aria-pressed={deployed}
                className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs transition-colors hover:border-fg/60"
              >
                <Satellite className="size-3.5" /> {deployed ? "Stow" : "Deploy"} arrays
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
