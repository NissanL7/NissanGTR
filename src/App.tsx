import { AudioProvider } from "./audio/AudioProvider";
import Navigation from "./components/Navigation";
import ScrollManager from "./components/ScrollManager";
import Hero from "./components/Hero";
import Bloodline from "./components/Bloodline";
import Takumi from "./components/Takumi";
import VelocityFilm from "./components/VelocityFilm";
import Dynamometer from "./components/Dynamometer";
import Attesa from "./components/Attesa";
import Control from "./components/Control";
import Specification from "./components/Specification";
import Departure from "./components/Departure";

export default function App() {
  return (
    <AudioProvider>
      <ScrollManager />
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Bloodline />
        <Takumi />
        <VelocityFilm />
        <Dynamometer />
        <Attesa />
        <Control />
        <Specification />
        <Departure />
      </main>
    </AudioProvider>
  );
}
