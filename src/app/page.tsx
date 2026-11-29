import { Experience } from "@/components/canvas/lazy";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Hero } from "@/components/sections/Hero";
import { Chapter } from "@/components/sections/Chapter";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { Capabilities } from "@/components/sections/Capabilities";
import { ContactFooter } from "@/components/sections/ContactFooter";

export default function Home() {
  return (
    <>
      <Experience storySelector="#story" />
      <ScrollProgress />
      <SiteHeader />

      <main>
        {/* The camera in <Experience /> moves one shot per child of #story. */}
        <div id="story">
          <Hero />
          <Chapter
            id="mission"
            index="01"
            eyebrow="Mission design"
            title={
              <>
                Plan every <em className="serif-accent">orbit</em> with precision.
              </>
            }
            align="right"
            stats={[
              { value: "0.3 m", label: "Position error" },
              { value: "12k", label: "Bodies" },
              { value: "60 fps", label: "Real-time" },
            ]}
          >
            Inclinations, phasing and rendezvous windows, visualised live around a physically lit
            planet. Iterate on a trajectory and watch the consequences instantly.
          </Chapter>
          <Chapter
            id="propulsion"
            index="02"
            eyebrow="Propulsion"
            title={
              <>
                Thrust you can <em className="serif-accent">see</em>.
              </>
            }
            stats={[
              { value: "321 s", label: "Isp" },
              { value: "440 N", label: "Thrust" },
              { value: "2.1 km/s", label: "Δv" },
            ]}
          >
            Fly the camera alongside your spacecraft. Tune burns, staging and attitude control, and
            review every manoeuvre as a cinematic sequence.
          </Chapter>
          <Chapter
            index="—"
            eyebrow="Deep space"
            title={
              <>
                From low orbit to the <em className="serif-accent">outer system</em>.
              </>
            }
            align="right"
          >
            Pull back to see the whole mission architecture: every asset, every orbit, every
            dependency, in one coherent model.
          </Chapter>
        </div>

        <ProductShowcase />
        <Capabilities />
      </main>

      <ContactFooter />
    </>
  );
}
