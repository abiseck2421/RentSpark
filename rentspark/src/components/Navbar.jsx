import React, { useState, useRef, useEffect } from "react";
import { Menu, Globe, Search, X } from "lucide-react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth";
import AuthModal from "./AuthModal";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const { user, login, logout } = useAuth();
  const pendingHostRef = useRef(false);
  const profileMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isRentalsPage = location.pathname === "/rentals";

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user?.name?.trim() || "Guest";
  // Signed-in users get their initial in place of the language/region globe.
  const userInitial = (user?.name?.trim() || user?.email?.trim() || "")
    .charAt(0)
    .toUpperCase();

  const handleLoginSuccess = (profile) => {
    login(profile);
    if (pendingHostRef.current) {
      pendingHostRef.current = false;
      navigate("/host");
    }
  };

  const goToProfile = () => {
    setIsProfileMenuOpen(false);
    navigate("/profile");
  };

  const openAuthModal = () => {
    setIsProfileMenuOpen(false);
    setIsAuthModalOpen(true);
  };

  // Unauthenticated users get the login modal first; /host is reached after.
  const handleBecomeHost = () => {
    setIsProfileMenuOpen(false);
    if (user) {
      navigate("/host");
      return;
    }
    pendingHostRef.current = true;
    openAuthModal();
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#111827]/80 backdrop-blur-lg border-b border-white/10 shadow-sm transition-all duration-300">
      <div className="w-full max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="flex justify-between items-center h-16 lg:h-20">
          {/* Logo on the left */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold cursor-pointer">
              <span className="text-white">Rent</span><span className="text-blue-500">Spark</span>
            </Link>
          </div>

          {/* Navigation items on the right */}
          <div className="hidden md:flex items-center gap-0">
            <NavLink to="/rentals" className={({ isActive }) => `px-4 py-2 rounded-full transition-colors font-medium ${isActive ? "text-blue-500 font-semibold bg-gray-800/50" : "text-gray-300 hover:text-white hover:bg-blue-500"}`}>
              Rentals
            </NavLink>
            
            <div className="flex items-center gap-4 relative ml-4" ref={profileMenuRef}>
              <button 
                title={user ? displayName : "Language & Region"}
                aria-label={user ? `Open ${displayName}'s profile` : "Language & Region"}
                onClick={user ? goToProfile : undefined}
                className="flex items-center justify-center p-2 text-gray-300 bg-transparent border border-gray-600/60 hover:bg-blue-500 hover:border-blue-500 hover:text-white rounded-full transition-all duration-300 cursor-pointer"
              >
                {user ? (
                  <span
                    aria-hidden="true"
                    className="flex items-center justify-center h-5 w-5 text-sm font-semibold leading-none"
                  >
                    {userInitial}
                  </span>
                ) : (
                  <Globe size={20} />
                )}
              </button>
              
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center justify-center p-2 text-gray-300 bg-transparent border border-gray-600/60 hover:bg-blue-500 hover:border-blue-500 hover:text-white rounded-full transition-all duration-300 cursor-pointer"
              >
                <Menu size={20} />
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 top-[calc(100%+0.5rem)] w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-200 py-2 origin-top-right animate-in fade-in zoom-in-95 duration-200 z-50">
                  {user ? (
                    <>
                      <button
                        onClick={goToProfile}
                        className="w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent"
                      >
                        <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                        <p className="text-xs text-gray-500">View Profile</p>
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors cursor-pointer bg-transparent border-none">
                        Messages
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors cursor-pointer bg-transparent border-none">
                        Trips
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button 
                        onClick={handleBecomeHost}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Become a Host
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none">
                        Help Center
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button 
                        onClick={() => logout()}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={openAuthModal}
                        className="w-full text-left px-4 py-3 text-sm text-gray-900 font-semibold hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Log in or Sign Up
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button 
                        onClick={handleBecomeHost}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Become a Host
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none">
                        Help Center
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile search button */}
          {!isRentalsPage && (
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => { setIsSearchOpen(!isSearchOpen); }}
                className="text-gray-300 hover:text-white p-2 transition-colors duration-300 cursor-pointer"
              >
                {isSearchOpen ? <X size={22} /> : <Search size={22} />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile search dropdown */}
      {isSearchOpen && (
        <div className="md:hidden bg-[#111827]/95 backdrop-blur-xl absolute w-full px-5 pb-5 pt-4 shadow-xl z-40 border-b border-gray-800">
          <SearchBar />
        </div>
      )}

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLoginSuccess={handleLoginSuccess}
      />
    </nav>
  );
}