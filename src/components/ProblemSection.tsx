import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
const ProblemSection = () => {
  const residentProblems = [{
    stat: '73%',
    desc: 'spend 2+ hours monthly on community tasks'
  }, {
    stat: '68%',
    desc: "don't know their neighbors"
  }, {
    stat: '48hr',
    desc: 'average response time for complaints'
  }];
  const adminProblems = [{
    stat: '4-6',
    desc: 'different tools used daily'
  }, {
    stat: '60%',
    desc: 'processes are still manual'
  }, {
    stat: '45%',
    desc: 'of complaints escalate unnecessarily'
  }];
  const marketReality = [{
    stat: '89%',
    desc: 'dissatisfaction with current solutions'
  }, {
    stat: '100%',
    desc: 'fragmented systems everywhere'
  }, {
    stat: '₹500B',
    desc: 'market opportunity by 2026'
  }];
  return <section id="problem" className="py-20 bg-stone-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 px-4 py-2 bg-red-500/10 text-red-300 border border-red-500/20">
            The Reality Check
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white">
            The Community Management{' '}
            <span className="text-red-400">Crisis</span>
          </h2>
          <p className="text-xl text-stone-400 max-w-3xl mx-auto">
            25+ million Indians live in gated communities, but the experience is broken. Here's what we discovered.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* For Residents */}
          <Card className="bg-stone-900 border-2 border-red-500/20 hover:border-red-500/40 hover:shadow-xl hover:shadow-red-950/30 transition-all duration-300">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-red-400 mb-2">For Residents</h3>
                <p className="text-stone-400">Daily frustrations pile up</p>
              </div>
              <div className="space-y-4">
                {residentProblems.map((problem, index) => <div key={index} className="flex items-center space-x-4">
                    <div className="text-3xl font-bold text-red-400 min-w-fit">
                      {problem.stat}
                    </div>
                    <div className="text-stone-300">{problem.desc}</div>
                  </div>)}
              </div>
            </CardContent>
          </Card>

          {/* For Admins */}
          <Card className="bg-stone-900 border-2 border-orange-500/20 hover:border-orange-500/40 hover:shadow-xl hover:shadow-orange-950/30 transition-all duration-300">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-orange-400 mb-2">For Admins</h3>
                <p className="text-stone-400">Overwhelmed & inefficient</p>
              </div>
              <div className="space-y-4">
                {adminProblems.map((problem, index) => <div key={index} className="flex items-center space-x-4">
                    <div className="text-3xl font-bold text-orange-400 min-w-fit">
                      {problem.stat}
                    </div>
                    <div className="text-stone-300">{problem.desc}</div>
                  </div>)}
              </div>
            </CardContent>
          </Card>

          {/* Market Reality */}
          <Card className="bg-stone-900 border-2 border-amber-500/20 hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-950/30 transition-all duration-300">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-amber-400 mb-2">Market Reality</h3>
                <p className="text-stone-400">Massive opportunity</p>
              </div>
              <div className="space-y-4">
                {marketReality.map((problem, index) => <div key={index} className="flex items-center space-x-4">
                    <div className="text-3xl font-bold text-amber-400 min-w-fit">
                      {problem.stat}
                    </div>
                    <div className="text-stone-300">{problem.desc}</div>
                  </div>)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <div className="bg-stone-900 rounded-2xl shadow-xl p-8 max-w-4xl mx-auto border border-stone-800 border-l-4 border-l-red-500">
            <h3 className="text-2xl font-bold mb-4 text-white">
              The Bottom Line
            </h3>
            <p className="text-lg text-stone-400 leading-relaxed">
              Current solutions are band-aid fixes on a broken system. Residents are frustrated,
              admins are overwhelmed, and communities are more disconnected than ever.
              <span className="font-semibold text-red-400"> It's time for a complete reimagining.</span>
            </p>
          </div>
        </div>
      </div>
    </section>;
};
export default ProblemSection;