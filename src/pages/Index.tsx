import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import HeroSection from '@/components/HeroSection';
import ProblemSection from '@/components/ProblemSection';
import SolutionSection from '@/components/SolutionSection';
import StatsSection from '@/components/StatsSection';
import PreviewSection from '@/components/PreviewSection';
import JourneySection from '@/components/JourneySection';
import FAQSection from '@/components/FAQSection';
import FinalCTASection from '@/components/FinalCTASection';
const Index = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: '#problem', label: 'Problem' },
    { href: '#solution', label: 'Solution' },
    { href: '#journey', label: 'Journey' },
    { href: '#faq', label: 'FAQ' },
  ];

  return <div className="min-h-screen bg-stone-950">
      <div className="relative">
        {/* Navigation */}
        <nav className="fixed top-0 w-full bg-stone-950/80 backdrop-blur-md border-b border-stone-800 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <a href="#" className="text-2xl font-bold text-terracotta-400" onClick={() => setMenuOpen(false)}>
                  Gatify
                </a>
              </div>
              <div className="hidden md:flex items-center space-x-8">
                {navLinks.map((link) => (
                  <a key={link.href} href={link.href} className="text-stone-400 hover:text-terracotta-400 transition-colors">
                    {link.label}
                  </a>
                ))}
                <a href="#waitlist">
                  <Button className="bg-terracotta-600 hover:bg-terracotta-700">
                    Join Waitlist
                  </Button>
                </a>
              </div>

              <button
                type="button"
                className="md:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-stone-300 hover:text-terracotta-400 transition-colors cursor-pointer"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="md:hidden border-t border-stone-800 bg-stone-950/95 backdrop-blur-md">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-stone-300 hover:text-terracotta-400 transition-colors py-3 px-2 rounded-md"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                <a href="#waitlist" onClick={() => setMenuOpen(false)} className="pt-2">
                  <Button className="w-full bg-terracotta-600 hover:bg-terracotta-700 h-12">
                    Join Waitlist
                  </Button>
                </a>
              </div>
            </div>
          )}
        </nav>

        {/* Main Content */}
        <main className="pt-16">
          <HeroSection />
          <ProblemSection />
          <SolutionSection />
          <StatsSection />
          <PreviewSection />
          <JourneySection />
          <FAQSection />
          <FinalCTASection />
        </main>

        {/* Footer */}
        <footer className="bg-stone-950 text-white py-12 border-t border-stone-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="text-2xl font-bold text-terracotta-400 mb-4">
                  Gatify
                </div>
                <p className="text-stone-400">
                  Transforming gated communities with AI
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Follow the Journey</h3>
                <div className="space-y-2">
                  <a href="#" className="text-stone-400 hover:text-white transition-colors block">
                    Twitter
                  </a>
                  <a href="#" className="text-stone-400 hover:text-white transition-colors block">
                    LinkedIn
                  </a>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Contact</h3>
                <p className="text-stone-400">
                  hello@gatify.in
                </p>
              </div>
            </div>
            <div className="border-t border-stone-800 mt-8 pt-8 text-center text-stone-500">
              <p>&copy; 2024 Gatify. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>;
};
export default Index;