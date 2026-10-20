import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import AuthModal from '../components/auth/AuthModal';
import HostWizard from '../components/host/HostWizard';
import { useAuth } from '../auth';

function HostGate() {
  const { login } = useAuth();
  const [authOpen, setAuthOpen] = useState(true);

  return (
    <div className="min-h-svh bg-gray-50 font-sans selection:bg-blue-500/30 text-gray-900">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-24 pb-8">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3 text-gray-900">
            Become a Host
          </h1>
          <p className="text-base text-gray-500 max-w-lg mx-auto">
            List your property and start earning with RentSpark. Reach thousands of verified renters.
          </p>
        </div>

        {!authOpen && (
          <div className="max-w-xl mx-auto text-center bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <p className="text-gray-600 mb-6">
              Please log in or sign up to start hosting your property.
            </p>
            <button
              onClick={() => setAuthOpen(true)}
              className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Log in or Sign Up
            </button>
          </div>
        )}
      </main>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={login}
      />
    </div>
  );
}

export default function BecomeHost() {
  const { user } = useAuth();
  const [showHeader, setShowHeader] = useState(true);

  if (!user) {
    return <HostGate />;
  }

  return (
    <div className="min-h-svh bg-gray-50 font-sans selection:bg-blue-500/30 text-gray-900">
      <Navbar />

      <main className={`px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-24 ${showHeader ? 'pb-8' : 'pb-32 md:pb-32'}`}>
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
