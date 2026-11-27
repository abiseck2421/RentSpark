import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays } from 'lucide-react';
import { bookProperty } from '../../api';
import { useAuth } from '../../auth';
import AuthModal from '../auth/AuthModal';

export default function BookingSidebar({
  property,
  onBookingComplete,
  moveInDate = '',
  moveOutDate = '',
  onDatesChange,
}) {
  const { user, login } = useAuth();
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const price = Number(property.price) || 0;
  const moveInPickerRef = useRef(null);
  const moveOutPickerRef = useRef(null);

  const formatDisplayDate = (isoDate) => {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    if (!year || !month || !day) return '';
    return `${day}/${month}/${year}`;
  };

  const parseManualDate = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return '';
    const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return null;
    const [, day, month, year] = match;
    const isoDate = `${year}-${month}-${day}`;
    const date = new Date(`${isoDate}T00:00:00`);
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== Number(year) ||
      date.getMonth() + 1 !== Number(month) ||
      date.getDate() !== Number(day)
    ) {
      return null;
    }
    return isoDate;
  };

  const [moveInText, setMoveInText] = useState(formatDisplayDate(moveInDate));
  const [moveOutText, setMoveOutText] = useState(formatDisplayDate(moveOutDate));

  useEffect(() => {
    setMoveInText(formatDisplayDate(moveInDate));
  }, [moveInDate]);

  useEffect(() => {
    setMoveOutText(formatDisplayDate(moveOutDate));
  }, [moveOutDate]);

  const handleMoveInChange = (value) => {
    // A move-out date that no longer follows the new move-in is cleared.
    const nextMoveOut = moveOutDate && moveOutDate <= value ? '' : moveOutDate;
    onDatesChange?.(value, nextMoveOut);
  };

  const handleMoveOutChange = (value) => {
    onDatesChange?.(moveInDate, value);
  };

  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const submitBooking = async () => {
    try {
      setBooking(true);
      const bookingData = {
        move_in_date: moveInDate,
        move_out_date: moveOutDate || null,
      };
      await bookProperty(property.id, bookingData);

      toast.success('Booking request submitted with Pending status.');
      setBooking(false);
      setTimeout(() => {
        if (onBookingComplete) onBookingComplete();
      }, 1200);
    } catch (error) {
      const message = error?.message || 'Something went wrong.';
      setBookingError(message);
      setBooking(false);
      toast.error(message);
    }
  };

  const handleBook = async () => {
    if (booking) return;

    setBookingError('');

    if (!moveInDate) {
      const message = 'Please select move-in date';
      setBookingError(message);
      toast.error(message);
      return;
    }

    const todayStr = getTodayDateString();
    if (moveInDate < todayStr) {
      const message = 'Move-in date cannot be in the past';
      setBookingError(message);
      toast.error(message);
      return;
    }

    if (moveOutDate && moveInDate && moveOutDate <= moveInDate) {
      const message = 'Move-out date must be after move-in date';
      setBookingError(message);
      toast.error(message);
      return;
    }

    // Booking requires an account. The date validation above still runs first
    // so the user is not asked to log in only to hit a validation error.
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    await submitBooking();
  };

  const handleLoginSuccess = async (profile) => {
    login(profile);
    setIsAuthModalOpen(false);
    // Continue the booking the user already requested by clicking Book Now.
    await submitBooking();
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
    <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-lg p-5 h-full min-h-[260px] xl:min-h-0 flex flex-col -translate-y-[1px]">
      <div className="grid flex-1 min-h-0 grid-rows-1">
        <div className={`col-start-1 row-start-1 transition-all duration-700 ease-in-out ${property.available ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
          <div className="flex flex-col h-full">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <span className="text-2xl font-black text-white">₹{price.toLocaleString('en-IN')}</span>
                <span className="text-gray-300 text-sm font-medium"> /month</span>
              </div>
              <StatusBadge available />
            </div>
            <div className="flex flex-col gap-2 mb-3">
              <div className="grid grid-cols-2 rounded-lg border border-gray-700 overflow-hidden bg-gray-900">
                <div className="p-2 relative">
                  <label className="text-[10px] text-gray-400 font-semibold tracking-wide block mb-0.5">MOVE-IN *</label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="dd/mm/yyyy"
                      value={moveInText}
                      onChange={(e) => {
                        const nextText = e.target.value;
                        setMoveInText(nextText);
                        if (!nextText.trim()) {
                          handleMoveInChange('');
                          return;
                        }
                        const parsed = parseManualDate(nextText);
                        if (parsed) handleMoveInChange(parsed);
                      }}
                      onBlur={() => {
                        if (!moveInText.trim()) {
                          handleMoveInChange('');
                          return;
                        }
                        const parsed = parseManualDate(moveInText);
                        if (parsed) {
                          handleMoveInChange(parsed);
                        } else {
                          setMoveInText(formatDisplayDate(moveInDate));
                        }
                      }}
                      className="w-full bg-transparent pr-7 text-sm text-white placeholder:text-gray-500 focus:outline-none"
                    />
                    <input
                      ref={moveInPickerRef}
                      type="date"
                      min={getTodayDateString()}
                      value={moveInDate}
                      onChange={(e) => handleMoveInChange(e.target.value)}
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      onClick={() => moveInPickerRef.current?.showPicker?.() || moveInPickerRef.current?.click()}
                      className="absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer text-blue-600 hover:text-blue-500"
                      aria-label="Open move-in calendar"
                    >
                      <CalendarDays size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="p-2 border-l border-gray-700 relative">
                  <label className="text-[10px] text-gray-400 font-semibold tracking-wide block mb-0.5">
                    MOVE-OUT (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="dd/mm/yyyy"
                      value={moveOutText}
                      onChange={(e) => {
                        const nextText = e.target.value;
                        setMoveOutText(nextText);
                        if (!nextText.trim()) {
                          handleMoveOutChange('');
                          return;
                        }
                        const parsed = parseManualDate(nextText);
                        if (parsed) handleMoveOutChange(parsed);
                      }}
                      onBlur={() => {
                        if (!moveOutText.trim()) {
                          handleMoveOutChange('');
                          return;
                        }
                        const parsed = parseManualDate(moveOutText);
                        if (parsed) {
                          handleMoveOutChange(parsed);
                        } else {
                          setMoveOutText(formatDisplayDate(moveOutDate));
                        }
                      }}
                      className="w-full bg-transparent pr-7 text-sm text-white placeholder:text-gray-500 focus:outline-none"
                    />
                    <input
                      ref={moveOutPickerRef}
                      type="date"
                      min={moveInDate || getTodayDateString()}
                      value={moveOutDate}
                      onChange={(e) => handleMoveOutChange(e.target.value)}
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      onClick={() => moveOutPickerRef.current?.showPicker?.() || moveOutPickerRef.current?.click()}
                      className="absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer text-blue-600 hover:text-blue-500"
                      aria-label="Open move-out calendar"
                    >
                      <CalendarDays size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500">Leave blank if you don't know when you'll move out.</p>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              {bookingError && (
                <p
                  role="alert"
                  className="mb-2 rounded-lg border border-red-700 bg-red-900/30 px-3 py-2 text-xs font-medium text-red-200"
                >
                  {bookingError}
                </p>
              )}
              <button
                onClick={handleBook}
                disabled={booking}
                className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                  booking
                    ? 'bg-blue-400 text-white cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 cursor-pointer shadow-md hover:shadow-lg'
                }`}
              >
                {booking ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                    Booking...
                  </>
                ) : (
                  'Book Now'
                )}
              </button>
            </div>
            <p className="shrink-0 text-xs text-gray-500 text-center">
              You won't be charged yet
            </p>
          </div>
        </div>
        <div className={`col-start-1 row-start-1 transition-all duration-700 ease-in-out ${!property.available ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
          <div className="flex flex-col h-full">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-black text-white">₹{price.toLocaleString('en-IN')}</span>
                <span className="text-gray-300 text-sm font-medium"> /month</span>
              </div>
              <StatusBadge available={false} />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 mb-3 bg-red-900/30 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" /></svg>
              </div>
              <p className="text-white font-semibold">This property is currently booked</p>
              <p className="text-sm text-gray-400 mt-1">Check back later or browse other available properties.</p>
            </div>
          </div>
        </div>
      </div>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
