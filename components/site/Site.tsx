"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import Experience from "./Experience";
import Faq from "./Faq";
import { Closing, Footer, MobileBar, ScrollBar } from "./Footer";
import Gallery from "./Gallery";
import Header from "./Header";
import Hero from "./Hero";
import Location from "./Location";
import Request from "./Request";
import Services from "./Services";
import TechnologyExperience from "./TechnologyExperience";

export default function Site() {
  const [service, setService] = useState<string | null>(null);
  const close = useCallback(() => setService(null), []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#contenido" className="skip">
        Saltar al contenido
      </a>
      <ScrollBar />
      <Header />
      <main id="contenido">
        <Hero />
        <Services open={service} onOpen={setService} onClose={close} />
        <TechnologyExperience onOpenService={setService} />
        <Experience />
        <Gallery />
        <Request />
        <Location />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <MobileBar />
    </MotionConfig>
  );
}
