import { ArrowDown, ArrowUpRight } from "lucide-react";
import { RevealText } from "@/components/motion/RevealText";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative flex min-h-svh flex-col justify-end px-4 pb-16 pt-32 md:px-8 md:pb-24">
      <div className="mx-auto w-full max-w-7xl">
        <Reveal trigger="load" delay={0.2}>
          <p className="eyebrow mb-6">Mission design platform — v1.0</p>
        </Reveal>
        <RevealText as="h1" trigger="load" className="display max-w-5xl text-[clamp(3rem,9vw,8.5rem)]">
          Engineer the <em className="serif-accent">next</em> orbit.
        </RevealText>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <RevealText trigger="load" delay={0.4} className="max-w-md text-balance text-lg text-muted">
            Model trajectories, simulate propulsion and stage entire missions in a real-time,
            physically based 3D environment.
          </RevealText>
          <Reveal trigger="load" delay={0.6} className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button href="#showcase" icon={<ArrowUpRight className="size-4" />}>
                Explore AV-1
              </Button>
            </Magnetic>
            <Button href="#mission" variant="ghost" icon={<ArrowDown className="size-4" />}>
              Scroll the mission
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
