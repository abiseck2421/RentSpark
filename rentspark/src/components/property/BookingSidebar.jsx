import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { bookProperty } from '../../api';

export default function BookingSidebar({ property }) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [booking, setBooking] = useState(false);

  const price = Number(property.price) || 0;
  const maxGuests = property.guestCapacity || property.bedrooms * 2 || 4;

  const nights = checkIn && checkOut
    ? Math.max(0, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)))
    : 0;

  const totalPrice = nights * price;

  const handleBook = async () => {
    if (!checkIn || !checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    if (nights < 1) {
      toast.error('Check-out must be after check-in');
      return;
    }

    setBooking(true);
    const result = await bookProperty(property.id);
    setBooking(false);

    if (result) {
      toast.success('Booking successful!');
    } else {
      toast.error('Booking failed. The property may no longer be available.');
    }
  };

  const StatusBadge = ({ available }) => {
    if (available) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold bg-green-900/40 text-green-300 border border-green-700">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          Available
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold bg-red-900/40 text-red-300 border border-red-700">
        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
        Booked
      </span>
    );
  };

  return (
    <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-lg p-6 h-full">
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <span className="text-2xl font-black text-white">₹{price.toLocaleString('en-IN')}</span>
          <span className="text-gray-300 text-sm font-medium"> /month</span>
        </div>
        <StatusBadge available={property.available} />
      </div>

      {property.available ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Check-in</label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Check-out</label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                min={checkIn || new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">Guests</label>
            <div className="flex items-center border border-gray-600 rounded-lg overflow-hidden">
              <button
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                disabled={guests <= 1}
                className="px-3 py-2.5 text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Decrease guests"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" /></svg>
              </button>
              <span className="flex-1 text-center text-sm font-semibold text-white">{guests}</span>
              <button
                onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
                disabled={guests >= maxGuests}
                className="px-3 py-2.5 text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Increase guests"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              </button>
            </div>
          </div>

          {nights > 0 && (
            <div className="border-t border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-300">
                <span>₹{price.toLocaleString('en-IN')} x {nights} {nights === 1 ? 'month' : 'months'}</span>
                <span>₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-300">
                <span>Service fee</span>
                <span>₹{(totalPrice * 0.1).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-gray-700">
                <span>Total</span>
                <span>₹{(totalPrice + totalPrice * 0.1).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          )}

          <button
            onClick={handleBook}
            disabled={booking}
            className={`w-full py-3 rounded-xl font-bold text-base transition-all duration-200 flex items-center justify-center gap-2 ${
              booking
                ? 'bg-blue-400 text-white cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 cursor-pointer shadow-md hover:shadow-lg'
            }`}
          >
            {booking ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                Booking...
              </>
            ) : (
              'Book Now'
            )}
          </button>
        </div>
      ) : (
        <div className="text-center py-6">
          <div className="w-14 h-14 mx-auto mb-3 bg-red-900/30 rounded-full flex items-center justify-center">
            <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </div>
          <p className="text-white font-semibold">This property is currently booked</p>
          <p className="text-sm text-gray-400 mt-1">Check back later or browse other available properties.</p>
        </div>
      )}

      <p className="text-xs text-gray-500 text-center mt-4">
        You won't be charged yet
      </p>
    </div>
  );
}