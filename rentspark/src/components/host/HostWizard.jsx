import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { createProperty, getAmenities } from '../../api';
import StepIndicator from './StepIndicator';
import Step1Welcome from './Step1Welcome';
import Step2PropertyType from './Step2PropertyType';
import Step3Location from './Step3Location';
import Step3PropertyTitle from './Step3PropertyTitle';
import Step4PropertyDetails from './Step4PropertyDetails';
import Step5Amenities from './Step5Amenities';
import Step6Photos from './Step6Photos';
import Step8Description from './Step8Description';
import Step9Review from './Step9Review';

const TOTAL_STEPS = 9;

const EMPTY_FORM = {
  title: '',
  type: '',
  location: '',
  lat: '',
  lng: '',
  price: '',
  bedrooms: '',
  bathrooms: '',
  area: '',
  furnished: '',
  bathroom_type: '',
  amenities: [],
  description: '',
};

export default function HostWizard({ onStepChange }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [amenityMap, setAmenityMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getAmenities()
      .then(list => {
        const map = {};
        list.forEach(a => {
          map[a.name.toLowerCase()] = a.id;
        });
        setAmenityMap(map);
      })
      .catch(() => {});
  }, []);

  const goNext = () =>
    setCurrentStep(prev => {
      const next = Math.min(prev + 1, TOTAL_STEPS);
      onStepChange?.(next);
      return next;
    });
  const goBack = () =>
    setCurrentStep(prev => {
      const next = Math.max(prev - 1, 1);
      onStepChange?.(next);
      return next;
    });

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelect = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleAmenity = amenity => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(item => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleImageChange = e => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const isStepValid = step => {
    switch (step) {
      case 2:
        return Boolean(formData.type);
      case 3:
        return Boolean(formData.location.trim());
      case 4:
        return (
          Boolean(formData.bedrooms) &&
          Boolean(formData.bathrooms) &&
          Boolean(formData.area) &&
          Boolean(formData.furnished) &&
          Boolean(formData.bathroom_type)
        );
      case 6:
        return Boolean(imageFile);
      case 7:
        return Boolean(formData.title.trim());
      case 8:
        return Boolean(formData.description.trim());
      default:
        return true;
    }
  };

  const commonStepProps = { formData, handleChange, handleSelect };

  const handlePublish = async () => {
    setSubmitting(true);
    try {
      const propertyData = {
        title: formData.title,
        location: formData.location,
        lat: formData.lat ? Number(formData.lat) : null,
        lng: formData.lng ? Number(formData.lng) : null,
        type: formData.type,
        price: Number(formData.price),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        bathroom_type: formData.bathroom_type,
        area: formData.area ? Number(formData.area) : null,
        furnished: formData.furnished,
        amenities: formData.amenities
          .map(name => amenityMap[name.toLowerCase()])
          .filter(Boolean),
        description: formData.description,
      };

      await createProperty(propertyData);
      toast.success('Property published successfully!');

      setFormData(EMPTY_FORM);
      setImageFile(null);
      setImagePreview('');
      setCurrentStep(1);
      onStepChange?.(1);
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to publish property');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {currentStep > 1 && (
        <div className="fixed bottom-20 left-0 right-0 z-30 bg-white">
          <StepIndicator currentStep={currentStep} />
        </div>
      )}

      <div key={currentStep} className={`mt-4 animate-step-in ${currentStep > 1 ? 'min-h-[calc(100svh-9rem)]' : ''}`} style={{ overflowAnchor: 'none' }}>
        {currentStep === 1 && <Step1Welcome onStart={goNext} />}
        {currentStep === 2 && <Step2PropertyType formData={formData} handleSelect={handleSelect} />}
        {currentStep === 3 && <Step3Location {...commonStepProps} />}
        {currentStep === 4 && <Step4PropertyDetails {...commonStepProps} />}
        {currentStep === 5 && (
          <Step5Amenities amenities={formData.amenities} toggleAmenity={toggleAmenity} />
        )}
        {currentStep === 6 && <Step6Photos imagePreview={imagePreview} handleImageChange={handleImageChange} />}
        {currentStep === 7 && <Step3PropertyTitle {...commonStepProps} />}
        {currentStep === 8 && <Step8Description {...commonStepProps} />}
        {currentStep === 9 && <Step9Review formData={formData} imagePreview={imagePreview} />}
      </div>

      {currentStep > 1 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgb(0,0,0,0.08)]">
          <div className="h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-700 border-2 border-gray-300 rounded-xl bg-white hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ArrowLeft size={18} />
              Previous
            </button>

            {currentStep === TOTAL_STEPS ? (
              <button
                onClick={handlePublish}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting && <Loader2 size={18} className="animate-spin" />}
                {submitting ? 'Publishing...' : 'Publish Property'}
              </button>
            ) : (
              <button
                onClick={goNext}
                disabled={!isStepValid(currentStep)}
                className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Next
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}