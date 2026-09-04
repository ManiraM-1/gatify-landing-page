import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2, Mail } from 'lucide-react';
import { useWaitlistSignup } from '@/hooks/useWaitlistSignup';
import { useToast } from '@/hooks/use-toast';

const FinalCTASection = () => {
  const [formData, setFormData] = useState({ name: '', email: '', interest: '' });
  const { submitSignup, isLoading } = useWaitlistSignup();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.interest) {
      toast({
        title: "Almost done",
        description: "Please let us know which best describes you.",
        variant: "destructive",
      });
      return;
    }

    const result = await submitSignup({
      email: formData.email,
      name: formData.name,
      interest_type: formData.interest,
      signup_source: 'final-cta'
    });

    if (result.success) {
      setFormData({ name: '', email: '', interest: '' });
    }
  };

  return (
    <section id="waitlist" className="py-20 bg-terracotta-950 text-white scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge className="mb-6 px-4 py-2 bg-white/20 text-white border-0">
            The Future Starts Now
          </Badge>
          
          <h2 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-8 leading-tight">
            Be Part of the{' '}
            <span className="text-amber-300">
              Community Revolution
            </span>
          </h2>
          
          <p className="text-xl lg:text-2xl text-terracotta-100 mb-12 max-w-4xl mx-auto leading-relaxed">
            25+ million Indians deserve better community living. Join us as we build the platform 
            that will transform how gated communities work, connect, and thrive together.
          </p>

          {/* Final Signup Form */}
          <form onSubmit={handleSubmit} className="max-w-xl mx-auto mb-12 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="text-left">
                <label htmlFor="waitlist-name" className="sr-only">
                  Your name
                </label>
                <Input
                  id="waitlist-name"
                  name="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-14 bg-white/20 border-white/30 text-white placeholder:text-white/70"
                  autoComplete="name"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="text-left">
                <label htmlFor="waitlist-email" className="sr-only">
                  Your email
                </label>
                <Input
                  id="waitlist-email"
                  name="email"
                  type="email"
                  placeholder="Your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-14 bg-white/20 border-white/30 text-white placeholder:text-white/70"
                  autoComplete="email"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
            <Select
              value={formData.interest}
              onValueChange={(value) => setFormData({ ...formData, interest: value })}
              disabled={isLoading}
            >
              <SelectTrigger
                aria-label="I am a..."
                className="h-14 bg-white/20 border-white/30 text-white data-[placeholder]:text-white/70"
              >
                <SelectValue placeholder="I am a..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="resident">Resident</SelectItem>
                <SelectItem value="property-manager">Property Manager</SelectItem>
                <SelectItem value="developer">Developer</SelectItem>
                <SelectItem value="investor">Investor</SelectItem>
                <SelectItem value="curious">Just Curious</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="submit"
              className="w-full h-14 bg-white text-terracotta-600 hover:bg-stone-100 font-semibold text-lg"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Join Now
            </Button>
          </form>

          {/* Contact */}
          <div className="flex items-center justify-center mb-12">
            <a
              href="mailto:hello@gatify.in"
              className="flex items-center space-x-2 text-terracotta-200 hover:text-white transition-colors"
            >
              <Mail className="w-5 h-5" />
              <span>hello@gatify.in</span>
            </a>
          </div>

          {/* Final Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-300 mb-2">25M+</div>
              <div className="text-terracotta-200">Indians to Impact</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-terracotta-300 mb-2">70%</div>
              <div className="text-terracotta-200">Less Daily Hassle</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-300 mb-2">24/7</div>
              <div className="text-terracotta-200">AI Assistance</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-300 mb-2">2025</div>
              <div className="text-terracotta-200">Launch Year</div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/20">
            <p className="text-lg text-terracotta-200">
              The future of community living is being built right now.{' '}
              <span className="font-semibold text-white">Don't just watch it happen - be part of it.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
