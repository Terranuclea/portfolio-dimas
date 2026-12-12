'use client'

export default function ExperienceSection() {
  const experiences = [
    {
      period: '2020 - Present',
      role: 'Founder & CEO',
      company: 'Radiant Energy',
      description: 'Leading energy exploration and geophysical consulting services. Specializing in geothermal and oil & gas projects across Indonesia.',
      tags: ['Leadership', 'Strategy', 'Geophysics']
    },
    {
      period: '2020 - Present',
      role: 'Founder & Principal Consultant',
      company: 'Radiant Energy Consulting',
      description: 'Providing expert consultation on exploration geophysics, well logging, and subsurface characterization for energy sector clients.',
      tags: ['Consulting', 'Technical Analysis', 'Project Management']
    },
  ]

  return (
    <section className="relative py-32 px-6 bg-[rgb(15,23,42)]/30">
      <div className="max-w-6xl mx-auto">
        <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
          02 / EXPERIENCE
        </div>
        <h2 className="text-5xl font-bold gradient-text mb-16">
          Professional Journey
        </h2>

        <div className="space-y-8">
          {experiences.map((exp, i) => (
            <div key={i} className="glass p-8 rounded-2xl hover:border-blue-500/30 transition-all group">
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                {/* Period */}
                <div className="font-mono text-blue-400 text-sm md:w-40 flex-shrink-0">
                  {exp.period}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                    {exp.role}
                  </h3>
                  <div className="text-blue-300 font-medium mb-4">
                    {exp.company}
                  </div>
                  <p className="text-white/70 leading-relaxed mb-4">
                    {exp.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {exp.tags.map((tag, j) => (
                      <span key={j} className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-xs font-mono text-blue-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Decoration */}
                <div className="hidden md:block w-2 h-2 bg-blue-500 rounded-full mt-3 group-hover:scale-150 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
