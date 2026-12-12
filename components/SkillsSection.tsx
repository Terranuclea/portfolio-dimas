'use client'

export default function SkillsSection() {
  const skillCategories = [
    {
      category: 'Geophysical Methods',
      skills: ['Seismic Analysis', '2D/3D Seismic Interpretation', 'Well Logging', 'Wireline Logging', 'Geoelectric Surveys', 'EM Exploration', 'Gravity & Magnetic Surveys']
    },
    {
      category: 'Energy Exploration',
      skills: ['Oil & Gas Exploration', 'Geothermal Systems', 'Reservoir Characterization', 'Resource Assessment', 'Drilling Technology', 'Production Optimization']
    },
    {
      category: 'Technical Tools',
      skills: ['Petrel', 'Kingdom', 'Techlog', 'GeoGraphix', 'OpendTect', 'MATLAB', 'Python (Geophysics)', 'Subsurface Modeling']
    },
    {
      category: 'Research Interests',
      skills: ['Nuclear Energy', 'Advanced Drilling', 'Enhanced Recovery', 'Carbon Sequestration', 'Renewable Integration', 'Sustainable Energy']
    }
  ]

  return (
    <section className="relative py-32 px-6 bg-[rgb(15,23,42)]/30">
      <div className="max-w-6xl mx-auto">
        <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
          04 / EXPERTISE
        </div>
        <h2 className="text-5xl font-bold gradient-text mb-16">
          Technical Skills
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {skillCategories.map((cat, i) => (
            <div key={i} className="glass p-8 rounded-2xl">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <span className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center font-mono text-sm text-blue-400">
                  0{i + 1}
                </span>
                {cat.category}
              </h3>
              <div className="space-y-3">
                {cat.skills.map((skill, j) => (
                  <div key={j} className="flex items-center gap-3 text-white/70 hover:text-blue-400 transition-colors group">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full group-hover:scale-150 transition-transform" />
                    <span>{skill}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
