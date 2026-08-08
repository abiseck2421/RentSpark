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
    <div className="max-w-3xl mx-auto">
      <div className="sticky top-16 lg:top-20 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
        <StepIndicator currentStep={currentStep} />
      </div>

      <div key={currentStep} className="mt-8 animate-step-in">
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
        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            onClick={goBack}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-700 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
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
      )}
    </div>
  );
}