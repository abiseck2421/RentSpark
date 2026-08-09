import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import StepIndicator from './StepIndicator';
import Step1Welcome from './Step1Welcome';
import Step2PropertyType from './Step2PropertyType';
import Step3PropertyTitle from './Step3PropertyTitle';
import Step4Location from './Step4Location';
import Step5PropertyDetails from './Step5PropertyDetails';
import Step6Amenities from './Step6Amenities';
import Step7Photos from './Step7Photos';
import Step8Description from './Step8Description';
import Step9Review from './Step9Review';

const TOTAL_STEPS = 9;

const EMPTY_FORM = {
  title: '',
  type: '',
  location: '',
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
        return Boolean(formData.title.trim());
      case 4:
        return Boolean(formData.location.trim());
      case 5:
        return formData.price !== '' && Boolean(formData.bedrooms) && Boolean(formData.bathrooms);
      case 7:
        return Boolean(imageFile);
      case 8:
        return Boolean(formData.description.trim());
      default:
        return true;
    }
  };

  const commonStepProps = { formData, handleChange, handleSelect };

  return (
    <div className="max-w-3xl mx-auto">
      {currentStep > 1 && (
        <div className="fixed bottom-20 left-0 right-0 z-30 bg-white/95 backdrop-blur">
          <StepIndicator currentStep={currentStep} />
        </div>
      )}

      <div key={currentStep} className="mt-4 animate-step-in">
        {currentStep === 1 && <Step1Welcome onStart={goNext} />}
        {currentStep === 2 && <Step2PropertyType formData={formData} handleSelect={handleSelect} />}
        {currentStep === 3 && <Step3PropertyTitle {...commonStepProps} />}
        {currentStep === 4 && <Step4Location {...commonStepProps} />}
        {currentStep === 5 && <Step5PropertyDetails {...commonStepProps} />}
        {currentStep === 6 && (
          <Step6Amenities amenities={formData.amenities} toggleAmenity={toggleAmenity} />
        )}
        {currentStep === 7 && <Step7Photos imagePreview={imagePreview} handleImageChange={handleImageChange} />}
        {currentStep === 8 && <Step8Description {...commonStepProps} />}
        {currentStep === 9 && <Step9Review formData={formData} imagePreview={imagePreview} />}
      </div>

      {currentStep > 1 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-gray-200 shadow-[0_-4px_20px_rgb(0,0,0,0.08)]">
          <div className="h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-700 border-2 border-gray-300 rounded-xl bg-white hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ArrowLeft size={18} />
              Previous
            </button>

            {currentStep === TOTAL_STEPS ? (
              <button className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors cursor-pointer">
                Publish Property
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