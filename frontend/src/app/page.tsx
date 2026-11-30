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
      <SiteHeader />
      <main id="utama">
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
