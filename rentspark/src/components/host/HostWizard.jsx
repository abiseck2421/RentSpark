import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { cleanupUploadedImages, createProperty, getAmenities, uploadImageToCloudinary } from '../../api';
import StepIndicator from './StepIndicator';
import Step1Welcome from './Step1Welcome';
import Step2PropertyType from './Step2PropertyType';
import Step3Location from './Step3Location';
import Step4Map from './Step4Map';
import Step5PropertyDetails from './Step5PropertyDetails';
import Step6Amenities from './Step6Amenities';
import Step7Photos from './Step7Photos';
import Step8PropertyTitle from './Step8PropertyTitle';
import Step9Description from './Step9Description';
import Step10Price from './Step10Price';
import Step11Review from './Step11Review';
import {
  MAX_PHOTOS,
  MIN_PHOTOS,
  applyFileSelection,
  buildImageEntry,
  describeInvalidFile,
  makeCoverPhoto,
  movePhoto,
  partitionFiles,
  releasePreviews,
  removePhoto,
} from './photoState';

const TOTAL_STEPS = 11;

const EMPTY_FORM = {
  title: '',
  type: '',
  location: '',
  full_address: '',
  lat: '',
  lng: '',
  price: '',
  advance_amount: '',
  bedrooms: '',
  bathrooms: '',
  furnished: '',
  bathroom_type: '',
  amenities: [],
  description: '',
};

