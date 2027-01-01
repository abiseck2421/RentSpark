import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import AuthModal from "../components/auth/AuthModal";
import { useAuth } from "../auth";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  Check,
  ChevronRight,
  Heart,
  Home,
  LogOut,
  Mail,
  Pencil,
  Phone,
  User,
  X,
} from "lucide-react";

function getInitials(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const quickLinks = [
  {
    to: "/my-bookings",
    icon: CalendarCheck,
    title: "My Bookings",
    description: "Browse and manage your stays",
  },
  {
    to: "/wishlist",
    icon: Heart,
    title: "Wishlist",
    description: "Properties you've saved",
  },
  {
    to: "/host",
    icon: Home,
    title: "Become a Host",
    description: "List your property",
  },
];

// Unauthenticated visitors get the existing dummy login modal, mirroring the
// pattern already used on the Become a Host page.
function ProfileGate() {
  const { login } = useAuth();
  const [authOpen, setAuthOpen] = useState(true);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500/30">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pt-24 pb-28 md:pb-16">
        <div className="text-center bg-gray-800 border border-gray-700 rounded-3xl p-8 md:p-12">
          <div className="w-16 h-16 mx-auto mb-5 bg-blue-900/30 rounded-full flex items-center justify-center">
            <User size={30} className="text-blue-400" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">Your Profile</h1>
          <p className="text-gray-400 mb-7 max-w-md mx-auto">
            Log in or sign up to view and manage your profile, bookings and wishlist.
          </p>
          <button
            onClick={() => setAuthOpen(true)}
            className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Log in or Sign Up
          </button>
        </div>
      </main>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={login}
      />
      <BottomNav />
    </div>
  );
}

function ProfileContent({ user }) {
  const { updateUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(user.name || "");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const displayName = user.name?.trim() || "Guest";
  const initials = getInitials(user.name);
  const email = user.email?.trim();
  const phone = user.phone?.trim();

  const startEdit = () => {
    setDraftName(user.name || "");
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraftName(user.name || "");
    setIsEditing(false);
  };

  const saveName = (e) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) {
      toast.error("Please enter your name.");
      return;
    }
    if (trimmed !== user.name) {
      updateUser({ name: trimmed });
      toast.success("Profile updated");
    }
    setIsEditing(false);
  };

  const infoRows = [
    { icon: User, label: "Full name", value: displayName },
    { icon: Mail, label: "Email", value: email },
    { icon: Phone, label: "Phone", value: phone },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500/30">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pt-24 pb-28 md:pb-16">
        {/* Profile header */}
        <section className="bg-gray-800 border border-gray-700 rounded-3xl p-6 md:p-8 mb-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-2xl md:text-3xl font-bold shadow-lg shadow-blue-900/30">
              {initials || <User size={36} />}
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold text-white truncate">
                {displayName}
              </h1>
              <p className="text-sm text-gray-400 truncate">
                {email || phone || "Welcome to RentSpark"}
              </p>
            </div>
          </div>
        </section>

        {/* Personal information / Edit Profile */}
        <section className="bg-gray-800 border border-gray-700 rounded-2xl p-6 md:p-7 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-white">Personal information</h2>
            {!isEditing && (
              <button
                onClick={startEdit}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              >
                <Pencil size={16} /> Edit Profile
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={saveName} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-gray-400 mb-1.5"
                >
                  Display name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  autoFocus
                  className="block w-full px-4 py-3 bg-gray-900/60 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
                  placeholder="Enter your name"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <Check size={16} /> Save changes
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-transparent border border-gray-600 text-gray-300 text-sm font-semibold hover:bg-gray-700/50 transition-colors cursor-pointer"
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="divide-y divide-gray-700">
              {infoRows.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-900/30 flex items-center justify-center">
                      <Icon size={18} className="text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs uppercase tracking-wide text-gray-500">{row.label}</dt>
                      <dd
                        className={`text-sm font-medium truncate ${
                          row.value ? "text-white" : "text-gray-500"
                        }`}
                      >
                        {row.value || "Not provided"}
                      </dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          )}
        </section>

        {/* Quick links */}
        <section className="mb-6">
          <h2 className="text-lg font-bold text-white mb-4">Your activity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {quickLinks.map((row) => {
              const Icon = row.icon;
              return (
                <Link
                  key={row.to}
                  to={row.to}
                  className="group flex sm:flex-col items-center sm:items-start gap-4 sm:gap-3 bg-gray-800 border border-gray-700 rounded-2xl p-5 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-900/20 transition-all duration-300"
                >
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Icon size={20} className="text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-white">{row.title}</p>
                      <ChevronRight
                        size={16}
                        className="text-gray-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{row.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Account actions */}
        <section className="bg-gray-800 border border-gray-700 rounded-2xl p-2">
          <button
            onClick={logout}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-xl hover:bg-gray-700/50 transition-colors cursor-pointer text-left"
          >
            <div className="w-10 h-10 shrink-0 rounded-xl bg-red-900/30 flex items-center justify-center">
              <LogOut size={18} className="text-red-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Log out</p>
              <p className="text-xs text-gray-400">Sign out of your RentSpark account</p>
            </div>
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  return user ? <ProfileContent user={user} /> : <ProfileGate />;
}
