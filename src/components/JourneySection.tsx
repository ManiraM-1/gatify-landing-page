import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, Zap, FlaskConical, Rocket, TrendingUp, Lightbulb, Check } from 'lucide-react';

const JourneySection = () => {
  const milestones = [{
    phase: 'Research & Validation',
    status: 'Completed',
    description: 'Surveyed 500+ residents across 20 communities',
    icon: Search,
    color: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30'
  }, {
    phase: 'MVP Development',
    status: 'Completed',
    description: 'Core AI assistant and booking system built',
    icon: Zap,
    color: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30'
  }, {
    phase: 'Beta Testing',
    status: 'In Progress',
    description: 'Testing with partner communities',
    icon: FlaskConical,
    color: 'bg-terracotta-500/10 text-terracotta-300 border-terracotta-500/30'
  }, {
    phase: 'Launch',
    status: '2025',
    description: 'Public release with first 100 communities',
    icon: Rocket,
    color: 'bg-amber-500/10 text-amber-300 border-amber-500/30'
  }];

  const scrollToHero = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return <section id="journey" className="py-20 bg-stone-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 px-4 py-2 bg-amber-500/10 text-amber-300 border border-amber-500/20">
            Building in Public
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white">
            Follow Our{' '}
            <span className="text-amber-400">
              Startup Journey
            </span>
          </h2>
          <p className="text-xl text-stone-400 max-w-3xl mx-auto">
            We believe in transparency. Here's exactly where we are and where we're heading.
            Join us as we build the future of community living.
          </p>
        </div>

        {/* Milestone Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {milestones.map((milestone, index) => <Card key={index} className="bg-stone-900 border-2 border-stone-800 hover:border-stone-700 hover:shadow-lg hover:shadow-black/30 transition-all duration-300">
              <CardContent className="p-6 text-center">
                <milestone.icon className="w-9 h-9 mb-4 mx-auto text-stone-300" strokeWidth={1.75} />
                <Badge className={`mb-3 ${milestone.color} border`}>
                  {milestone.status}
                </Badge>
                <h3 className="text-lg font-bold mb-3 text-white">{milestone.phase}</h3>
                <p className="text-sm text-stone-400">{milestone.description}</p>
              </CardContent>
            </Card>)}
        </div>

        {/* Weekly Updates */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card className="bg-stone-900 border-2 border-terracotta-500/20">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6 flex items-center text-white">
                <TrendingUp className="w-6 h-6 mr-3 text-terracotta-400" />
                Weekly Progress Updates
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-stone-400">Core Features</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-stone-800 rounded-full h-2">
                      <div className="bg-terracotta-500 h-2 rounded-full w-full"></div>
                    </div>
                    <span className="text-sm font-medium text-stone-300">100%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-400">AI Assistant</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-stone-800 rounded-full h-2">
                      <div className="bg-terracotta-500 h-2 rounded-full w-[90%]"></div>
                    </div>
                    <span className="text-sm font-medium text-stone-300">90%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-400">Mobile App</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-stone-800 rounded-full h-2">
                      <div className="bg-terracotta-500 h-2 rounded-full w-[85%]"></div>
                    </div>
                    <span className="text-sm font-medium text-stone-300">85%</span>
                  </div>
                </div>
              </div>
              <Button className="w-full mt-6 bg-terracotta-600 hover:bg-terracotta-700">
                Get Weekly Updates
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-stone-900 border-2 border-yellow-500/20">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6 flex items-center text-white">
                <Lightbulb className="w-6 h-6 mr-3 text-yellow-400" />
                Early Supporter Benefits
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Shape the Product</h4>
                    <p className="text-sm text-stone-400">Your feedback directly influences features</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Exclusive Access</h4>
                    <p className="text-sm text-stone-400">First to try new features and updates</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Founder Access</h4>
                    <p className="text-sm text-stone-400">Direct line to our founder for feedback</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Community Building</h4>
                    <p className="text-sm text-stone-400">Connect with other early supporters</p>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-6 border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/10 hover:text-yellow-300"
                onClick={scrollToHero}
              >
                Join Early Supporters
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>;
};

export default JourneySection;
