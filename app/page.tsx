'use client'

import dynamic from 'next/dynamic'

const PreloaderSection = dynamic(() => import('@/components/PreloaderSection'), { ssr: false })
const HeroSection = dynamic(() => import('@/components/HeroSection'), { ssr: false })
const AboutSection = dynamic(() => import('@/components/AboutSection'))
const ExperienceSection = dynamic(() => import('@/components/ExperienceSection'))
const CertificationsSection = dynamic(() => import('@/components/CertificationsSection'))
const SkillsSection = dynamic(() => import('@/components/SkillsSection'))
const ProjectsSection = dynamic(() => import('@/components/ProjectsSection'))
const ContactSection = dynamic(() => import('@/components/ContactSection'))

export default function Home() {
  return (
    <main className="relative">
      <PreloaderSection />
      <HeroSection />
      <AboutSection />
      <ExperienceSection />
      <CertificationsSection />
      <SkillsSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  )
}
