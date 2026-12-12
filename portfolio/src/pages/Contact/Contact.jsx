import { personalInfo } from '../../data/portfolioData';
import './Contact.css';

export default function Contact() {
  return (
    <div className="contact-viewport">
      <div className="contact-header">
        <span className="tagline">Reach Out</span>
        <span className="slide-tag">*Section 04*</span>
      </div>

      <h1 className="contact-title">Let's Connect</h1>
      <p className="contact-subtitle">
        Have an open role, an interesting project, or just want to discuss software engineering? Feel free to reach out.
      </p>

      <div className="contact-card">
        <div className="contact-methods">
          {/* Direct Email */}
          <div className="method-item">
            <span className="method-label">Direct Email</span>
            <a
              href={`mailto:${personalInfo.email}`}
              className="method-link"
            >
              {personalInfo.email} ↗
            </a>
          </div>

          {/* GitHub */}
          <div className="method-item">
            <span className="method-label">GitHub</span>
            <a
              href={personalInfo.github || "https://github.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="method-link"
            >
              github.com/profile ↗
            </a>
          </div>

          {/* LinkedIn */}
          <div className="method-item">
            <span className="method-label">LinkedIn</span>
            <a
              href={personalInfo.linkedin || "https://linkedin.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="method-link"
            >
              linkedin.com/in/profile ↗
            </a>
          </div>

          {/* Facebook */}
          <div className="method-item">
            <span className="method-label">Facebook</span>
            <a
              href={personalInfo.facebook || "https://facebook.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="method-link"
            >
              facebook.com/profile ↗
            </a>
          </div>
        </div>

        {/* Footer Note */}
        <p className="contact-footer-note">
          Based in Sylhet, Bangladesh • Available for internships, remote collaborations, and engineering roles.
        </p>
      </div>
    </div>
  );
}