import Home from './pages/Home/Home';
import About from './pages/About/About';
import Skills from './pages/Skills/Skills';
import Projects from './pages/Projects/Projects';
import Contact from './pages/Contact/Contact';
import './App.css';

export default function App() {
  return (
    <div className="portfolio-app">
      {/* Sticky Top Navigation */}
      <header className="slide-nav">
        <div className="nav-brand">Portfolio</div>
        <nav className="nav-tabs">
          <a href="#home" className="nav-btn">Home</a>
          <a href="#about" className="nav-btn">About</a>
          <a href="#skills" className="nav-btn">Skills</a>
          <a href="#projects" className="nav-btn">Projects</a>
          <a href="#contact" className="nav-btn">Contact</a>
        </nav>
      </header>

      {/* All sections stacked together vertically */}
      <main className="portfolio-content">
        <section id="home">
          <Home />
        </section>

        <section id="about">
          <About />
        </section>

        <section id="skills">
          <Skills />
        </section>

        <section id="projects">
          <Projects />
        </section>

        <section id="contact">
          <Contact />
        </section>
      </main>
    </div>
  );
}