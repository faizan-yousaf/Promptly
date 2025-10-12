"use client";

import Link from 'next/link';
import { Github, Twitter, Linkedin, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const footerLinks = {
    product: [
      { name: 'Features', href: '/#features' },
      { name: 'Pricing', href: '/pricing' },
      { name: 'API', href: '/docs' },
      { name: 'Changelog', href: '/changelog' },
    ],
    company: [
      { name: 'About', href: '/about' },
      { name: 'Blog', href: '/blog' },
      { name: 'Careers', href: '/careers' },
      { name: 'Contact', href: '/contact' },
    ],
    resources: [
      { name: 'Documentation', href: '/docs' },
      { name: 'Help Center', href: '/help' },
      { name: 'Community', href: '/community' },
      { name: 'Status', href: '/status' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
      { name: 'GDPR', href: '/gdpr' },
    ],
  };

  const socialLinks = [
    { name: 'GitHub', href: 'https://github.com/faizan-yousaf', icon: Github },
    { name: 'Twitter', href: 'https://x.com/faizany26996790', icon: Twitter },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/mrfaizanyousaf', icon: Linkedin },
    { name: 'Email', href: 'mailto:faizanyousaf815@gmail.com', icon: Mail },
  ];

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  const FooterSection = ({ title, links, sectionKey }: { title: string; links: any[]; sectionKey: string }) => {
    const isExpanded = expandedSections.has(sectionKey);
    
    return (
      <div className="md:block">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="flex items-center justify-between w-full md:justify-start md:w-auto text-white font-semibold mb-4 md:mb-4 py-2"
        >
          <span>{title}</span>
          <ChevronDown 
            className={`w-4 h-4 md:hidden transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`} 
          />
        </button>
        <ul className={`space-y-3 transition-all duration-300 ${
          isExpanded ? 'block' : 'hidden md:block'
        }`}>
          {links.map((link) => (
            <li key={link.name}>
              <Link
                href={link.href}
                className="text-white/60 hover:text-[#0ea5e9] hover:glow-text-primary transition-colors text-sm block py-1"
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <footer className="bg-black border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-8">
          {/* Brand Section - Always visible */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <Logo size="md" href="/" />
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-6 max-w-md">
              The next-generation AI prompt generator that helps you create professional, 
              effective prompts with advanced reasoning and multilingual support.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center text-white/60 hover:text-[#0ea5e9] hover:glow-text-primary transition-all duration-200"
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Mobile-friendly collapsible sections */}
          <FooterSection title="Product" links={footerLinks.product} sectionKey="product" />
          <FooterSection title="Company" links={footerLinks.company} sectionKey="company" />
          <FooterSection title="Resources" links={footerLinks.resources} sectionKey="resources" />
          <FooterSection title="Legal" links={footerLinks.legal} sectionKey="legal" />
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/10 mt-8 sm:mt-12 pt-6 sm:pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-white/40 text-sm text-center md:text-left">
            © {currentYear} Promptly. All rights reserved.
          </p>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <span className="text-white/40 text-sm">Made with ❤️ for the AI community</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
