import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Building2, Heart, Plus, User } from "lucide-react";
import { useAuth } from "../auth";

const navItems = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/rentals", icon: Building2, label: "Rentals" },
  { to: "/wishlist", icon: Heart, label: "Wishlist" },
  { to: "/host", icon: Plus, label: "Host" },
  { to: "/profile", icon: User, label: "Profile" },
];

export default function BottomNav() {
  const { user } = useAuth();

  // Logged-out visitors see "Login" on the last tab; /profile prompts them to
  // sign in, and once signed in the tab reads "Profile" again.
  const items = navItems.map((item) =>
    item.to === "/profile" ? { ...item, label: user ? "Profile" : "Login" } : item
  );

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-gray-200 shadow-[0_-4px_20px_rgb(0,0,0,0.08)]">
      <div className="flex justify-around items-center h-14 px-2 safe-area-inset">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 w-full py-1 transition-all duration-200 ${
                isActive
                  ? "text-blue-500"
                  : "text-gray-500 active:scale-90 active:text-blue-400"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`relative flex items-center justify-center w-10 h-8 transition-all duration-200 ${
                    isActive ? "scale-110" : "scale-100"
                  }`}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className="transition-all duration-200"
                  />
                </div>
                <span
                  className={`text-[10px] leading-tight transition-all duration-200 ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
