import React from 'react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import HostForm from '../components/HostForm';
import { CheckCircle, Shield, TrendingUp } from 'lucide-react';

export default function BecomeHost() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-blue-500/30 text-gray-900">
      <Navbar />
      
      <main className="pt-28 pb-24 md:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Form Column */}
          <div className="space-y-8 relative z-10">
            <div>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3 text-gray-900">
                Become a Host
              </h1>
              <p className="text-base text-gray-600 max-w-lg">
                List your property and start earning with RentSpark. Reach thousands of verified renters.
              </p>
            </div>

            <HostForm />
          </div>

          {/* Right Image/Stats Column */}
          <div className="relative hidden lg:block space-y-6 lg:space-y-8">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-100/50 blur-[120px] rounded-full pointer-events-none"></div>
            
            {/* Image Container */}
            <div className="relative h-[480px] xl:h-[540px] w-full rounded-[2.5rem] overflow-hidden shadow-2xl group">
              <img 
                src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Luxury Modern Villa" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {/* Gradient Overlay for subtle depth */}
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
            </div>

            {/* Stat Cards Below Image */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10 w-full px-2">
              <div className="bg-white/80 backdrop-blur-xl border-2 border-gray-300 p-5 rounded-2xl flex flex-col items-start gap-4 transform transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg cursor-default group/card">
                <div className="w-12 h-12 bg-blue-50 group-hover/card:bg-blue-100 rounded-xl flex items-center justify-center transition-colors">
                  <CheckCircle className="text-blue-500" size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg leading-tight">Verified Hosts</h4>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">Join our trusted community</p>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-xl border-2 border-gray-300 p-5 rounded-2xl flex flex-col items-start gap-4 transform transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg cursor-default group/card">
                <div className="w-12 h-12 bg-emerald-50 group-hover/card:bg-emerald-100 rounded-xl flex items-center justify-center transition-colors">
                  <TrendingUp className="text-emerald-500" size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg leading-tight">Easy Listing</h4>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">List in under 5 minutes</p>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-xl border-2 border-gray-300 p-5 rounded-2xl flex flex-col items-start gap-4 transform transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg cursor-default group/card">
                <div className="w-12 h-12 bg-purple-50 group-hover/card:bg-purple-100 rounded-xl flex items-center justify-center transition-colors">
                  <Shield className="text-purple-500" size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg leading-tight">Secure Platform</h4>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">Protected payments & info</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
