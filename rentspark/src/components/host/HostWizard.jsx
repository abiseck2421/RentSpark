import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import StepIndicator from './StepIndicator';
import Step1Welcome from './Step1Welcome';
import Step2PropertyBasics from './Step2PropertyBasics';
import Step3Location from './Step3Location';
import Step4PropertyDetails from './Step4PropertyDetails';
import Step5Amenities from './Step5Amenities';
import Step6Photos from './Step6Photos';
import Step7Description from './Step7Description';
import Step8Review from './Step8Review';

const TOTAL_STEPS = 8;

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

export default function HostWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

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
        return Boolean(formData.title.trim()) && Boolean(formData.type);
      case 3:
        return Boolean(formData.location.trim());
      case 4:
        return formData.price !== '' && Boolean(formData.bedrooms) && Boolean(formData.bathrooms);
      case 6:
        return Boolean(imageFile);
      case 7:
        return Boolean(formData.description.trim());
      default:
        return true;
    }
  };

  const goNext = () => setCurrentStep(prev => Math.min(prev + 1, TOTAL_STEPS));
  const goBack = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const commonStepProps = { formData, handleChange, handleSelect };

  return (
    <div className="bg-white border-2 border-gray-300 p-6 sm:p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(59,130,246,0.1)] transition-all duration-500">
      <StepIndicator currentStep={currentStep} />

      <div key={currentStep} className="mt-6 animate-step-in">
        {currentStep === 1 && <Step1Welcome onStart={goNext} />}
        {currentStep === 2 && <Step2PropertyBasics {...commonStepProps} />}
        {currentStep === 3 && <Step3Location {...commonStepProps} />}
        {currentStep === 4 && <Step4PropertyDetails {...commonStepProps} />}
        {currentStep === 5 && (
          <Step5Amenities amenities={formData.amenities} toggleAmenity={toggleAmenity} />
        )}
        {currentStep === 6 && <Step6Photos imagePreview={imagePreview} handleImageChange={handleImageChange} />}
        {currentStep === 7 && <Step7Description {...commonStepProps} />}
        {currentStep === 8 && <Step8Review formData={formData} imagePreview={imagePreview} />}
      </div>

      {currentStep > 1 && (
        <div className="sticky bottom-0 mt-8 pt-4 pb-1 bg-white z-20 flex items-center justify-between gap-3">
          <button
            onClick={goBack}
            className="shrink-0 w-12 h-12 md:w-auto md:h-auto md:px-5 md:py-3 flex items-center justify-center gap-2 border-2 border-gray-300 rounded-xl hover:bg-gray-50 text-gray-700 font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft size={18} />
            <span className="hidden md:inline">Previous</span>
          </button>

          {currentStep === TOTAL_STEPS ? (
            <button className="flex-1 md:flex-none md:px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors cursor-pointer">
              Publish Property
            </button>
          ) : (
            <button
              onClick={goNext}
              disabled={!isStepValid(currentStep)}
              className="flex-1 md:flex-none md:px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}