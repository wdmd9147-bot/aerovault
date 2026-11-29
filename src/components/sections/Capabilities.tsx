import { Cpu, Layers, Orbit, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { RevealText } from "@/components/motion/RevealText";
import { Reveal } from "@/components/motion/Reveal";

const ITEMS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Orbit, title: "Trajectory design", body: "Patched-conic and n-body solvers with live porkchop plots." },
  { icon: Rocket, title: "Propulsion sim", body: "Model thrust curves, staging and Δv budgets in real time." },
  { icon: Layers, title: "Digital twins", body: "Physically based models of every subsystem, versioned." },
  { icon: Cpu, title: "GPU compute", body: "Monte-Carlo dispersions on thousands of parallel runs." },
  { icon: ShieldCheck, title: "Flight-grade", body: "Traceable requirements and verification built in." },
  { icon: Sparkles, title: "Cinematic review", body: "Present missions as interactive, shareable 3D stories." },
];

export function Capabilities() {
  return (
    <section id="platform" className="relative bg-bg px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <p className="eyebrow mb-6">
            <span className="text-accent">04</span> — Platform
          </p>
        </Reveal>
        <RevealText as="h2" className="display max-w-3xl text-[clamp(2.25rem,5.5vw,4.75rem)]">
          Everything a mission needs, <em className="serif-accent">in one vault</em>.
        </RevealText>

        <Reveal stagger={0.08} className="mt-16 grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="card group bg-bg p-8 md:p-10">
              <Icon className="size-6 text-accent transition-transform duration-700 group-hover:-translate-y-1" strokeWidth={1.5} />
              <h3 className="mt-10 text-xl font-medium tracking-tight">{title}</h3>
              <p className="mt-2 text-muted">{body}</p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
