import React from "react";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import { Heart } from "lucide-react";

export default function Wishlist() {
  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500/30">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-500 gap-4 pt-20 pb-24 md:pb-0">
        <Heart size={48} strokeWidth={1.2} />
        <h1 className="text-2xl font-semibold text-gray-300">Your wishlist is empty</h1>
        <p className="text-sm text-gray-500">Save properties you love and they will appear here.</p>
      </div>
      <BottomNav />
    </div>
  );
}
