import React, { useEffect } from "react";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import Hero from "../components/Hero";
import FeaturedProperties from "../components/FeaturedProperties";
import WhyChooseUs from "../components/WhyChooseUs";
import PropertyCategories from "../components/PropertyCategories";
import HostBanner from "../components/HostBanner";
import Footer from "../components/Footer";

function Home() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500/30 overflow-x-hidden">
      <Navbar />
      <Hero />
      <FeaturedProperties />
      <WhyChooseUs />
      <PropertyCategories />
      <HostBanner />
      <div className="pb-20 md:pb-0">
        <Footer />
      </div>
      <BottomNav />
    </div>
  );
}

export default Home;