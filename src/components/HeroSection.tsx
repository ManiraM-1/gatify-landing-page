
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowDown, Rocket } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-stone-950">
      {/* Animated Background Buildings */}
      <div className="absolute inset-0 bg-terracotta-600/10">
        {/* Building Silhouettes */}
        <div className="absolute bottom-0 left-0 w-full h-40 opacity-10">
          {/* Building 1 */}
          <div className="absolute bottom-0 left-[10%] w-16 h-32 bg-terracotta-500 rounded-t-lg animate-pulse delay-100">
            <div className="absolute top-2 left-2 w-2 h-2 bg-amber-300 rounded opacity-60"></div>
            <div className="absolute top-6 left-2 w-2 h-2 bg-amber-300 rounded opacity-40"></div>
            <div className="absolute top-2 right-2 w-2 h-2 bg-amber-300 rounded opacity-50"></div>
            <div className="absolute top-10 right-2 w-2 h-2 bg-amber-300 rounded opacity-30"></div>
          </div>
          
          {/* Building 2 */}
          <div className="absolute bottom-0 left-[25%] w-20 h-36 bg-amber-600 rounded-t-lg animate-pulse delay-300">
            <div className="absolute top-3 left-3 w-2 h-2 bg-amber-300 rounded opacity-50"></div>
            <div className="absolute top-8 left-3 w-2 h-2 bg-amber-300 rounded opacity-60"></div>
            <div className="absolute top-3 right-3 w-2 h-2 bg-amber-300 rounded opacity-40"></div>
            <div className="absolute top-13 right-3 w-2 h-2 bg-amber-300 rounded opacity-35"></div>
          </div>
          
          {/* Building 3 */}
          <div className="absolute bottom-0 left-[45%] w-14 h-28 bg-terracotta-700 rounded-t-lg animate-pulse delay-500">
            <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-amber-300 rounded opacity-45"></div>
            <div className="absolute top-6 left-2 w-1.5 h-1.5 bg-amber-300 rounded opacity-55"></div>
            <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-amber-300 rounded opacity-40"></div>
          </div>
          
          {/* Building 4 */}
          <div className="absolute bottom-0 right-[35%] w-18 h-34 bg-terracotta-600 rounded-t-lg animate-pulse delay-700">
            <div className="absolute top-2 left-2 w-2 h-2 bg-amber-300 rounded opacity-50"></div>
            <div className="absolute top-7 left-2 w-2 h-2 bg-amber-300 rounded opacity-40"></div>
            <div className="absolute top-2 right-2 w-2 h-2 bg-amber-300 rounded opacity-60"></div>
            <div className="absolute top-12 right-2 w-2 h-2 bg-amber-300 rounded opacity-35"></div>
          </div>
          
          {/* Building 5 */}
          <div className="absolute bottom-0 right-[15%] w-16 h-30 bg-amber-700 rounded-t-lg animate-pulse delay-900">
            <div className="absolute top-3 left-2 w-1.5 h-1.5 bg-amber-300 rounded opacity-45"></div>
            <div className="absolute top-8 left-2 w-1.5 h-1.5 bg-amber-300 rounded opacity-50"></div>
            <div className="absolute top-3 right-2 w-1.5 h-1.5 bg-amber-300 rounded opacity-40"></div>
          </div>
          
          {/* Building 6 */}
          <div className="absolute bottom-0 right-[5%] w-12 h-24 bg-terracotta-800 rounded-t-lg animate-pulse delay-1100">
            <div className="absolute top-2 left-2 w-1 h-1 bg-amber-300 rounded opacity-50"></div>
            <div className="absolute top-5 left-2 w-1 h-1 bg-amber-300 rounded opacity-40"></div>
            <div className="absolute top-2 right-2 w-1 h-1 bg-amber-300 rounded opacity-45"></div>
          </div>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-[15%] w-8 h-8 bg-terracotta-400/20 rounded-full blur-sm animate-bounce delay-1000"></div>
        <div className="absolute top-32 right-[20%] w-6 h-6 bg-amber-400/20 rounded-full blur-sm animate-bounce delay-1500"></div>
        <div className="absolute top-48 left-[70%] w-4 h-4 bg-orange-400/20 rounded-full blur-sm animate-bounce delay-2000"></div>
      </div>

      {/* Ambient Glows */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-terracotta-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <Badge className="mb-6 px-4 py-2 bg-terracotta-500/10 text-terracotta-300 border border-terracotta-500/20 gap-2">
              <Rocket className="w-4 h-4" />
              Join 1000+ people following our journey &bull; Be the first to know
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 leading-tight text-white">
              The Future of{' '}
              <span className="text-amber-400">
                Community Living
              </span>{' '}
              is Here
            </h1>

            <p className="text-xl text-stone-400 mb-8 leading-relaxed">
              AI-powered platform transforming how gated communities work. Join thousands who are staying ahead of the revolution.
            </p>

            <div className="flex flex-col sm:flex-row items-center lg:items-start gap-4">
              <a href="#waitlist">
                <Button className="h-14 px-8 text-lg bg-terracotta-600 hover:bg-terracotta-700">
                  Join the Movement
                </Button>
              </a>
            </div>
          </div>

          {/* Right Visual */}
          <div className="relative">
            <div className="relative bg-stone-900/90 backdrop-blur-sm rounded-3xl shadow-2xl shadow-terracotta-950/50 border border-stone-800 p-4 sm:p-6">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-stone-950 border border-stone-800">
                <iframe
                  src="https://www.youtube.com/embed/T1TbagLbT2k"
                  title="Gatify - Building the Future of Gated Communities"
                  className="w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ArrowDown className="w-6 h-6 text-stone-500" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
