import { Hero } from "@/components/landing/Hero";
import {
  ClosingCta,
  HowItWorks,
  Problem,
  Regulation,
  SiteFooter,
  SiteHeader,
  Users,
} from "@/components/landing/Sections";

export default function Home() {
  return (
    <>
      <a
        href="#utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-panel focus:px-4 focus:py-2"
      >
        Lewati ke konten
      </a>
      <SiteHeader />
      <main id="utama" tabIndex={-1}>
        <Hero />
        <Problem />
        <HowItWorks />
        <Regulation />
        <Users />
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
