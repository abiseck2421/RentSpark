import React from "react";

// First step of the auth flow: asks for an email address or phone number and
// shows the (placeholder) social sign-in buttons. Submission logic lives in
// AuthModal's `handleIdentifierSubmit`; this component only renders the form.
export default function IdentifierStep({ identifier, onIdentifierChange, onSubmit, isSending }) {
  return (
    <>
      <h2 
        className="text-[24px] font-bold text-gray-900 mb-8 text-center"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        Log in or sign up
      </h2>
      <form onSubmit={onSubmit} className="space-y-5">
        <input
          type="text"
          required
          className="block w-full px-5 py-4 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
          placeholder="Phone number or email"
          value={identifier}
          onChange={(e) => onIdentifierChange(e.target.value)}
        />

        <button
          type="submit"
          disabled={isSending}
          className={`w-full flex justify-center py-4 px-4 rounded-xl shadow-sm text-[15px] font-semibold text-white transition-colors duration-200 ${
            isSending ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
          }`}
        >
          {isSending ? "Sending..." : "Continue"}
        </button>
      </form>

      <div className="mt-8 mb-8">
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-gray-300" />
          <span className="mx-4 text-base font-medium text-gray-500">or</span>
          <div className="flex-grow border-t border-gray-300" />
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button type="button" className="flex-1 flex items-center justify-center p-4 border border-gray-300 rounded-xl bg-white hover:bg-gray-50 hover:border-blue-500 transition-all duration-200 cursor-pointer">
          <img className="h-6 w-6" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
        </button>
        <button type="button" className="flex-1 flex items-center justify-center p-4 border border-gray-300 rounded-xl bg-white hover:bg-gray-50 hover:border-blue-500 transition-all duration-200 cursor-pointer">
           <svg className="h-6 w-6 text-gray-900" fill="currentColor" viewBox="0 0 384 512">
            <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
          </svg>
        </button>
      </div>
    </>
  );
}
