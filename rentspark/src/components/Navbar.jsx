import React, { useState, useRef, useEffect } from "react";
import { Menu, X, Globe, Search } from "lucide-react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import AuthModal from "./AuthModal";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null); // Simple auth state mock
  const profileMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinkClasses = ({ isActive }) =>
    `transition-colors duration-300 ${
      isActive ? "text-blue-500 font-semibold" : "text-gray-300 hover:text-white"
    }`;

  const handleLoginSuccess = () => {
    setUser({ name: "User" });
  };

  const openAuthModal = () => {
    setIsOpen(false);
    setIsProfileMenuOpen(false);
    setIsAuthModalOpen(true);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#111827]/80 backdrop-blur-lg border-b border-white/10 shadow-sm transition-all duration-300">
      <div className="w-full max-w-[90rem] mx-auto px-4 md:px-10">
        <div className="flex justify-between items-center h-16 md:h-20">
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
            <NavLink 
              to="/host" 
              className={({ isActive }) => `px-4 py-2 rounded-full transition-colors font-medium ${isActive ? "text-blue-500 font-semibold bg-gray-800/50" : "text-gray-300 hover:text-white hover:bg-blue-500"}`}
            >
              Become a Host
            </NavLink>
            
            <div className="flex items-center gap-4 relative ml-4" ref={profileMenuRef}>
              <button 
                title="Language & Region"
                className="flex items-center justify-center p-2 text-gray-300 bg-transparent border border-gray-600/60 hover:bg-blue-500 hover:border-blue-500 hover:text-white rounded-full transition-all duration-300 cursor-pointer"
              >
                <Globe size={20} />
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
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">View Profile</p>
                      </div>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors cursor-pointer bg-transparent border-none">
                        Messages
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors cursor-pointer bg-transparent border-none">
                        Trips
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button 
                        onClick={() => {
                          navigate("/host");
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Become a Host
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent border-none">
                        Help Center
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button 
                        onClick={() => setUser(null)}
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
                        onClick={() => {
                          navigate("/host");
                          setIsProfileMenuOpen(false);
                        }}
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

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-1">
            <button 
              onClick={() => { setIsSearchOpen(!isSearchOpen); setIsOpen(false); }}
              className="text-gray-300 hover:text-white p-2 transition-colors duration-300"
            >
              <Search size={22} />
            </button>
            <button 
              onClick={() => { setIsOpen(!isOpen); setIsSearchOpen(false); }} 
              className="text-gray-300 hover:text-white p-2 transition-colors duration-300"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile search dropdown */}
      {isSearchOpen && (
        <div className="md:hidden bg-[#111827]/95 backdrop-blur-xl absolute w-full px-5 pb-5 pt-4 shadow-xl z-40 border-b border-gray-800">
          <SearchBar />
        </div>
      )}

      {/* Mobile drawer */}
      {isOpen && (
        <div className="md:hidden bg-[#111827]/95 backdrop-blur-xl absolute w-full pb-6 px-4 shadow-xl z-40 border-b border-gray-800">
          <div className="flex flex-col space-y-6 pt-6">
            <NavLink 
              to="/rentals" 
              onClick={() => setIsOpen(false)}
              className={navLinkClasses}
            >
              <span className="block w-full text-center">Rentals</span>
            </NavLink>
            <div className="flex flex-col space-y-4">
              <NavLink 
                to="/host" 
                onClick={() => setIsOpen(false)}
                className={navLinkClasses}
              >
                <span className="block w-full text-center">Become a Host</span>
              </NavLink>
              {user ? (
                <div className="flex flex-col items-center justify-center gap-2 py-2">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <span className="font-medium">{user.name}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setUser(null);
                      setIsOpen(false);
                    }}
                    className="text-sm text-gray-400 hover:text-white"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => {
                    openAuthModal();
                  }}
                  className="text-center px-4 py-2 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 cursor-pointer"
                >
                  Log in or Sign Up
                </button>
              )}
            </div>
          </div>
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