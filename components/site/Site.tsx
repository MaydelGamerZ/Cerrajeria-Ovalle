"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import About from "./About";
import Faq from "./Faq";
import { Closing, Footer, MobileBar, ScrollBar } from "./Footer";
import Gallery from "./Gallery";
import Header from "./Header";
import Hero from "./Hero";
import History from "./History";
import KeySection from "./KeySection";
import Location from "./Location";
import Request from "./Request";
import Services from "./Services";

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
        <KeySection onOpenService={setService} />
        <Services open={service} onOpen={setService} onClose={close} />
        <About />
        <Gallery />
        <History />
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
