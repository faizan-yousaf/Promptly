'use client';

import Link from 'next/link';

interface CTASectionProps {
  visibleElements: Set<string>;
}

export default function CTASection({ visibleElements }: CTASectionProps) {
  return (
    <section className="py-10 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-4xl mx-auto text-center">
        <div>
          <div className="relative">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/10 via-purple-500/10 to-green-400/10 rounded-2xl sm:rounded-3xl blur-3xl"></div>
            
            <div className="relative bg-gray-900/50 p-5 sm:p-6 lg:p-10 rounded-2xl sm:rounded-3xl border border-gray-800 backdrop-blur-sm">
              <div className="inline-block mb-3 sm:mb-5">
                <span className="bg-gradient-to-r from-cyan-400 to-purple-600 text-transparent bg-clip-text text-xs sm:text-sm font-semibold tracking-wider uppercase">
                  🚀 Get Started Today
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-3 sm:mb-5 text-white leading-tight">
                Ready to Create
                <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent block sm:inline sm:ml-2">Amazing Prompts?</span>
              </h2>
              <p className="text-xs sm:text-base lg:text-lg text-gray-300 mb-5 sm:mb-6 leading-relaxed max-w-2xl mx-auto">
                Join thousands of professionals who trust Promptly for their AI prompt needs.
              </p>
              
              {/* Stats - Mobile Optimized */}
              <div className="grid grid-cols-3 sm:grid-cols-3 gap-2 sm:gap-5 lg:gap-6 mb-5 sm:mb-6">
                <div className="text-center">
                  <div className="text-base sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-1 sm:mb-2">30K+</div>
                  <div className="text-gray-300 font-medium text-xs sm:text-base">Prompts</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-1 sm:mb-2">1.2K+</div>
                  <div className="text-gray-300 font-medium text-xs sm:text-base">Users</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-green-400 to-cyan-500 bg-clip-text text-transparent mb-1 sm:mb-2">100%</div>
                  <div className="text-gray-300 font-medium text-xs sm:text-base">Uptime</div>
                </div>
              </div>
              
              {/* CTA Buttons - Mobile Optimized */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center items-center">
                <Link
                  href="/dashboard"
                  className="group bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-black px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-full font-semibold text-xs sm:text-base transition-all duration-300 hover:scale-105 relative overflow-hidden w-full sm:w-auto min-h-[40px] flex items-center justify-center shadow-lg hover:shadow-xl"
                >
                  <span className="relative z-10 flex items-center">
                    <span className="mr-2">🚀</span>
                    Start Free Today
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
                <Link
                  href="/pricing"
                  className="group border-2 border-gray-600 hover:border-cyan-400 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-full font-semibold text-xs sm:text-base transition-all duration-300 hover:bg-cyan-400/10 hover:scale-105 w-full sm:w-auto min-h-[40px] flex items-center justify-center"
                >
                  <span className="mr-2">💰</span>
                  View Pricing
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}