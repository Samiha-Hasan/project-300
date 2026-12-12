import './Skills.css';

export default function Skills() {
  const skillCategories = [
    {
      title: 'Frontend & Interfaces',
      skills: ['React.js', 'JavaScript (ES6+)', 'Vite', 'CSS Modules', 'HTML5', 'Responsive Design']
    },
    {
      title: 'Systems & Languages',
      skills: ['C / C++', 'Java', 'Python', 'Linux', 'Socket Programming', 'Data Structures']
    },
    {
      title: 'Database & Tools',
      skills: ['PostgreSQL', 'SQL', 'Git & GitHub', 'REST APIs', 'JDBC', 'VS Code']
    }
  ];

  return (
    <div className="skills-viewport">
      <div className="skills-header">
        <span className="tagline">Competencies</span>
        <span className="slide-tag">*Section 02*</span>
      </div>

      <h1 className="skills-title">Technical Toolbox</h1>
      <p className="skills-subtitle">
        Core technologies, programming languages, and engineering tools I work with.
      </p>

      <div className="skills-grid">
        {skillCategories.map((category, index) => (
          <div key={index} className="skill-category-card">
            <h2 className="category-title">{category.title}</h2>
            <div className="skill-tags">
              {category.skills.map((skill, i) => (
                <span key={i} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}