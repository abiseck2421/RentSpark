import React from 'react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import HostWizard from '../components/host/HostWizard';

export default function BecomeHost() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-blue-500/30 text-gray-900">
      <Navbar />

      <main className="pt-28 pb-24 md:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3 text-gray-900">
            Become a Host
          </h1>
          <p className="text-base text-gray-500 max-w-lg mx-auto">
            List your property and start earning with RentSpark. Reach thousands of verified renters.
          </p>
        </div>

        <HostWizard />
      </main>
      <BottomNav />
    </div>
  );
}
