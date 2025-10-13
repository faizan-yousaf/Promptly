"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, Search } from 'lucide-react';
import { useAuth, SignInButton, SignOutButton, UserButton } from '@clerk/nextjs';
import Logo from './Logo';

interface NavigationProps {
  currentPage?: string;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage = 'home' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { href: '/', label: 'Home', current: currentPage === 'home' },
    { href: '/about', label: 'About', current: currentPage === 'about' },
    { href: '/pricing', label: 'Pricing', current: currentPage === 'pricing' },
    { href: '/docs', label: 'Docs', current: currentPage === 'docs' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-black/80 backdrop-blur-xl border-b border-white/10' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-20">
          {/* Logo */}
          <Logo size="md" href="/" />

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  item.current
                    ? 'text-[#0ea5e9] glow-text-primary'
                    : 'text-white/80 hover:text-[#0ea5e9] hover:glow-text-primary'
                }`}
              >
                {item.label}
                {item.current && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#0ea5e9] to-[#06b6d4] rounded-full glow-primary" />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            <button className="p-2 text-white/60 hover:text-[#0ea5e9] hover:glow-text-primary transition-colors">
              <Search className="w-5 h-5" />
            </button>
            
            {/* Show authentication buttons even while loading */}
            {isLoaded ? (
              <>
                {isSignedIn ? (
                  <div className="flex items-center space-x-4">
                    <Link
                      href="/chat"
                      target="_blank"
                      className="relative inline-flex h-12 overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50 hover:scale-105 transition-transform duration-200"
                    >
                      <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
                      <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-8 py-1 text-sm font-bold text-white backdrop-blur-3xl">
                        Chat
                      </span>
                    </Link>
                    <UserButton 
                      appearance={{
                        elements: {
                          userButtonAvatarBox: "w-8 h-8 rounded-full",
                          userButtonTrigger: "focus:shadow-none",
                          userButtonPopoverCard: "bg-white border border-gray-300 shadow-xl rounded-lg",
                          userButtonPopoverMain: "bg-white text-black",
                          userButtonPopoverActionButton: "text-black hover:bg-gray-100 border-none",
                          userButtonPopoverActionButtonText: "text-black font-medium",
                          userButtonPopoverActionButtonIcon: "text-black",
                          userButtonPopoverFooter: "bg-white border-t border-gray-200 text-black",
                          userButtonPopoverCardArrow: "fill-white",
                          userButtonPopoverCardArrowBox: "fill-white",
                          userButtonPopoverActionButtonIconBox: "text-black",
                          userButtonPopoverActionButtonTextContainer: "text-black",
                          userButtonPopoverHeader: "bg-white text-black",
                          userButtonPopoverHeaderTitle: "text-black font-semibold",
                          userButtonPopoverHeaderSubtitle: "text-gray-600",
                          userButtonPopoverFooterAction: "text-black hover:bg-gray-100",
                          userButtonPopoverFooterActionText: "text-black",
                          userButtonPopoverFooterActionIcon: "text-black",
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex items-center space-x-4">
                    <SignInButton mode="modal">
                      <button className="text-white/80 hover:text-[#0ea5e9] hover:glow-text-primary transition-colors px-4 py-2">
                        Sign In
                      </button>
                    </SignInButton>
                    <Link
                      href="/sign-up"
                      className="bg-gradient-to-r from-[#0ea5e9] to-[#06b6d4] hover:from-[#0284c7] hover:to-[#0891b2] text-black px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-[#0ea5e9]/25 glow-primary"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </>
            ) : (
              // Show default buttons while loading
              <div className="flex items-center space-x-4">
                <Link
                  href="/sign-in"
                  className="text-white/80 hover:text-[#0ea5e9] hover:glow-text-primary transition-colors px-4 py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-gradient-to-r from-[#0ea5e9] to-[#06b6d4] hover:from-[#0284c7] hover:to-[#0891b2] text-black px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-[#0ea5e9]/25 glow-primary"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-white/80 hover:text-cyan-400 transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-black/95 backdrop-blur-xl border-t border-white/10">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    item.current
                      ? 'text-cyan-400 bg-white/5'
                      : 'text-white/80 hover:text-cyan-400 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-white/10">
                {isLoaded ? (
                  <>
                    {isSignedIn ? (
                      <div className="space-y-2">
                        <Link
                          href="/chat"
                          target="_blank"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="relative inline-flex h-12 w-full overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50 hover:scale-105 transition-transform duration-200"
                        >
                          <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
                          <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-8 py-1 text-sm font-bold text-white backdrop-blur-3xl">
                            Chat
                          </span>
                        </Link>
                        <SignOutButton>
                          <button className="block w-full text-gray-400 hover:text-white px-4 py-2 text-center transition-colors">
                            Sign Out
                          </button>
                        </SignOutButton>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <SignInButton mode="modal">
                          <button 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block w-full text-gray-400 hover:text-white px-4 py-2 text-center transition-colors"
                          >
                            Sign In
                          </button>
                        </SignInButton>
                        <Link
                          href="/sign-up"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-black px-4 py-3 rounded-lg font-semibold text-center transition-all duration-200 hover:scale-105"
                        >
                          Get Started
                        </Link>
                      </div>
                    )}
                  </>
                ) : (
                  // Show default buttons while loading
                  <div className="space-y-2">
                    <Link
                      href="/sign-in"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full text-gray-400 hover:text-white px-4 py-2 text-center transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-black px-4 py-3 rounded-lg font-semibold text-center transition-all duration-200 hover:scale-105"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
