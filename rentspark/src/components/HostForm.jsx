import React, { useState, useRef, useEffect } from 'react';
import { Home, MapPin, DollarSign, Bed, Bath, Image as ImageIcon, Upload, Loader2, ChevronDown, Ruler } from 'lucide-react';
import toast from 'react-hot-toast';

const AMENITIES_LIST = [
  'WiFi', 'Parking', 'Air Conditioning', 'Kitchen', 'TV',
  'Washing Machine', 'Security', 'Power Backup', 'Gym', 'Pool', 'Elevator'
];

export default function HostForm() {
  const [loading, setLoading] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isBathroomTypeOpen, setIsBathroomTypeOpen] = useState(false);
  const [isFurnishedOpen, setIsFurnishedOpen] = useState(false);
  const typeRef = useRef(null);
  const bathroomTypeRef = useRef(null);
  const furnishedRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    type: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    bathroom_type: '',
    area: '',
    furnished: '',
    amenities: [],
    description: ''
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (typeRef.current && !typeRef.current.contains(event.target)) {
        setIsTypeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (bathroomTypeRef.current && !bathroomTypeRef.current.contains(event.target)) {
        setIsBathroomTypeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (furnishedRef.current && !furnishedRef.current.contains(event.target)) {
        setIsFurnishedOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error('Please upload a cover image');
      return;
    }
    setLoading(true);

    try {
      // In a real app, you would use FormData to upload the file
      // const submitData = new FormData();
      // Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
      // submitData.append('image', imageFile);

      // Example POST to a potential backend
      // const response = await fetch('http://localhost:5000/api/properties', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify(formData)
      // });
      // if (!response.ok) throw new Error('Failed to create listing');
      
      // Simulating network request for structural completeness
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast.success('Property published successfully!');
      
      // Reset form
      setFormData({
        title: '',
        location: '',
        type: '',
        price: '',
        bedrooms: '',
        bathrooms: '',
        bathroom_type: '',
        area: '',
        furnished: '',
        amenities: [],
        description: ''
      });
      setImageFile(null);
      setImagePreview('');
    } catch (error) {
      console.error(error);
      toast.error('Failed to publish property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-gray-300 p-6 sm:p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(59,130,246,0.1)] transition-all duration-500">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Property Title</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Home size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            </div>
            <input 
              type="text" 
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g. Modern Glass Villa" 
              className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white" 
            />
          </div>
        </div>

        {/* Location & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Location</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <MapPin size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="text" 
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="City, Area" 
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white" 
              />
            </div>
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Property Type</label>
            <div className="relative group" ref={typeRef}>
              <div 
                onClick={() => setIsTypeOpen(!isTypeOpen)}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all cursor-pointer hover:bg-white flex justify-between items-center"
              >
                <span className={formData.type ? "text-gray-900" : "text-gray-500"}>
                  {formData.type || "Select Type"}
                </span>
                <ChevronDown size={18} className={`text-gray-400 transition-transform ${isTypeOpen ? 'rotate-180' : ''}`} />
              </div>
              
              {isTypeOpen && (
                <div className="absolute left-0 top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50">
                  {["Apartment", "House", "Room", "PG / Co-living"].map((type) => (
                    <div 
                      key={type}
                      className="px-4 py-3 hover:bg-blue-50 hover:text-blue-600 cursor-pointer text-gray-600 font-medium transition-colors"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, type }));
                        setIsTypeOpen(false);
                      }}
                    >
                      {type}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Price, Beds, Baths */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Price / month</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <DollarSign size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="number" 
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="100"
                placeholder="2000" 
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white" 
              />
            </div>
          </div>
          <div>
            <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Bedrooms</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Bed size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="number"
                id="bedrooms"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                required
                min="0" 
                placeholder="2" 
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white" 
              />
            </div>
          </div>
          <div>
            <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Bathrooms</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Bath size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="number" 
                id="bathrooms"
                name="bathrooms"
                value={formData.bathrooms}
                onChange={handleChange}
                required
                min="0"
                placeholder="1" 
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white" 
              />
            </div>
          </div>
        </div>

        {/* Area & Furnished */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="area" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Area (sq.ft)</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Ruler size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="number" 
                id="area"
                name="area"
                value={formData.area}
                onChange={handleChange}
                min="0"
                placeholder="1200" 
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all hover:bg-white focus:bg-white" 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Furnished</label>
            <div className="relative group" ref={furnishedRef}>
              <div 
                onClick={() => setIsFurnishedOpen(!isFurnishedOpen)}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all cursor-pointer hover:bg-white flex justify-between items-center"
              >
                <span className={formData.furnished ? "text-gray-900" : "text-gray-500"}>
                  {formData.furnished || "Select"}
                </span>
                <ChevronDown size={18} className={`text-gray-400 transition-transform ${isFurnishedOpen ? 'rotate-180' : ''}`} />
              </div>
              
              {isFurnishedOpen && (
                <div className="absolute left-0 top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50">
                  {["Fully Furnished", "Semi Furnished", "Unfurnished"].map((option) => (
                    <div 
                      key={option}
                      className="px-4 py-3 hover:bg-blue-50 hover:text-blue-600 cursor-pointer text-gray-600 font-medium transition-colors"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, furnished: option }));
                        setIsFurnishedOpen(false);
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bathroom Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Bathroom Type</label>
          <div className="relative group" ref={bathroomTypeRef}>
            <div 
              onClick={() => setIsBathroomTypeOpen(!isBathroomTypeOpen)}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all cursor-pointer hover:bg-white flex justify-between items-center"
            >
              <span className={formData.bathroom_type ? "text-gray-900" : "text-gray-500"}>
                {formData.bathroom_type || "Select Type"}
              </span>
              <ChevronDown size={18} className={`text-gray-400 transition-transform ${isBathroomTypeOpen ? 'rotate-180' : ''}`} />
            </div>
            
            {isBathroomTypeOpen && (
              <div className="absolute left-0 top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50">
                {["Private", "Shared"].map((type) => (
                  <div 
                    key={type}
                    className="px-4 py-3 hover:bg-blue-50 hover:text-blue-600 cursor-pointer text-gray-600 font-medium transition-colors"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, bathroom_type: type }));
                      setIsBathroomTypeOpen(false);
                    }}
                  >
                    {type}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 transition-colors">Amenities</label>
          <div className="grid grid-cols-3 gap-3">
            {AMENITIES_LIST.map((amenity) => {
              const amenityKey = amenity.toLowerCase().replace(/\s+/g, ' ');
              const isSelected = formData.amenities.includes(amenityKey);
              return (
                <label
                  key={amenity}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-gray-200 bg-gray-50 hover:bg-white hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleAmenity(amenityKey)}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 ${
                    isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-400 bg-white'
                  }`}>
                    {isSelected && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm font-medium transition-colors ${
                    isSelected ? 'text-blue-700' : 'text-gray-600'
                  }`}>
                    {amenity}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Cover Image</label>
          <label htmlFor="file-upload" className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:bg-gray-50 hover:border-blue-400 transition-all group relative overflow-hidden bg-gray-50 cursor-pointer">
            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
            <div className="space-y-1 text-center relative z-10 w-full pointer-events-none">
              {!imagePreview ? (
                <>
                  <Upload className="mx-auto h-12 w-12 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  <div className="flex text-sm text-gray-500 justify-center">
                    <span className="relative font-medium text-blue-600 group-hover:text-blue-500">Upload a file</span>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
                </>
              ) : (
                <div className="relative rounded-lg overflow-hidden animate-in fade-in duration-300 inline-block w-full max-w-xs">
                  <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded-lg shadow-md" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                    <span className="px-4 py-2 bg-blue-600/90 text-white rounded-lg backdrop-blur-sm transition-colors text-sm font-medium">Change Image</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Ambient Background Glow on Hover */}
            <div className="absolute inset-0 bg-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          </label>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">Description</label>
          <div className="relative group">
            <textarea 
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="3" 
              placeholder="Tell us about the property..." 
              className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none hover:bg-white focus:bg-white"
            ></textarea>
          </div>
        </div>

        {/* Publish Button */}
        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors duration-300 flex justify-center items-center gap-2 mt-6 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          aria-label="Publish Property"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Publishing...
            </>
          ) : (
            <span>Publish Property</span>
          )}
        </button>
      </form>
    </div>
  );
}