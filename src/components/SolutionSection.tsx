
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bot, Zap, Users, Smartphone, Dumbbell } from 'lucide-react';

const SolutionSection = () => {
  const features = [
    {
      icon: Bot,
      title: 'AI Assistant',
      subtitle: '24/7 Multilingual Support',
      description: '70% of queries auto-resolved instantly',
      color: 'bg-terracotta-500/10 border-terracotta-500/20',
      textColor: 'text-terracotta-400'
    },
    {
      icon: Zap,
      title: 'Smart Operations',
      subtitle: 'Predictive & Automated',
      description: 'Real-time monitoring with automated workflows',
      color: 'bg-orange-500/10 border-orange-500/20',
      textColor: 'text-orange-400'
    },
    {
      icon: Users,
      title: 'Social Hub',
      subtitle: 'Build Real Connections',
      description: 'Neighbor matching, events, interest groups',
      color: 'bg-amber-500/10 border-amber-500/20',
      textColor: 'text-amber-400'
    },
    {
      icon: Smartphone,
      title: 'One-Click Everything',
      subtitle: 'Unified Experience',
      description: 'Amenities, payments, complaints, visitors - all in one tap',
      color: 'bg-yellow-500/10 border-yellow-500/20',
      textColor: 'text-yellow-400'
    },
    {
      icon: Dumbbell,
      title: 'Health & Wellness',
      subtitle: 'Community Fitness',
      description: 'Tracking, challenges, and gym integration',
      color: 'bg-terracotta-500/10 border-terracotta-500/20',
      textColor: 'text-terracotta-400'
    }
  ];

  return (
    <section id="solution" className="py-20 bg-stone-900 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <Badge className="mb-4 px-4 py-2 bg-terracotta-500/10 text-terracotta-300 border border-terracotta-500/20">
            The Solution
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white">
            Meet Gatify: Your{' '}
            <span className="text-terracotta-400">
              AI-Powered Community Companion
            </span>
          </h2>
          <p className="text-xl text-stone-400 max-w-3xl mx-auto">
            One intelligent platform that transforms how communities work, connect, and thrive together.
          </p>
        </div>

        {/* Main Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className={`${feature.color} border-2 hover:shadow-xl hover:shadow-black/30 transition-all duration-300 hover:scale-105`}>
              <CardContent className="p-5 text-center">
                <feature.icon className={`w-8 h-8 mb-3 mx-auto ${feature.textColor}`} strokeWidth={1.75} />
                <h3 className={`text-lg font-bold mb-1 ${feature.textColor}`}>
                  {feature.title}
                </h3>
                <p className="text-sm font-semibold text-stone-300 mb-2">
                  {feature.subtitle}
                </p>
                <p className="text-sm text-stone-400">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Key Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-14 h-14 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-white">70%</span>
            </div>
            <h4 className="text-lg font-bold mb-1 text-white">Less Hassle</h4>
            <p className="text-sm text-stone-400">Reduce community management time and stress</p>
          </div>

          <div className="text-center">
            <div className="w-14 h-14 bg-terracotta-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-white">24/7</span>
            </div>
            <h4 className="text-lg font-bold mb-1 text-white">Always Available</h4>
            <p className="text-sm text-stone-400">AI assistant that never sleeps or takes breaks</p>
          </div>

          <div className="text-center">
            <div className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-white">1</span>
            </div>
            <h4 className="text-lg font-bold mb-1 text-white">Unified Platform</h4>
            <p className="text-sm text-stone-400">Everything you need in one beautiful app</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
