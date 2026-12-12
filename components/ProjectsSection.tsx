'use client'

export default function ProjectsSection() {
  const projects = [
    {
      title: 'Geothermal Exploration Initiative',
      description: 'Leading comprehensive geothermal resource assessment across Indonesian volcanic regions using advanced geophysical methods.',
      tags: ['Geothermal', 'Exploration', 'Indonesia'],
      status: 'Ongoing'
    },
    {
      title: 'Oil Field Characterization',
      description: 'Subsurface characterization and production optimization for mature oil fields using integrated geophysical analysis.',
      tags: ['Oil & Gas', 'Reservoir Analysis', 'Production'],
      status: 'Active'
    },
    {
      title: 'Seismic Data Integration Platform',
      description: 'Development of integrated platform for 3D seismic interpretation and well log correlation.',
      tags: ['Technology', 'Software', 'Innovation'],
      status: 'Development'
    }
  ]

  return (
    <section className="relative py-32 px-6 blueprint-grid">
      <div className="max-w-6xl mx-auto">
        <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
          05 / WORK
        </div>
        <h2 className="text-5xl font-bold gradient-text mb-16">
          Featured Projects
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, i) => (
            <div key={i} className="glass p-8 rounded-2xl hover:border-blue-500/30 transition-all group relative overflow-hidden">
              {/* Status badge */}
              <div className="absolute top-6 right-6">
                <div className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-xs font-mono text-green-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  {project.status}
                </div>
              </div>

              <h3 className="text-2xl font-bold text-white mb-4 pr-24 group-hover:text-blue-400 transition-colors">
                {project.title}
              </h3>
              
              <p className="text-white/70 leading-relaxed mb-6">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, j) => (
                  <span key={j} className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-xs font-mono text-blue-300">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Corner decoration */}
              <div className="absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-blue-500/20 group-hover:border-blue-500/50 transition-colors" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
