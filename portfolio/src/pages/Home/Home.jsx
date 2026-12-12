import { personalInfo } from '../../data/portfolioData';
import './Home.css';

export default function Home() {
  return (
    <div className="hero-viewport">
      <div className="hero-text-side">
        <span className="tagline">Computer Science & Engineering</span>

        <h1>Building My Way Through Tech</h1>

        <p>
          Hi, I am {personalInfo.name}. I am a Computer Science and Engineering student interested in software development, system design, and building practical web applications.

        </p>

        <div className="hero-buttons">
          <a href="#projects" className="btn-gradient">
            Explore Work &rarr;
          </a>
          <a href="#contact" className="btn-outline">
            Get In Touch
          </a>
        </div>
      </div>

      <div className="hero-visual-side">
        <div className="glow-backdrop"></div>
        <img
          src="/profile.jpg"
          alt={personalInfo.name}
        />
      </div>
    </div>
  );
}