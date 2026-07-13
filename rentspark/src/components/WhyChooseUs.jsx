import React from 'react';
import { ShieldCheck, Search, Users, Shield, Headphones, Zap } from 'lucide-react';

const features = [
  {
    icon: <ShieldCheck className="w-8 h-8 text-blue-400" />,
    title: 'Verified Properties',
    description: 'Every property is physically verified to ensure you get exactly what you see.'
  },
  {
    icon: <Users className="w-8 h-8 text-blue-400" />,
    title: 'No Brokerage',
    description: 'Zero hidden fees. We connect you directly with property owners.'
  },
  {
    icon: <Headphones className="w-8 h-8 text-blue-400" />,
    title: 'Direct Owner Contact',
    description: 'Speak seamlessly with owners without middlemen interference.'
  },
  {
    icon: <Shield className="w-8 h-8 text-blue-400" />,
    title: 'Secure Booking',
    description: 'Your payments are secure with our bank-grade encryption.'
  },
  {
    icon: <Zap className="w-8 h-8 text-blue-400" />,
    title: 'Fast Search',
    description: 'Find your perfect home in minutes using our smart filters.'
  },
  {
    icon: <Search className="w-8 h-8 text-blue-400" />,
    title: '24/7 Support',
    description: 'Round the clock assistance to help you with any issues.'
  }
];

export default function WhyChooseUs() {
  return (
    <section className="py-12 md:py-20 bg-gray-800">
      <div className="max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="text-center mb-10 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">Why Choose RentSpark?</h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-lg">
            We've revolutionized the renting experience. Say goodbye to endless brokerage fees and fake listings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="bg-gray-900 border border-gray-700 rounded-2xl p-5 md:p-8 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-900/20 transition-all duration-300 group"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-base md:text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}