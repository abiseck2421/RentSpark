import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  MapPin,
  RefreshCw,
} from "lucide-react";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import AuthModal from "../components/auth/AuthModal";
import { useAuth } from "../auth";
import { getMyBookings } from "../api";

const STATUS_FILTERS = ["All", "Pending", "Confirmed", "Rejected", "Cancelled", "Completed"];

const STATUS_STYLES = {
  Pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Confirmed: "bg-green-500/15 text-green-300 border-green-500/30",
  Rejected: "bg-red-500/15 text-red-300 border-red-500/30",
  Cancelled: "bg-gray-500/20 text-gray-300 border-gray-500/40",
  Completed: "bg-blue-500/15 text-blue-300 border-blue-500/30",
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800";

function formatAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
    : "—";
}

function formatDate(value) {
  if (!value) return "Open-ended";

  // The API returns plain YYYY-MM-DD dates; parse as UTC to avoid timezone shifts.
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;

  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function BookingCard({ booking }) {
  const property = booking.property || {};
  const statusStyle = STATUS_STYLES[booking.status] || "bg-gray-700/50 text-gray-300 border-gray-600";

  return (
    <article className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden shadow-lg flex flex-col transition-all duration-300 hover:border-blue-500/50">
      <div className="relative h-44 sm:h-48 shrink-0 overflow-hidden">
        <img
          src={property.image || FALLBACK_IMAGE}
          alt={property.title || "Property"}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent" />
        <span
          className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur ${statusStyle}`}
        >
          {booking.status}
        </span>
        {property.type && (
          <span className="absolute bottom-3 left-3 bg-gray-900/80 backdrop-blur text-white text-xs font-medium px-2.5 py-1 rounded-lg border border-gray-700">
            {property.type}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <h2 className="text-lg font-bold text-white leading-tight mb-1">
          {property.title || "Property"}
        </h2>
        <p className="text-sm text-gray-400 flex items-center gap-1.5 mb-4">
          <MapPin size={15} className="shrink-0 text-blue-400" />
          <span className="truncate">{property.location || "Location not available"}</span>
        </p>

        <div className="rounded-xl bg-gray-900/60 border border-gray-700/80 p-3.5 mb-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
            <CalendarDays size={14} className="text-blue-400" />
            Booking dates
          </div>
          <div className="flex items-center gap-3 text-sm text-white font-medium">
            <div className="min-w-0">
              <span className="block text-[11px] text-gray-500 font-normal">Move-in</span>
              {formatDate(booking.move_in_date)}
            </div>
            <span className="text-gray-600 shrink-0">→</span>
            <div className="min-w-0">
              <span className="block text-[11px] text-gray-500 font-normal">Move-out</span>
              {formatDate(booking.move_out_date)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-auto pt-3 border-t border-gray-700">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold mb-0.5">
              Monthly rent
            </p>
            <p className="text-base font-bold text-white">
              {formatAmount(booking.monthly_rent ?? property.monthly_rent)}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold mb-0.5">
              Advance amount
            </p>
            <p className="text-base font-bold text-white">
              {formatAmount(booking.advance_amount)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

function MyBookingsGate() {
  const { login } = useAuth();
  const [authOpen, setAuthOpen] = useState(true);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500/30">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pt-24 pb-28 md:pb-16">
        <div className="text-center bg-gray-800 border border-gray-700 rounded-3xl p-8 md:p-12">
          <div className="w-16 h-16 mx-auto mb-5 bg-blue-900/30 rounded-full flex items-center justify-center">
            <CalendarCheck size={30} className="text-blue-400" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">My Bookings</h1>
          <p className="text-gray-400 mb-7 max-w-md mx-auto">
            Log in or sign up to view and manage your booking requests.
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

function MyBookingsContent({ user }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, bookings: [], error: "" });

  const userId = Number.isInteger(user?.id) && user.id > 0 ? user.id : null;
  const requestKey = `${userId ?? "none"}:${reloadKey}`;
  const isCurrent = result.key === requestKey;
  const loading = userId !== null && !isCurrent;
  const bookings = isCurrent ? result.bookings : [];
  const displayError =
    userId === null
      ? "We couldn't identify your account. Please log in again."
      : isCurrent
        ? result.error
        : "";

  useEffect(() => {
    if (userId === null) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    getMyBookings(userId, { signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            bookings: Array.isArray(data) ? data : [],
            error: "",
          });
        }
      })
      .catch((err) => {
        if (cancelled || err.name === "AbortError") return;
        setResult({
          key: requestKey,
          bookings: [],
          error: err.message || "We couldn't load your bookings. Please try again.",
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [userId, requestKey]);

  const filteredBookings =
    activeFilter === "All"
      ? bookings
      : bookings.filter((booking) => booking.status === activeFilter);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500/30">
      <Navbar />

      <main className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pt-24 pb-28 md:pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              My Bookings
            </h1>
            <p className="text-sm text-gray-400 mt-1">Track your booking requests and stays.</p>
          </div>
          {!loading && !displayError && (
            <p className="text-sm text-gray-400">
              {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
            <p className="text-sm text-gray-400">Loading your bookings...</p>
          </div>
        ) : displayError ? (
          <div className="bg-gray-800 border border-red-500/30 rounded-2xl p-8 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
              <AlertCircle size={28} className="text-red-400" />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">Couldn&apos;t load your bookings</h2>
            <p className="text-sm text-gray-400 mb-6 max-w-md mx-auto">{displayError}</p>
            <button
              onClick={() => setReloadKey((key) => key + 1)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <RefreshCw size={16} /> Try again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 md:p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-5 bg-blue-900/30 rounded-full flex items-center justify-center">
              <CalendarCheck size={30} className="text-blue-400" />
            </div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-2">No bookings yet</h2>
            <p className="text-sm text-gray-400 mb-6 max-w-sm mx-auto">
              When you request a booking, it will appear here so you can track its status.
            </p>
            <Link
              to="/rentals"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Explore Rentals
            </Link>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label="Filter bookings by status"
              className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1 mb-6"
            >
              {STATUS_FILTERS.map((status) => {
                const isActive = activeFilter === status;
                const count =
                  status === "All"
                    ? bookings.length
                    : bookings.filter((booking) => booking.status === status).length;

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setActiveFilter(status)}
                    className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-gray-800 text-gray-300 border-gray-700 hover:border-blue-500/50 hover:text-white"
                    }`}
                  >
                    {status}
                    <span className={`ml-2 text-xs ${isActive ? "text-blue-100" : "text-gray-500"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredBookings.map((booking) => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            ) : (
              <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center">
                <h2 className="text-lg font-bold text-white mb-2">
                  No {activeFilter} bookings
                </h2>
                <p className="text-sm text-gray-400 mb-6">
                  You don&apos;t have any bookings with this status yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveFilter("All")}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Show All Bookings
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default function MyBookings() {
  const { user } = useAuth();
  return user ? <MyBookingsContent user={user} /> : <MyBookingsGate />;
}
