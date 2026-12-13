import Preloader from "@/components/Preloader";
import SectionDot from "@/components/SectionDot";
import ScrollMotion from "@/components/ScrollMotion";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import FieldBand from "@/components/FieldBand";
import About from "@/components/About";
import Education from "@/components/Education";
import CertWall from "@/components/CertWall";
import { certWallItems } from "@/content/certWall";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import DraftingCursor from "@/components/DraftingCursor";
import UserCursor from "@/components/UserCursor";

export default function Home() {
  return (
    <main>
      <Preloader />
      <SectionDot />
      <ScrollMotion />
      <Hero />
      <Ticker />
      <FieldBand />
      <About />
      <Education />
      <CertWall items={certWallItems()} />
      <Skills />
      <Contact />
      <DraftingCursor standDownSelector="#credentials" />
      <UserCursor name="user" zone="#credentials" />
    </main>
  );
}