
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Calendar, Clock, Users, MapPin, Smartphone, LayoutDashboard, MessageCircle, Waves, Target, Wrench } from 'lucide-react';

const PreviewSection = () => {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  const mockupFeatures = [
    {
      title: 'Mobile App',
      description: 'Clean, intuitive interface designed for Indian users',
      icon: Smartphone,
      status: 'Completed'
    },
    {
      title: 'AI Dashboard',
      description: 'Smart analytics and community insights',
      icon: LayoutDashboard,
      status: 'Coming Soon'
    },
    {
      title: 'Social Feed',
      description: 'Connect with neighbors, share updates',
      icon: MessageCircle,
      status: 'Concept'
    },
    {
      title: 'Smart Amenities',
      description: 'Book, track, and manage community facilities',
      icon: Waves,
      status: 'Completed'
    }
  ];

  const featureDetails = {
    pool: {
      title: 'Book Pool',
      icon: Waves,
      color: 'bg-terracotta-500/10 border-terracotta-500/20',
      options: [
        { label: 'Morning Slot', time: '6:00 AM - 9:00 AM', available: 5 },
        { label: 'Afternoon Slot', time: '2:00 PM - 5:00 PM', available: 8 },
        { label: 'Evening Slot', time: '6:00 PM - 9:00 PM', available: 3 },
      ]
    },
    neighbors: {
      title: 'Connect with Neighbors',
      icon: Users,
      color: 'bg-orange-500/10 border-orange-500/20',
      options: [
        { label: 'Sharma Family', floor: 'Block A, Floor 3', interests: 'Yoga, Reading' },
        { label: 'Patel Family', floor: 'Block B, Floor 5', interests: 'Cricket, Movies' },
        { label: 'Kumar Family', floor: 'Block A, Floor 7', interests: 'Music, Cooking' },
      ]
    },
    events: {
      title: 'Community Events',
      icon: Target,
      color: 'bg-amber-500/10 border-amber-500/20',
      options: [
        { label: 'Weekend Yoga', date: 'Sat, 7:00 AM', attendees: 15 },
        { label: 'Kids Play Date', date: 'Sun, 10:00 AM', attendees: 8 },
        { label: 'Movie Night', date: 'Fri, 8:00 PM', attendees: 25 },
      ]
    },
    complaints: {
      title: 'Raise Complaint',
      icon: Wrench,
      color: 'bg-yellow-500/10 border-yellow-500/20',
      options: [
        { label: 'Plumbing Issue', category: 'Maintenance', priority: 'High' },
        { label: 'Parking Problem', category: 'Security', priority: 'Medium' },
        { label: 'Noise Complaint', category: 'Community', priority: 'Low' },
      ]
    }
  };

  const handleFeatureClick = (feature: string) => {
    setActiveFeature(activeFeature === feature ? null : feature);
  };

  return (
    <section className="py-20 bg-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 px-4 py-2 bg-amber-500/10 text-amber-300 border border-amber-500/20">
            Sneak Peek
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white">
            Get a Glimpse of{' '}
            <span className="text-terracotta-400">
              What's Coming
            </span>
          </h2>
          <p className="text-xl text-stone-400 max-w-3xl mx-auto">
            We're building something beautiful and functional. Here's a preview of the features that will transform your community experience.
          </p>
        </div>

        {/* Feature Preview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {mockupFeatures.map((feature, index) => (
            <Card key={index} className="bg-stone-950 border-stone-800 p-6 hover:shadow-xl hover:shadow-black/30 hover:border-stone-700 transition-all duration-300 hover:-translate-y-2 cursor-pointer group">
              <CardContent className="p-0">
                <div className="flex items-start space-x-4">
                  <feature.icon className="w-9 h-9 text-terracotta-400 group-hover:scale-110 transition-transform duration-300 flex-shrink-0" strokeWidth={1.75} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-semibold text-white group-hover:text-terracotta-400 transition-colors">{feature.title}</h3>
                      <Badge variant="secondary" className="text-xs bg-stone-800 text-stone-300">
                        {feature.status}
                      </Badge>
                    </div>
                    <p className="text-stone-400">{feature.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* App Interface Mockup */}
        <div className="bg-stone-800 rounded-3xl shadow-2xl border border-stone-700 p-8 lg:p-12 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-4 text-white">The Gatify Experience</h3>
            <p className="text-stone-400">Click on any feature to explore &bull; A unified platform that just works</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Mock Phone Interface */}
            <div className="relative">
              <div className="bg-black rounded-3xl p-6 max-w-sm mx-auto border border-stone-800">
                <div className="bg-stone-900 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white">Good morning, Priya!</h4>
                    <div className="w-8 h-8 bg-terracotta-500 rounded-full"></div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Pool Button */}
                    <button
                      onClick={() => handleFeatureClick('pool')}
                      className={`bg-terracotta-500/10 rounded-xl p-3 text-center cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:-translate-y-1 border-2 ${activeFeature === 'pool' ? 'border-terracotta-500 shadow-lg' : 'border-transparent'}`}
                    >
                      <Waves className="w-6 h-6 mb-1 mx-auto text-terracotta-400" />
                      <div className="text-xs font-medium text-stone-200">Book Pool</div>
                    </button>

                    {/* Neighbors Button */}
                    <button
                      onClick={() => handleFeatureClick('neighbors')}
                      className={`bg-orange-500/10 rounded-xl p-3 text-center cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:-translate-y-1 border-2 ${activeFeature === 'neighbors' ? 'border-orange-500 shadow-lg' : 'border-transparent'}`}
                    >
                      <Users className="w-6 h-6 mb-1 mx-auto text-orange-400" />
                      <div className="text-xs font-medium text-stone-200">Neighbors</div>
                    </button>

                    {/* Events Button */}
                    <button
                      onClick={() => handleFeatureClick('events')}
                      className={`bg-amber-500/10 rounded-xl p-3 text-center cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:-translate-y-1 border-2 ${activeFeature === 'events' ? 'border-amber-500 shadow-lg' : 'border-transparent'}`}
                    >
                      <Target className="w-6 h-6 mb-1 mx-auto text-amber-400" />
                      <div className="text-xs font-medium text-stone-200">Events</div>
                    </button>

                    {/* Complaints Button */}
                    <button
                      onClick={() => handleFeatureClick('complaints')}
                      className={`bg-yellow-500/10 rounded-xl p-3 text-center cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:-translate-y-1 border-2 ${activeFeature === 'complaints' ? 'border-yellow-500 shadow-lg' : 'border-transparent'}`}
                    >
                      <Wrench className="w-6 h-6 mb-1 mx-auto text-yellow-400" />
                      <div className="text-xs font-medium text-stone-200">Complaints</div>
                    </button>
                  </div>

                  {/* Dynamic Content Area */}
                  {activeFeature ? (
                    <div className={`rounded-xl p-4 border-2 animate-fade-in ${featureDetails[activeFeature as keyof typeof featureDetails].color}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {(() => {
                            const ActiveIcon = featureDetails[activeFeature as keyof typeof featureDetails].icon;
                            return <ActiveIcon className="w-4 h-4 text-stone-200" />;
                          })()}
                          <span className="font-semibold text-sm text-white">{featureDetails[activeFeature as keyof typeof featureDetails].title}</span>
                        </div>
                        <button
                          onClick={() => setActiveFeature(null)}
                          className="w-5 h-5 rounded-full bg-stone-800 flex items-center justify-center hover:bg-stone-700 transition-colors"
                        >
                          <X className="w-3 h-3 text-stone-300" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {activeFeature === 'pool' && featureDetails.pool.options.map((option, idx) => (
                          <div key={idx} className="bg-stone-900 rounded-lg p-2 flex items-center justify-between text-xs hover:shadow-md transition-shadow cursor-pointer border border-stone-800">
                            <div>
                              <div className="font-medium text-stone-200">{option.label}</div>
                              <div className="text-stone-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {option.time}
                              </div>
                            </div>
                            <Badge variant="secondary" className="text-[10px] bg-stone-800 text-stone-300">{option.available} slots</Badge>
                          </div>
                        ))}
                        {activeFeature === 'neighbors' && featureDetails.neighbors.options.map((option, idx) => (
                          <div key={idx} className="bg-stone-900 rounded-lg p-2 flex items-center justify-between text-xs hover:shadow-md transition-shadow cursor-pointer border border-stone-800">
                            <div>
                              <div className="font-medium text-stone-200">{option.label}</div>
                              <div className="text-stone-400 flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {option.floor}
                              </div>
                            </div>
                            <span className="text-[10px] text-stone-400">{option.interests}</span>
                          </div>
                        ))}
                        {activeFeature === 'events' && featureDetails.events.options.map((option, idx) => (
                          <div key={idx} className="bg-stone-900 rounded-lg p-2 flex items-center justify-between text-xs hover:shadow-md transition-shadow cursor-pointer border border-stone-800">
                            <div>
                              <div className="font-medium text-stone-200">{option.label}</div>
                              <div className="text-stone-400 flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> {option.date}
                              </div>
                            </div>
                            <Badge variant="secondary" className="text-[10px] bg-stone-800 text-stone-300"><Users className="w-3 h-3 inline mr-1" />{option.attendees}</Badge>
                          </div>
                        ))}
                        {activeFeature === 'complaints' && featureDetails.complaints.options.map((option, idx) => (
                          <div key={idx} className="bg-stone-900 rounded-lg p-2 flex items-center justify-between text-xs hover:shadow-md transition-shadow cursor-pointer border border-stone-800">
                            <div>
                              <div className="font-medium text-stone-200">{option.label}</div>
                              <div className="text-stone-400">{option.category}</div>
                            </div>
                            <Badge variant={option.priority === 'High' ? 'destructive' : 'secondary'} className={option.priority === 'High' ? 'text-[10px]' : 'text-[10px] bg-stone-800 text-stone-300'}>{option.priority}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-stone-800/60 rounded-xl p-3">
                      <div className="text-xs text-stone-400 mb-2">Recent Activity</div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                          <div className="text-xs text-stone-300">Gym booked for 7 AM</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-terracotta-500 rounded-full"></div>
                          <div className="text-xs text-stone-300">Guest pass activated</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Features List */}
            <div className="space-y-6">
              <div className="flex items-start space-x-4 p-4 rounded-xl hover:bg-terracotta-500/10 transition-colors cursor-pointer group">
                <div className="w-8 h-8 bg-terracotta-500/10 border border-terracotta-500/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-terracotta-400 font-bold text-sm">1</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1 text-white group-hover:text-terracotta-400 transition-colors">One-Touch Booking</h4>
                  <p className="text-sm text-stone-400">Reserve amenities in seconds, not minutes</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded-xl hover:bg-orange-500/10 transition-colors cursor-pointer group">
                <div className="w-8 h-8 bg-orange-500/10 border border-orange-500/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-orange-400 font-bold text-sm">2</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1 text-white group-hover:text-orange-400 transition-colors">Smart Notifications</h4>
                  <p className="text-sm text-stone-400">Get updates that matter, when they matter</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded-xl hover:bg-amber-500/10 transition-colors cursor-pointer group">
                <div className="w-8 h-8 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-amber-400 font-bold text-sm">3</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1 text-white group-hover:text-amber-400 transition-colors">Community Connection</h4>
                  <p className="text-sm text-stone-400">Meet neighbors with similar interests</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreviewSection;
