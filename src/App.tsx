import HeroSection from "./components/Sections/Hero/HeroSection";
import HowItWorksSection from "./components/Sections/HowItWork/HowItWorksSection";
import StatsSection from "./components/Sections/Stats/StatsSection";
import ContactSection from "./components/Sections/Contact/ContactSection";
import OurImpact from "./components/Sections/OurImpact/OurImpact";
import Footer from "./components/Footer/Footer";
import RevealOnScroll from "./components/RevealOnScroll/RevealOnScroll";
import "./App.css";

/** Página inicial (rota "/"). */
export default function App() {
  return (
    <div className="App">
      <RevealOnScroll><HeroSection /></RevealOnScroll>
      <RevealOnScroll><StatsSection /></RevealOnScroll>
      <RevealOnScroll><HowItWorksSection /></RevealOnScroll>
      <RevealOnScroll><OurImpact /></RevealOnScroll>
      <RevealOnScroll><ContactSection /></RevealOnScroll>
      <Footer />
    </div>
  );
}
