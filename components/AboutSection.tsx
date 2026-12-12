'use client'

export default function AboutSection() {
  return (
    <section className="relative py-32 px-6 blueprint-grid">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Left: Title */}
          <div className="sticky top-32">
            <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
              01 / PROFILE
            </div>
            <h2 className="text-5xl font-bold gradient-text mb-6">
              About
            </h2>
            <div className="w-20 h-1 bg-blue-500/50" />
          </div>

          {/* Right: Content */}
          <div className="space-y-6 text-white/70 text-lg leading-relaxed">
            <p>
              Engineer and researcher specializing in <span className="text-blue-400">exploration geophysics</span>, 
              with deep expertise in <span className="text-blue-400">geothermal energy</span> and 
              <span className="text-blue-400"> oil & gas exploration</span>.
            </p>
            <p>
              As the founder of <span className="text-white font-medium">Radiant Energy</span> and 
              <span className="text-white font-medium"> Radiant Energy Consulting</span>, I lead projects 
              that push the boundaries of subsurface exploration and energy resource optimization.
            </p>
            <p>
              My work encompasses advanced geophysical methods including seismic analysis, well logging, 
              geoelectric surveys, and electromagnetic exploration techniques. I am particularly interested 
              in the intersection of <span className="text-purple-400">nuclear energy</span> and 
              <span className="text-purple-400"> advanced drilling technologies</span>.
            </p>

            {/* Focus areas */}
            <div className="grid grid-cols-2 gap-4 pt-8">
              {[
                'Seismic Analysis',
                'Well Logging',
                'Geoelectric Surveys',
                'EM Exploration',
                'Geothermal Systems',
                'Drilling Technology',
                'Nuclear Energy',
                'Resource Optimization'
              ].map((skill, i) => (
                <div key={i} className="glass px-4 py-3 rounded-lg font-mono text-sm text-blue-300">
                  → {skill}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
