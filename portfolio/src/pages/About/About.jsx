import './About.css';

export default function About() {
  return (
    <div className="slide-container">
      <div className="about-header">
        <span className="tagline">Background</span>
        <span className="slide-tag">*Section 01*</span>
      </div>

      <h1 className="about-title">Academic & Engineering Foundation</h1>

      <p className="about-subtitle">
        Core theoretical principles paired with hands-on systems development.
      </p>

      <div className="about-deck">
        <p>
          I am a 3rd year undergraduate Computer Science and Engineering student focused on building robust and reliable software systems. Currently learning all the algorithms by working on different projects.
        </p>

        <p>
          Key foundational focus areas include Data Structures, Operating Systems, Database Management Systems, and Object-Oriented Software Design. I approach engineering problems by breaking complex requirements into modular and maintainable components.
        </p>

        <p>
          Beyond coursework, I am focusing on Artificial Intelligence and Machine Learning, with an interest in developing intelligent systems, exploring data-driven solutions, and applying machine learning concepts to real-world engineering problems.
        </p>
      </div>
    </div>
  );
}