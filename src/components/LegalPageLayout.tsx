import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface LegalPageLayoutProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

const LegalPageLayout = ({ title, lastUpdated, children }: LegalPageLayoutProps) => {
  return (
    <div className="min-h-screen bg-stone-950">
      <nav className="border-b border-stone-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="/" className="text-2xl font-bold text-terracotta-400">
            Gatify
          </a>
          <a
            href="/"
            className="flex items-center gap-2 text-sm text-stone-400 hover:text-terracotta-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </a>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{title}</h1>
        <p className="text-sm text-stone-400 mb-12">Last updated: {lastUpdated}</p>

        <div className="space-y-8 [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-3 [&_p]:text-stone-400 [&_p]:leading-relaxed [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ul]:text-stone-400 [&_a]:text-terracotta-400 [&_a]:hover:text-terracotta-300 [&_a]:underline">
          {children}
        </div>
      </main>

      <footer className="border-t border-stone-800 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-stone-400 text-sm">
          &copy; {new Date().getFullYear()} Gatify. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LegalPageLayout;
