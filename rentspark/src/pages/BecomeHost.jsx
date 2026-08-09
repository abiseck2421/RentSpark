import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import HostWizard from '../components/host/HostWizard';

export default function BecomeHost() {
  const [showHeader, setShowHeader] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-blue-500/30 text-gray-900">
      <Navbar />

      <main className={`px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-28 ${showHeader ? 'pb-8' : 'pb-32 md:pb-32'}`}>
        {showHeader && (
          <div className="mb-10 text-center">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3 text-gray-900">
              Become a Host
            </h1>
            <p className="text-base text-gray-500 max-w-lg mx-auto">
              List your property and start earning with RentSpark. Reach thousands of verified renters.
            </p>
          </div>
        )}

        <HostWizard onStepChange={step => setShowHeader(step === 1)} />
      </main>
    </div>
  );
}
