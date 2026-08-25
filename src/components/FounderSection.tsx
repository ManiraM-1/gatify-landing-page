import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
const FounderSection = () => {
  return <section id="founder" className="py-20 bg-terracotta-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        

        {/* Social Proof & Credibility */}
        <div className="mt-16 text-center">
          <div className="bg-white/10 rounded-2xl p-8 max-w-4xl mx-auto border border-white/20">
            <h3 className="text-2xl font-bold mb-6">Join the Conversation</h3>
            <p className="text-lg text-stone-200 mb-8">
              Follow along as we share the real journey of building Gatify - the wins, the challenges, and everything in between.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-terracotta-400 mb-2">1000+</div>
                <div className="text-stone-300">Twitter Followers</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400 mb-2">Weekly</div>
                <div className="text-stone-300">Founder Updates</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-400 mb-2">Open</div>
                <div className="text-stone-300">Building Process</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>;
};
export default FounderSection;