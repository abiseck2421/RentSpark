import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPropertyById } from '../api';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import PropertyGallery, { PLACEHOLDER_IMAGES } from '../components/property/PropertyGallery';
import PropertyInfo from '../components/property/PropertyInfo';
import PropertyMap from '../components/property/PropertyMap';
import HostProfileCard from '../components/property/HostProfileCard';
import PropertyReviews from '../components/property/PropertyReviews';
import BookingSidebar from '../components/property/BookingSidebar';
import PropertyCalendar from '../components/property/PropertyCalendar';
import ThumbnailRail from '../components/property/ThumbnailRail';

export default function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [moveInDate, setMoveInDate] = useState('');
  const [moveOutDate, setMoveOutDate] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getPropertyById(id)
      .then((data) => {
        if (!cancelled) {
          setProperty(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    setSelectedImageIndex(0);
    setLightboxOpen(false);
    setMoveInDate('');
    setMoveOutDate('');
  }, [id]);

  const handleBookingComplete = () => {
    getPropertyById(id).then((data) => setProperty(data));
  };

  const handleDatesChange = (nextMoveIn, nextMoveOut) => {
    setMoveInDate(nextMoveIn);
    setMoveOutDate(nextMoveOut);
  };

  const handleClearDates = () => {
    setMoveInDate('');
    setMoveOutDate('');
  };

  const allPropertyImages = property?.images?.length > 0
    ? property.images
    : PLACEHOLDER_IMAGES;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto" />
          <p className="text-gray-400 mt-4 font-medium">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-900/30 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Property not found</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link
            to="/rentals"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Browse Rentals
          </Link>
        </div>
      </div>
    );
  }

  if (!property) return null;

  const rawAdvanceAmount = property.advance_amount;
  const parsedAdvanceAmount = Number(rawAdvanceAmount);
  const hasAdvanceAmount =
    rawAdvanceAmount !== null &&
    rawAdvanceAmount !== undefined &&
    rawAdvanceAmount !== '' &&
    Number.isFinite(parsedAdvanceAmount) &&
    parsedAdvanceAmount >= 0;
  const advanceAmountText = !hasAdvanceAmount
    ? 'Not specified'
    : parsedAdvanceAmount === 0
      ? 'No advance deposit'
      : `₹${parsedAdvanceAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  // The calendar lives in the left column, directly under the images, so it
  // slides into the space the image row leaves behind as the page scrolls.
  const calendarSection = (
    <div className="mb-4 p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">Choose your dates</h2>
          <p className="text-sm text-gray-400 mt-1">
            {property.available
              ? 'Select a move-in date, then an optional move-out date.'
              : 'This property is currently booked, so dates cannot be selected.'}
          </p>
        </div>
        <div className="flex items-end gap-5">
          <div className="min-w-[5.5rem]">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">Move-in</p>
            <p className="text-sm font-semibold text-white tabular-nums">{moveInDate || '—'}</p>
          </div>
          <div className="min-w-[5.5rem]">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">Move-out</p>
            <p className="text-sm font-semibold text-white tabular-nums">{moveOutDate || '—'}</p>
          </div>
          <button
            type="button"
            onClick={handleClearDates}
            className={`text-xs font-semibold text-blue-400 hover:text-blue-300 underline ${
              moveInDate || moveOutDate ? 'visible' : 'invisible'
            }`}
            aria-hidden={!(moveInDate || moveOutDate)}
            tabIndex={moveInDate || moveOutDate ? 0 : -1}
          >
            Clear
          </button>
        </div>
      </div>
      <PropertyCalendar
        moveInDate={moveInDate}
        moveOutDate={moveOutDate}
        onDatesChange={handleDatesChange}
        disabled={!property.available}
        bookedRanges={property.booked_ranges}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      <div className="max-w-[90rem] mx-auto px-4 md:px-10 pt-24 pb-24 md:pb-10">
        <nav className="flex items-center gap-2 text-sm text-gray-300 mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-blue-400 transition-colors">Home</Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          <Link to="/rentals" className="hover:text-blue-400 transition-colors">Rentals</Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          <span className="text-gray-100 font-medium truncate max-w-[200px]">{property.title}</span>
        </nav>

        <div className="mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-blue-900/40 text-blue-300 text-xs font-semibold rounded-full border border-blue-700 capitalize">
                  {property.type}
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  property.available
                    ? 'bg-green-900/40 text-green-300 border border-green-700'
                    : 'bg-red-900/40 text-red-300 border border-red-700'
                }`}>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${property.available ? 'bg-green-400' : 'bg-red-400'}`} />
                  {property.available ? 'Available' : 'Booked'}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-white leading-tight">
                {property.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-gray-300">
                <span className="flex items-center gap-1.5 text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  {property.location}
                </span>
                {property.rating && (
                  <span className="flex items-center gap-1 text-sm">
                    <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    <span className="font-semibold text-white">{property.rating}</span>
                    <span className="text-gray-400">({property.reviewCount || 0} {property.reviewCount === 1 ? 'review' : 'reviews'})</span>
                  </span>
                )}
              </div>
              {property.full_address && (
                <div className="mt-2 text-base text-gray-400">
                  <span className="break-words">{property.full_address}</span>
                </div>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-sm text-gray-300 font-medium">Monthly Rent</p>
              <p className="text-3xl md:text-4xl font-black text-white tracking-tight">
                ₹{Number(property.price).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
              <div className="mt-3 pt-3 border-t border-gray-700">
                <p className="text-sm text-gray-300 font-medium">Advance Amount</p>
                <p className="text-xl md:text-2xl font-bold text-white tracking-tight">
                  {advanceAmountText}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/*
            Desktop: the image row and the calendar form the left column; the
            booking rail starts at the top of that column like before, scrolls
            with the page until it reaches the vertical centre of the screen,
            then pins there. Once the calendar has scrolled past, the row ends
            and both columns scroll together again.
          */}
          <div
            className="hidden xl:grid gap-8 items-start"
            style={{ gridTemplateColumns: 'minmax(0, 1fr) 380px' }}
          >
            <div className="min-w-0 space-y-8">
              <div className="grid gap-8" style={{ gridTemplateColumns: '3fr 1fr' }}>
                <div className="min-w-0">
                  <PropertyGallery
                    images={property.images}
                    title={property.title}
                    hideDesktopThumbnails
                    selectedIndex={selectedImageIndex}
                    onSelectIndex={setSelectedImageIndex}
                    lightboxOpen={lightboxOpen}
                    onLightboxChange={setLightboxOpen}
                  />
                </div>
                <ThumbnailRail
                  images={allPropertyImages}
                  title={property.title}
                  selectedIndex={selectedImageIndex}
                  onSelectIndex={setSelectedImageIndex}
                  onShowAll={() => setLightboxOpen(true)}
                  className="flex flex-col justify-between h-[450px]"
                />
              </div>
              {calendarSection}
            </div>
            <div
              className="sticky self-start h-[450px]"
              style={{ top: 'max(6rem, calc(50vh - 185px))' }}
            >
              <div className="flex h-full flex-col gap-4">
                <div className="flex-[3] min-h-0">
                  <BookingSidebar
                    property={property}
                    onBookingComplete={handleBookingComplete}
                    moveInDate={moveInDate}
                    moveOutDate={moveOutDate}
                    onDatesChange={handleDatesChange}
                  />
                </div>
                <div className="flex-[2] min-h-0">
                  <HostProfileCard property={property} />
                </div>
              </div>
            </div>
          </div>
          <div className="hidden md:block xl:hidden space-y-8">
            <div className="grid grid-cols-4 gap-6">
              <div className="col-span-3 min-w-0">
                <PropertyGallery
                  images={property.images}
                  title={property.title}
                  hideDesktopThumbnails
                  selectedIndex={selectedImageIndex}
                  onSelectIndex={setSelectedImageIndex}
                  lightboxOpen={lightboxOpen}
                  onLightboxChange={setLightboxOpen}
                />
              </div>
              <div className="col-span-1">
                <ThumbnailRail
                  images={allPropertyImages}
                  title={property.title}
                  selectedIndex={selectedImageIndex}
                  onSelectIndex={setSelectedImageIndex}
                  onShowAll={() => setLightboxOpen(true)}
                  className="flex flex-col justify-between h-[450px]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <BookingSidebar
                  property={property}
                  onBookingComplete={handleBookingComplete}
                  moveInDate={moveInDate}
                  moveOutDate={moveOutDate}
                  onDatesChange={handleDatesChange}
                />
              </div>
              <div>
                <HostProfileCard property={property} />
              </div>
            </div>
          </div>
          <div className="md:hidden">
            <PropertyGallery
              images={property.images}
              title={property.title}
              selectedIndex={selectedImageIndex}
              onSelectIndex={setSelectedImageIndex}
              lightboxOpen={lightboxOpen}
              onLightboxChange={setLightboxOpen}
            />
          </div>
          <div className="md:hidden flex flex-col gap-6">
            <div>
              <BookingSidebar
                property={property}
                onBookingComplete={handleBookingComplete}
                moveInDate={moveInDate}
                moveOutDate={moveOutDate}
                onDatesChange={handleDatesChange}
              />
            </div>
            <HostProfileCard property={property} />
          </div>

          {/* Below xl the rail is not pinned, so the calendar is a normal
              full-width section under the images. */}
          <div className="xl:hidden">
            {calendarSection}
          </div>

          <PropertyInfo property={property} />
          <PropertyMap property={property} />
          <PropertyReviews property={property} />
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
