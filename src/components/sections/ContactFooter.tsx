import { ArrowUpRight, Orbit } from "lucide-react";
import { RevealText } from "@/components/motion/RevealText";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";

export function ContactFooter() {
  return (
    <footer id="contact" className="relative bg-bg px-4 pb-10 pt-24 md:px-8 md:pt-40">
      <div className="mx-auto max-w-7xl">
        <RevealText as="h2" by="words" className="display text-[clamp(2.75rem,8vw,7.5rem)]">
          Ready for <em className="serif-accent">launch</em>?
        </RevealText>
        <div className="mt-10">
          <Magnetic>
            <Button href="mailto:hello@example.com" icon={<ArrowUpRight className="size-4" />}>
              Start a mission
            </Button>
          </Magnetic>
        </div>
        <div className="mt-24 flex flex-col justify-between gap-4 border-t border-line pt-6 text-sm text-muted md:flex-row">
          <span className="flex items-center gap-2">
            <Orbit className="size-4" strokeWidth={1.5} /> AeroVault
          </span>
          <span className="font-mono text-xs">Built with three.js, R3F, GSAP, Theatre.js & Lenis</span>
        </div>
      </div>
    </footer>
  );
}
