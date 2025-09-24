'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Check, Star, Zap, Crown, Users, Shield, Globe, Code, ChevronDown } from 'lucide-react';

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const plans = [
    {
      name: 'Free',
      price: 0,
      description: 'Perfect for getting started',
      icon: Star,
      color: 'from-green-400 to-emerald-500',
      features: [
        'Unlimited prompts (during beta)',
        'Access to Gemini & Groq AI models',
        'All tone options (Professional, Friendly, Creative)',
        'Multilingual support (6+ languages)',
        'Complete prompt history',
        'Community support',
      ],
      cta: 'Get Started Free',
      popular: false,
      available: true
    },
    {
      name: 'Pro',
      price: isAnnual ? 19 : 29,
      originalPrice: isAnnual ? 29 : null,
      description: 'For professionals and teams',
      icon: Zap,
      color: 'from-cyan-400 to-blue-500',
      features: [
        'Everything in Free',
        'Advanced AI models (GPT-4, Claude)',
        'Custom tone creation',
        'Prompt templates library',
        'Unlimited history & analytics',
        'Priority support',
        'API access',
        'Team collaboration (up to 5 users)',
      ],
      cta: 'Coming Soon',
      popular: true,
      available: false
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For large organizations',
      icon: Crown,
      color: 'from-purple-400 to-pink-500',
      features: [
        'Everything in Pro',
        'Custom AI model training',
        'White-label solution',
        'Advanced analytics & reporting',
        'Unlimited team members',
        'Dedicated account manager',
        'Custom integrations',
        'SLA guarantee',
        'On-premise deployment option',
      ],
      cta: 'Contact Sales',
      popular: false,
      available: false
    }
  ];

  const features = [
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'SOC 2 compliant with end-to-end encryption'
    },
    {
      icon: Globe,
      title: 'Global CDN',
      description: 'Lightning-fast performance worldwide'
    },
    {
      icon: Users,
      title: '24/7 Support',
      description: 'Round-the-clock expert assistance'
    },
    {
      icon: Code,
      title: 'API Access',
      description: 'Integrate with your existing workflows'
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation currentPage="pricing" />
      
      {/* Hero Section (mirroring About page style) */}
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
                Pricing
              </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Plans
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-white/80 max-w-4xl mx-auto leading-relaxed mb-12">
              Start free and scale as you grow. No hidden fees, no surprises.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a href="#plans" className="group relative px-8 py-4 bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/25">
                <span className="relative z-10">Explore Plans</span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </a>
              <button className="px-8 py-4 border border-white/20 text-white font-semibold rounded-full hover:bg-white/5 hover:border-white/40 transition-all duration-300">
                View Documentation
              </button>
            </div>
          </div>

          

          {/* Stats Preview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { label: 'During Beta', value: 'Free', icon: '🎁' },
              { label: 'Annual Savings', value: '34%', icon: '💸' },
              { label: 'Cancel Anytime', value: 'Flexible', icon: '🔁' },
              { label: 'Secure Payments', value: 'PCI-DSS', icon: '🔒' },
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

      {/* Billing Toggle Section (moved below hero) */}
      <section className="py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Mobile layout: centered toggle, badge below */}
          <div className="sm:hidden mt-8">
            <div className="flex items-center justify-center space-x-4">
              <span className={`text-base ${!isAnnual ? 'text-white' : 'text-white/60'}`}>Monthly</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnnual}
                  onChange={(e) => setIsAnnual(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-white/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-400/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r from-cyan-400 to-blue-500"></div>
              </label>
              <span className={`text-base ${isAnnual ? 'text-white' : 'text-white/60'}`}>Annual</span>
            </div>
            <div className={`mt-3 flex justify-center transition-all duration-300 transform ${isAnnual ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`} aria-hidden={!isAnnual}>
              <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-black px-3 py-1 rounded-full text-sm font-semibold shadow shadow-emerald-500/10">
                Save 34%
              </span>
            </div>
          </div>

          {/* Tablet/Desktop layout: inline with reserved space */}
          <div className="hidden sm:flex items-center justify-center space-x-4 mt-8">
            <span className={`text-lg ${!isAnnual ? 'text-white' : 'text-white/60'}`}>Monthly</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isAnnual}
                onChange={(e) => setIsAnnual(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-white/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-400/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r from-cyan-400 to-blue-500"></div>
            </label>
            <div className="flex items-center space-x-3">
              <span className={`text-lg ${isAnnual ? 'text-white' : 'text-white/60'}`}>Annual</span>
              <span
                className={`bg-gradient-to-r from-green-400 to-emerald-500 text-black px-3 py-1 rounded-full text-sm font-semibold transition-opacity duration-200 w-24 text-center ${isAnnual ? 'opacity-100' : 'opacity-0'}`}
                aria-hidden={!isAnnual}
              >
                Save 34%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section id="plans" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white/5 backdrop-blur-sm rounded-3xl p-8 border transition-all duration-300 hover:scale-105 ${
                  plan.popular
                    ? 'border-cyan-400/50 shadow-lg shadow-cyan-400/20'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-cyan-400 to-blue-500 text-black px-6 py-2 rounded-full text-sm font-bold">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-r ${plan.color} rounded-2xl flex items-center justify-center`}>
                    <plan.icon className="w-8 h-8 text-black" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-white/60 mb-6">{plan.description}</p>
                  <div className="mb-6">
                    {typeof plan.price === 'number' ? (
                      <div className="flex items-baseline justify-center">
                        <span className="text-5xl font-bold text-white">${plan.price}</span>
                        {plan.originalPrice && (
                          <span className="text-xl text-white/40 line-through ml-2">${plan.originalPrice}</span>
                        )}
                        <span className="text-white/60 ml-2">/month</span>
                      </div>
                    ) : (
                      <div className="text-4xl font-bold text-white">{plan.price}</div>
                    )}
                  </div>
                </div>
                
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start space-x-3">
                      <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-white/80 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <button
                  className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-200 ${
                    plan.available
                      ? 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-black hover:scale-105'
                      : 'bg-white/10 text-white/60 cursor-not-allowed'
                  }`}
                  disabled={!plan.available}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-white/5 to-white/0">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Everything You Need
            </h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              Built for scale, designed for performance, trusted by thousands of professionals worldwide.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400/20 to-blue-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">{feature.title}</h3>
                <p className="text-white/60 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-4">
            {[
              {
                question: "What's included in the free plan?",
                answer: "The free plan includes unlimited prompts during our beta phase, access to both Gemini and Groq AI models, all tone options, multilingual support, and complete prompt history."
              },
              {
                question: "When will Pro and Enterprise plans be available?",
                answer: "We're currently in our free launch phase to gather user feedback. Pro and Enterprise plans will be available in Q4 2025. Early users will receive special pricing."
              },
              {
                question: "Can I upgrade or downgrade my plan?",
                answer: "Yes, you can change your plan at any time. Upgrades take effect immediately, and downgrades take effect at the end of your current billing cycle."
              },
              {
                question: "Do you offer refunds?",
                answer: "We offer a 30-day money-back guarantee for all paid plans. If you're not satisfied, contact our support team for a full refund."
              }
            ].map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between text-left px-6 py-5"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                  >
                    <span className="text-base sm:text-lg font-semibold text-white pr-4">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-white/70 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-6 pt-0">
                        <p className="text-white/70 leading-relaxed text-sm sm:text-base">{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      

      <Footer />
    </div>
  );
}