import Background from "@/components/Background";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Stack from "@/components/Stack";
import Journey from "@/components/Journey";
import Certificates from "@/components/Certificates";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Overlays from "@/components/Overlays";
import { loaderHtml } from "@/lib/loader";
import NotifyPrompt from "@/components/NotifyPrompt";
import ChatWidget from "@/components/chat/Widget";
import Engine from "@/components/Engine";

export default function Page() {
  return (
    <>
      <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: loaderHtml }} />
      <Background />
      <Header />
      <main>
        <Hero />
        <About />
        <Projects />
        <Stack />
        <Journey />
        <Certificates />
        <Contact />
      </main>
      <Footer />
      <Overlays />
      <Engine />
      <NotifyPrompt />
      <ChatWidget />
    </>
  );
}
