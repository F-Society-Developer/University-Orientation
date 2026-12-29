import Reveals from "@/components/Reveals";
import Demo from "@/components/landing/Demo";
import Factors from "@/components/landing/Factors";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import Questions from "@/components/landing/Questions";
import Reliability from "@/components/landing/Reliability";
import Road from "@/components/landing/Road";
import Steps from "@/components/landing/Steps";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <div className="road-zone">
          <Road />
          <Demo />
          <Steps />
          <Factors />
          <Reliability />
          <Questions />
        </div>
      </main>
      <Footer />
      <Reveals />
    </>
  );
}
