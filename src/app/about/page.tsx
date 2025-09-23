'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import DeveloperProfile from '@/components/DeveloperProfile';
import { Github, Twitter, Linkedin, Mail, Globe, Code, Zap, Users } from 'lucide-react';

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
            <p className="text-xl md:text-2xl text-white/80 max-w-4xl mx-auto leading-relaxed mb-12">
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
              { label: 'Active Users', value: '10K+', icon: '👥' },
              { label: 'Prompts Generated', value: '1M+', icon: '⚡' },
              { label: 'Languages', value: '25+', icon: '🌍' },
              { label: 'Uptime', value: '99.9%', icon: '🚀' },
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


      {/* Main Content */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Tabs */}
          <div className="flex flex-wrap justify-center mb-12">
            {[
              { id: 'story', label: 'Our Story' },
              { id: 'mission', label: 'Mission' },
              { id: 'team', label: 'Developer' },
              { id: 'values', label: 'Values' },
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
                    Promptly was born from a simple observation: while AI models were becoming increasingly powerful, 
                    users were struggling to communicate effectively with them. The gap between human intent and AI 
                    understanding was widening, not narrowing.
                  </p>
                  <p className="text-white/80 leading-relaxed mb-6">
                    In 2023, our team of AI researchers and developers came together with a shared vision: to create 
                    a platform that would bridge this gap, making AI more accessible and effective for everyone.
                  </p>
                  <p className="text-white/80 leading-relaxed">
                    What started as a weekend project quickly evolved into a comprehensive solution that now serves 
                    thousands of users worldwide, from students to enterprise teams.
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
              <div className="space-y-8">
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
                  <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    Meet the Developer
                  </h3>
                  <div className="max-w-2xl mx-auto">
                    <DeveloperProfile />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'values' && (
              <div className="space-y-8">
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
                  <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    Our Values
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    {[
                      { title: 'User-First', desc: 'Every decision we make starts with our users' },
                      { title: 'Transparency', desc: 'Open and honest about our technology and processes' },
                      { title: 'Innovation', desc: 'Constantly exploring new ways to solve problems' },
                      { title: 'Community', desc: 'Building together with our global user base' },
                    ].map((value, index) => (
                      <div key={index} className="bg-white/5 rounded-2xl p-6">
                        <h4 className="text-lg font-semibold mb-3 text-cyan-400">{value.title}</h4>
                        <p className="text-white/70 text-sm">{value.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-white/5 to-white/0">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Technical Expertise
          </h2>
          <div className="space-y-6">
            {skills.map((skill, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-medium text-white">{skill.name}</span>
                  <span className="text-cyan-400 font-semibold">{skill.level}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Let's Connect
          </h2>
          <p className="text-white/70 mb-8 max-w-2xl mx-auto">
            Have questions, suggestions, or just want to say hello? We'd love to hear from you.
          </p>
          <div className="flex justify-center space-x-6">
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