export default function HostWizard({ onStepChange }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const [amenityMap, setAmenityMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Mirrors `images` so unmount can revoke previews without depending on the
  // value at effect-creation time.
  const imagesRef = useRef(images);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(
    () => () => {
      releasePreviews(imagesRef.current);
      imagesRef.current = [];
    },
    []
  );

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

  /**
   * Single funnel for every file selection. `mode` is 'append' for the Add
   * Photo button and 'replace' for Change image on an existing slot.
   *
   * Unsupported formats and oversized files are reported and left out rather
   * than dropped silently. Object URLs are created here, outside the state
   * updater, and every preview that ends up unreferenced is revoked.
   */
  const handleImageChange = (files, startIndex = 0, mode = 'append') => {
    if (!files?.length) return;

    const { accepted, invalid } = partitionFiles(files);
    for (const file of invalid) {
      toast.error(describeInvalidFile(file));
    }
    if (!accepted.length) return;

    const entries = accepted.map(file => ({ file, preview: URL.createObjectURL(file) }));
    const result = applyFileSelection(images, entries, startIndex, mode);

    if (result.dropped > 0) {
      toast.error(`A listing can have at most ${MAX_PHOTOS} photos, so ${result.dropped} file(s) were not added.`);
    }

    releasePreviews(result.displaced);
    releasePreviews(entries.slice(result.used));
    setImages(result.images);
  };

  const handleRemoveImage = index => {
    releasePreviews(images[index] ? [images[index]] : []);
    setImages(prev => removePhoto(prev, index));
  };

  const moveImage = (index, direction) => {
    setImages(prev => movePhoto(prev, index, direction));
  };

  const makeCover = index => {
    setImages(prev => makeCoverPhoto(prev, index));
  };

  const isStepValid = step => {
    switch (step) {
      case 2:
        return Boolean(formData.type);
      case 3:
        return (
          Boolean(formData.location.trim()) &&
          Boolean(formData.full_address.trim())
        );
      case 4:
        return Boolean(formData.lat) && Boolean(formData.lng);
      case 5:
        return (
          Boolean(formData.bedrooms) &&
          Boolean(formData.bathrooms) &&
          Boolean(formData.furnished) &&
          Boolean(formData.bathroom_type)
        );
      case 7:
        return images.length >= MIN_PHOTOS;
      case 8:
        return Boolean(formData.title.trim());
      case 9:
        return Boolean(formData.description.trim());
      case 10: {
        if (!(Number(formData.price) > 0)) return false;

        // The advance amount is optional, but when provided it must be a
        // non-negative number so the published listing holds valid data.
        const advanceAmount = String(formData.advance_amount ?? '').trim();
        if (advanceAmount === '') return true;

        const parsedAdvanceAmount = Number(advanceAmount);
        return Number.isFinite(parsedAdvanceAmount) && parsedAdvanceAmount >= 0;
      }
      default:
        return true;
    }
  };

  const commonStepProps = { formData, handleChange, handleSelect };

  const handlePublish = async () => {
    setSubmitting(true);

    // Every asset this run uploads, so a later failure can hand them all back.
    const uploadedPublicIds = [];

    try {
      // Re-checked here, not just at selection time, so publishing can never
      // send a file the upload endpoint would reject.
      const invalid = images.map(photo => describeInvalidFile(photo.file)).filter(Boolean);
      if (invalid.length) {
        invalid.forEach(message => toast.error(message));
        return;
      }

      // Sequential, in list order, so index 0 stays the cover the user picked
      // and the server receives sort_order 1..n in the intended sequence.
      const uploaded = [];
      for (const [index, photo] of images.entries()) {
        const result = await uploadImageToCloudinary(photo.file);
        uploadedPublicIds.push(result.public_id);
        uploaded.push(buildImageEntry(result, formData.title, index));
      }

      const advanceAmountInput = String(formData.advance_amount ?? '').trim();

      const propertyData = {
        title: formData.title,
        location: formData.location,
        full_address: formData.full_address,
        lat: formData.lat ? Number(formData.lat) : null,
        lng: formData.lng ? Number(formData.lng) : null,
        type: formData.type,
        price: Number(formData.price),
        advance_amount: advanceAmountInput === '' ? 0 : Number(advanceAmountInput),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        bathroom_type: formData.bathroom_type,
        furnished: formData.furnished,
        amenities: formData.amenities
          .map(name => amenityMap[name.toLowerCase()])
          .filter(Boolean),
        description: formData.description,
        images: uploaded,
      };

      await createProperty(propertyData);
      toast.success('Property published successfully!');

      // Only the property row is persisted here, so release the previews.
      releasePreviews(images);
      imagesRef.current = [];
      setFormData(EMPTY_FORM);
      setImages([]);
      setCurrentStep(1);
      onStepChange?.(1);
    } catch (error) {
      console.error(error);

      // Nothing referenced these assets, so hand them back rather than
      // stranding them in the account. The server refuses any id that a
      // property already references, so a create that partly succeeded is
      // still safe.
      if (uploadedPublicIds.length) {
        try {
          await cleanupUploadedImages(uploadedPublicIds);
        } catch (cleanupError) {
          console.error('Failed to clean up uploaded images:', cleanupError);
        }
      }

      toast.error(error.message || 'Failed to publish property');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${currentStep === TOTAL_STEPS ? 'max-w-full' : 'max-w-3xl'} mx-auto`}>
      {currentStep > 1 && (
        <div className="fixed bottom-20 left-0 right-0 z-30 bg-white">
          <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
        </div>
      )}

      <div key={currentStep} className={`mt-4 animate-step-in ${currentStep > 1 ? 'min-h-[calc(100svh-9rem)]' : ''}`} style={{ overflowAnchor: 'none' }}>
        {currentStep === 1 && <Step1Welcome onStart={goNext} />}
        {currentStep === 2 && <Step2PropertyType formData={formData} handleSelect={handleSelect} />}
        {currentStep === 3 && <Step3Location {...commonStepProps} />}
        {currentStep === 4 && <Step4Map formData={formData} handleSelect={handleSelect} />}
        {currentStep === 5 && <Step5PropertyDetails {...commonStepProps} />}
        {currentStep === 6 && (
          <Step6Amenities amenities={formData.amenities} toggleAmenity={toggleAmenity} />
        )}
        {currentStep === 7 && (
          <Step7Photos
            images={images}
            handleImageChange={handleImageChange}
            onRemoveImage={handleRemoveImage}
            onMoveImage={moveImage}
            onMakeCover={makeCover}
          />
        )}
        {currentStep === 8 && <Step8PropertyTitle {...commonStepProps} />}
        {currentStep === 9 && <Step9Description {...commonStepProps} />}
        {currentStep === 10 && <Step10Price {...commonStepProps} />}
        {currentStep === 11 && <Step11Review formData={formData} images={images} />}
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