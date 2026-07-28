import React from "react";
import SearchBar from "./SearchBar";
import { ShieldCheck, CheckCircle, Clock } from "lucide-react";

export default function Hero() {
  return (
    <div className="relative h-[50vh] min-h-[300px] flex items-center pt-10 md:h-[35vh] md:pt-16 xl:h-[50vh] xl:pt-10 max-md:h-auto max-md:min-h-0 max-md:pt-14 max-md:pb-8 max-md:flex-none">
      <div className="absolute inset-0 z-0 bg-gray-900"></div>
      
      <div className="relative z-10 max-w-[90rem] mx-auto px-4 md:px-10 w-full">
        <div className="flex flex-col xl:flex-row items-center justify-between gap-8 xl:gap-4 w-full">
          
          {/* Left Content */}
          <div className="w-full xl:w-5/12 flex flex-col md:items-center md:text-center xl:items-start xl:text-left animate-in fade-in slide-in-from-bottom-8 duration-1000 drop-shadow-xl pt-4">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white leading-tight mb-3 drop-shadow-xl">
              Find your <span className="text-blue-500 relative whitespace-nowrap drop-shadow-none">perfect place<svg className="absolute w-full h-3 -bottom-1 left-0 text-blue-500/30" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="2" fill="none"/></svg></span>
            </h1>
            <p className="text-sm md:text-lg text-gray-200 mb-6 max-w-lg font-light leading-relaxed drop-shadow-md">
              Seamless rentals designed for your lifestyle.
            </p>

            <div className="flex flex-row flex-wrap items-center gap-4 md:gap-6 text-white w-full md:justify-center xl:justify-start">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" />
                <span className="font-medium text-xs md:text-sm">Verified Listings</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-blue-400 shrink-0" />
                <span className="font-medium text-xs md:text-sm">No Brokerage</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-blue-400 shrink-0" />
                <span className="font-medium text-xs md:text-sm">Easy Booking</span>
              </div>
            </div>
          </div>

          {/* Right Content - Search Bar */}
          <div className="hidden md:flex w-full xl:w-7/12 flex-col justify-center md:items-center xl:items-end animate-in fade-in slide-in-from-right-8 duration-1000 delay-100 pt-8 xl:pt-4">
            <div className="w-full md:max-w-2xl lg:max-w-3xl transition-all">
              <SearchBar />
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}