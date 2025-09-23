'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import DeveloperProfile from '@/components/DeveloperProfile';
import { Github, Twitter, Linkedin, Mail, Globe, Code, Zap, Users } from 'lucide-react';
import { CometCard } from '@/components/ui/comet-card';

export default function About() {
  const [activeTab, setActiveTab] = useState('story');

  const stats = [
    { label: 'Years Experience', value: '5+', icon: Code },
    { label: 'Projects Built', value: '50+', icon: Zap },
    { label: 'Happy Users', value: '10K+', icon: Users },
    { label: 'Countries Reached', value: '25+', icon: Globe },
  ];

  const skills = [
    { name: 'React/Next.js', level: 95 },
    { name: 'TypeScript', level: 90 },
    { name: 'Node.js', level: 88 },
    { name: 'Python', level: 85 },
    { name: 'AI/ML', level: 80 },
    { name: 'DevOps', level: 75 },
  ];

  const socialLinks = [
    { name: 'GitHub', href: 'https://github.com/faizan-yousaf', icon: Github, color: 'hover:text-gray-400' },
    { name: 'Twitter', href: 'https://x.com/faizany26996790', icon: Twitter, color: 'hover:text-blue-400' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/mrfaizanyousaf', icon: Linkedin, color: 'hover:text-blue-600' },
    { name: 'Email', href: 'mailto:faizanyousaf815@gmail.com', icon: Mail, color: 'hover:text-red-400' },
    { name: 'Kaggle', href: 'https://kaggle.com/faizanyousafonly', icon: Globe, color: 'hover:text-cyan-400' },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <style jsx>{`
        @keyframes marqueeScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee {
          display: inline-flex;
          width: max-content;
          animation: marqueeScroll 25s linear infinite;
          will-change: transform;
        }
      `}</style>
      <Navigation currentPage="about" />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-16">
            {/* Main Heading */}
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight">
              <span className="bg-gradient-to-r from-white via-cyan-100 to-white bg-clip-text text-transparent">
                About
              </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Promptly
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg md:text-xl text-white/80 max-w-4xl mx-auto leading-relaxed mb-12">
              Empowering creators, developers, and businesses with intelligent AI prompt engineering that transforms ideas into extraordinary results.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="group relative px-8 py-4 bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/25">
                <span className="relative z-10">Explore Features</span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
              <button className="px-8 py-4 border border-white/20 text-white font-semibold rounded-full hover:bg-white/5 hover:border-white/40 transition-all duration-300">
                View Documentation
              </button>
            </div>
          </div>
          
          {/* Stats Preview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { label: 'Active Users', value: '1.2K+', icon: '👥' },
              { label: 'Prompts Generated', value: '30K+', icon: '⚡' },
              { label: 'Languages', value: '25+', icon: '🌍' },
              { label: 'Uptime', value: '100%', icon: '🚀' },
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-300">
                  {stat.icon}
                </div>
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Mobile-only compact tabs (no outer section) */}
      <div className="block sm:hidden mt-6 px-2 py-4">
        <div className="flex flex-nowrap overflow-x-auto whitespace-nowrap justify-center gap-1">
          {[
            { id: 'story', label: 'Our Story' },
            { id: 'mission', label: 'Mission' },
            { id: 'team', label: 'Developer' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-full font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {/* Mobile-only tab content */}
        <div className="mt-6 px-1">
          {activeTab === 'story' && (
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <h3 className="text-xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  The Beginning
                </h3>
                <p className="text-white/80 text-sm leading-relaxed mb-4">
                  Promptly was built on a simple insight: AI is advancing rapidly, but most people still struggle to communicate with it effectively. The gap between human intent and AI output needed a solution.
                </p>
                <p className="text-white/80 text-sm leading-relaxed mb-4">
                  In August 2025, I began working on this project as a solo developer with a clear goal to make AI more useful and accessible for everyone. The idea was to create a platform that enhances prompts so users can achieve the best possible results.
                </p>
                <p className="text-white/80 text-sm leading-relaxed mb-4">
                  What started as a personal initiative has grown into a global product that supports people from students to professionals, helping them unlock the full potential of AI.
                </p>
                <p className="text-white/80 text-sm leading-relaxed">
                  Looking ahead, Promptly aims to become the go-to platform for prompt engineering, driving innovation in how people interact with AI and setting new standards for efficiency and creativity worldwide.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'mission' && (
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <h3 className="text-xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  Our Mission
                </h3>
                <p className="text-white/80 text-sm leading-relaxed mb-4">
                  To democratize AI by making it accessible, understandable, and effective for everyone. We believe that AI should enhance human creativity, not replace it.
                </p>
                <div className="grid grid-cols-1 gap-4 mt-4">
                  <div className="bg-white/5 rounded-xl p-4">
                    <h4 className="text-base font-semibold mb-2 text-cyan-400">Accessibility</h4>
                    <p className="text-white/70 text-sm">
                      Making AI tools available to everyone, regardless of technical background.
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <h4 className="text-base font-semibold mb-2 text-blue-400">Innovation</h4>
                    <p className="text-white/70 text-sm">
                      Continuously pushing the boundaries of what's possible with AI.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-6 border border-white/10 text-center">
                <div className="w-64 h-80 mx-auto overflow-hidden rounded-2xl mb-5">
                  <img
                    loading="lazy"
                    className="h-full w-full object-cover scale-105"
                    alt="Muhammad Faizan - AI/ML Engineer"
                    src="/me.jpeg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&crop=face';
                    }}
                  />
                </div>
                <h4 className="text-3xl font-bold text-white mb-2">Muhammad Faizan</h4>
                <p className="text-cyan-400 font-semibold mb-4">AI/ML Engineer</p>
                <p className="text-white/80 text-base leading-relaxed">
                  Passionate about building intelligent solutions that bridge the gap between human creativity and AI capabilities.
                </p>
              </div>

              {/* Mobile-only marquee of core technologies */}
              <h5 className="mt-8 text-xl font-semibold text-white mb-6">Core Technologies</h5>
              <div className="block sm:hidden overflow-hidden -mx-2">
                <div className="relative w-full">
                  <div className="marquee items-center gap-2 px-2 py-2 whitespace-nowrap">
                    {[...['Python', 'Machine Learning', 'Deep Learning', 'NLP', 'React', 'Next.js', 'TypeScript', 'Node.js', 'MongoDB', 'AWS'],
                      ...['Python', 'Machine Learning', 'Deep Learning', 'NLP', 'React', 'Next.js', 'TypeScript', 'Node.js', 'MongoDB', 'AWS']].map((skill, idx) => (
                        <span
                          key={`marquee-skill-${idx}`}
                          className="px-3 py-1.5 bg-white/5 text-cyan-300 text-sm rounded-full border border-white/10 inline-flex items-center"
                        >
                          {skill}
                        </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content (hidden on mobile) */}
      <section className="hidden sm:block py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Tabs */}
          <div className="flex flex-nowrap overflow-x-auto whitespace-nowrap justify-start sm:justify-center sm:flex-wrap mb-12 -mx-4 px-4">
            {[
              { id: 'story', label: 'Our Story' },
              { id: 'mission', label: 'Mission' },
              { id: 'team', label: 'Developer' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 mx-2 mb-2 rounded-full font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="max-w-4xl mx-auto">
            {activeTab === 'story' && (
              <div className="space-y-8">
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
                  <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    The Beginning
                  </h3>
                  <p className="text-white/80 leading-relaxed mb-6">
                    Promptly was built on a simple insight: AI is advancing rapidly, but most people still struggle to communicate with it effectively. The gap between human intent and AI output needed a solution.
                  </p>
                  <p className="text-white/80 leading-relaxed mb-6">
                    In August 2025, I began working on this project as a solo developer with a clear goal to make AI more useful and accessible for everyone. The idea was to create a platform that enhances prompts so users can achieve the best possible results.
                  </p>
                  <p className="text-white/80 leading-relaxed mb-6">
                    What started as a personal initiative has grown into a global product that supports people from students to professionals, helping them unlock the full potential of AI.
                  </p>
                  <p className="text-white/80 leading-relaxed">
                    Looking ahead, Promptly aims to become the go-to platform for prompt engineering, driving innovation in how people interact with AI and setting new standards for efficiency and creativity worldwide.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'mission' && (
              <div className="space-y-8">
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
                  <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    Our Mission
                  </h3>
                  <p className="text-white/80 leading-relaxed mb-6">
                    To democratize AI by making it accessible, understandable, and effective for everyone. We believe 
                    that AI should enhance human creativity, not replace it.
                  </p>
                  <div className="grid md:grid-cols-2 gap-6 mt-8">
                    <div className="bg-white/5 rounded-2xl p-6">
                      <h4 className="text-lg font-semibold mb-3 text-cyan-400">Accessibility</h4>
                      <p className="text-white/70 text-sm">
                        Making AI tools available to everyone, regardless of technical background.
                      </p>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-6">
                      <h4 className="text-lg font-semibold mb-3 text-blue-400">Innovation</h4>
                      <p className="text-white/70 text-sm">
                        Continuously pushing the boundaries of what's possible with AI.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div></div>
            )}

          </div>
        </div>
      </section>

      {/* Developer Section - Separate Section */}
      {activeTab === 'team' && (
        <section className="hidden sm:block py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-white/5 to-white/0">
          <div className="max-w-7xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Meet the Developer
              </h2>
              <p className="text-xl text-white/70 max-w-2xl mx-auto">
                The creative mind behind Promptly's innovative AI solutions
              </p>
            </div>

            {/* Main Content - Extreme Left and Right Layout */}
            <div className="flex justify-between items-start gap-16">
              {/* Extreme Left - Developer Info */}
              <div className="flex-1 max-w-2xl space-y-8">
                {/* Developer Text */}
                <div className="mb-8">
                  <h4 className="text-4xl font-bold text-white mb-3">Muhammad Faizan</h4>
                  <p className="text-2xl text-cyan-400 font-semibold mb-6">AI/ML Engineer</p>
                  <p className="text-lg text-white/80 leading-relaxed">
                    Passionate about building intelligent solutions that bridge the gap between human creativity and AI capabilities. Specializing in machine learning, natural language processing, and creating user-friendly AI interfaces.
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-cyan-400/10 to-blue-500/10 rounded-xl p-6 border border-cyan-400/20">
                    <div className="text-3xl font-bold text-cyan-400 mb-2">5+</div>
                    <div className="text-white/70 text-sm">Years Experience</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-400/10 to-cyan-400/10 rounded-xl p-6 border border-blue-400/20">
                    <div className="text-3xl font-bold text-blue-400 mb-2">50+</div>
                    <div className="text-white/70 text-sm">Projects Built</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-400/10 to-cyan-400/10 rounded-xl p-6 border border-green-400/20">
                    <div className="text-3xl font-bold text-green-400 mb-2">10K+</div>
                    <div className="text-white/70 text-sm">Users Impacted</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-400/10 to-blue-400/10 rounded-xl p-6 border border-purple-400/20">
                    <div className="text-3xl font-bold text-purple-400 mb-2">25+</div>
                    <div className="text-white/70 text-sm">Technologies</div>
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <h5 className="mt-6 md:mt-8 lg:mt-0 text-xl font-semibold text-white mb-4">Core Technologies</h5>
                  <div className="flex flex-wrap gap-2">
                    {['Python', 'Machine Learning', 'Deep Learning', 'NLP', 'React', 'Next.js', 'TypeScript', 'Node.js', 'MongoDB', 'AWS'].map((skill, index) => (
                      <span key={index} className="px-3 py-1 bg-white/5 text-cyan-300 text-sm rounded-full border border-white/10 hover:border-cyan-400/50 transition-colors">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex space-x-2 sm:space-x-4">
                  <a href="https://github.com/faizan-yousaf" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-all duration-200 hover:scale-110">
                    <Github className="w-6 h-6" />
                  </a>
                  <a href="https://x.com/faizany26996790" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-blue-400 transition-all duration-200 hover:scale-110">
                    <Twitter className="w-6 h-6" />
                  </a>
                  <a href="https://www.linkedin.com/in/mrfaizanyousaf" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-blue-600 transition-all duration-200 hover:scale-110">
                    <Linkedin className="w-6 h-6" />
                  </a>
                  <a href="mailto:faizanyousaf815@gmail.com" className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-red-400 transition-all duration-200 hover:scale-110">
                    <Mail className="w-6 h-6" />
                  </a>
                </div>
              </div>

              {/* Extreme Right - Comet Card */}
              <div className="flex-shrink-0 -mt-24">
                <CometCard>
                  <button
                    type="button"
                    className="group my-10 flex w-96 cursor-pointer flex-col items-stretch rounded-[16px] border-0 bg-[#1F2121] p-2 md:my-20 md:p-4 transition-all duration-300"
                    aria-label="Muhammad Faizan - AI/ML Engineer"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: "none",
                      opacity: 1,
                    }}
                  >
                    <div className="mx-2 flex-1">
                      <div className="relative mt-2 aspect-[4/5] w-full overflow-hidden">
                        <img
                          loading="lazy"
                          className="absolute inset-0 h-full w-full rounded-[16px] object-cover scale-110"
                          alt="Muhammad Faizan - AI/ML Engineer"
                          src="/me.jpeg"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            console.log('Image failed to load:', target.src);
                            target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&crop=face';
                          }}
                        />
                      </div>
                    </div>
                    <div className="mt-2 flex flex-shrink-0 items-center justify-center p-4 font-mono text-white rounded-b-[16px]">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-cyan-400">AI/ML Engineer</div>
                      </div>
                    </div>
                  </button>
                </CometCard>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Let's Connect
          </h2>
          <p className="text-white/70 mb-8 max-w-2xl mx-auto">
            Have questions, suggestions, or just want to say hello? I'd love to hear from you.
          </p>
          <div className="flex justify-center space-x-3 sm:space-x-6">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-white/60 transition-all duration-200 ${social.color}`}
              >
                <social.icon className="w-6 h-6" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}