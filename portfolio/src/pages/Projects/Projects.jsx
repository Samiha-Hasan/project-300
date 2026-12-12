import { projectsList } from '../../data/portfolioData';
import './Projects.css';

export default function Projects() {
  return (
    <div className="projects-viewport">
      <div className="projects-header">
        <span className="tagline">Selected Works</span>
        <span className="slide-tag">*Section 03*</span>
      </div>

      <h1 className="projects-title">Featured Engineering</h1>
      <p className="projects-subtitle">
        A selection of systems, tools, and platforms built from the ground up.
      </p>

      <div className="projects-grid">
        {projectsList.map((project, index) => (
          <a
            key={project.id || index}
            href="https://www.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="project-card"
          >
            <div>
              {project.tagline && (
                <span className="project-tagline">{project.tagline}</span>
              )}

              <h2 className="project-name">{project.title}</h2>

              <p className="project-desc">{project.description}</p>

              <div className="project-tech">
                {project.tech.map((t, i) => (
                  <span key={i} className="tech-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="project-links">
              {project.github && (
                <span className="project-link">
                  Source Code ↗
                </span>
              )}

              {project.live && (
                <span className="project-link">
                  Live Demo ↗
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}