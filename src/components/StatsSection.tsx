
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

const StatsSection = () => {
  const stats = [
    {
      number: '25M+',
      label: 'Indians in Gated Communities',
      description: 'Growing at 15% annually',
      color: 'text-terracotta-400'
    },
    {
      number: '₹500B',
      label: 'Market Opportunity by 2026',
      description: 'PropTech revolution in India',
      color: 'text-yellow-400'
    },
    {
      number: '89%',
      label: 'Dissatisfied with Current Solutions',
      description: 'Huge gap in the market',
      color: 'text-amber-400'
    },
    {
      number: '100K+',
      label: 'Gated Communities in India',
      description: 'Waiting for better solutions',
      color: 'text-orange-400'
    }
  ];

  return (
    <section className="py-20 bg-stone-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
            The Numbers Don't Lie
          </h2>
          <p className="text-xl text-stone-400 max-w-3xl mx-auto">
            We're building for one of India's fastest-growing markets with massive potential.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-stone-900 border-stone-800 hover:border-stone-700 transition-colors duration-300">
              <CardContent className="p-8 text-center">
                <div className={`text-4xl sm:text-5xl lg:text-6xl font-bold ${stat.color} mb-4`}>
                  {stat.number}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white">
                  {stat.label}
                </h3>
                <p className="text-stone-400">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-terracotta-800 rounded-2xl p-8 max-w-4xl mx-auto">
            <h3 className="text-2xl lg:text-3xl font-bold mb-4">
              The Opportunity is Massive
            </h3>
            <p className="text-lg lg:text-xl text-terracotta-100 leading-relaxed">
              India's gated community market is exploding. With rapid urbanization, rising disposable income, 
              and growing tech adoption, we're at the perfect intersection of massive demand and technological capability. 
              <span className="font-semibold"> Gatify is positioned to capture this wave.</span>
            </p>
          </div>
          <p className="mt-6 text-sm text-stone-400">
            Figures are estimates based on industry and government housing reports; exact sourcing available on request.
          </p>
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
