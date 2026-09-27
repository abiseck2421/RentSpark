import React, { useEffect, useRef, useState } from 'react';
import { Upload, ImagePlus, MoreVertical, Trash2, MoveUp, MoveDown, Star } from 'lucide-react';
import StepHeader from './StepHeader';
import { ALLOWED_FORMATS, MAX_PHOTOS, MIN_PHOTOS } from './photoState';

const ACCEPT = ALLOWED_FORMATS.map(format => `.${format}`).join(',');
const FORMAT_LABEL = ALLOWED_FORMATS.map(format => format.toUpperCase()).join(', ');

export default function Step7Photos({
  images = [],
  handleImageChange,
  onRemoveImage,
  onMoveImage,
  onMakeCover,
}) {
  const fileInputRef = useRef(null);
  const [targetIndex, setTargetIndex] = useState(0);
  const [targetMode, setTargetMode] = useState('append');
  const [openMenuIndex, setOpenMenuIndex] = useState(null);

  const imageAt = index => images[index];
  const photoCount = images.length;

  // `images` is dense, so the first free slot is simply the end of the list.
  const firstEmptyIndex = () => Math.min(images.length, MAX_PHOTOS);

  useEffect(() => {
    const closeMenu = () => setOpenMenuIndex(null);
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  const triggerUpload = () => {
    setTargetMode('append');
    setTargetIndex(firstEmptyIndex());
    fileInputRef.current?.click();
  };

  const triggerReplace = index => {
    setTargetMode('replace');
    setTargetIndex(index);
    fileInputRef.current?.click();
  };

  const handleFileChange = e => {
    if (e.target.files?.length) {
      handleImageChange(e.target.files, targetIndex, targetMode);
    }
    e.target.value = '';
  };

  const handleDelete = (e, index) => {
    e.stopPropagation();
    setOpenMenuIndex(null);
    onRemoveImage(index);
  };

  const closeMenu = () => {
    setOpenMenuIndex(null);
  };

  const canMoveBackward = index => index > 0;
  const canMoveForward = index => index >= 0 && index < images.length - 1;

  const cover = imageAt(0);

  if (!cover) {
    return (
      <div>
        <StepHeader
          title="Add some photos of your property"
          subtitle="You'll need 5 photos to create a complete listing. You change them later."
        />
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          onChange={handleFileChange}
        />
        <label
          className="mt-1 flex items-center justify-center px-6 aspect-[9/4] border-2 border-gray-300 border-dashed rounded-xl hover:bg-gray-50 hover:border-blue-400 transition-all group relative overflow-hidden bg-gray-50 cursor-pointer"
          onClick={() => triggerUpload()}
        >
          <div className="space-y-1 text-center relative z-10 w-full pointer-events-none">
            <Upload className="mx-auto h-12 w-12 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <div className="flex text-sm text-gray-500 justify-center">
              <span className="relative font-medium text-blue-600 group-hover:text-blue-500">
                Upload a file
              </span>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-400">{FORMAT_LABEL} up to 10 MB</p>
          </div>
          <div className="absolute inset-0 bg-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </label>
      </div>
    );
  }

  const renderSlot = (index, emptyLabel) => {
    const img = imageAt(index);
    if (!img) {
      return (
        <button
          key={index}
          onClick={() => triggerUpload()}
          className="aspect-[9/4] rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-gray-100 transition-all flex flex-col items-center justify-center gap-1 text-gray-500 cursor-pointer"
        >
          <ImagePlus size={20} />
          <span className="text-xs font-medium">{emptyLabel}</span>
        </button>
      );
    }
    return (
      <div
        key={index}
        className="relative aspect-[9/4] rounded-xl border border-gray-200 group"
      >
        <img
          src={img.preview}
          alt={`Photo ${index + 1}`}
          className="w-full h-full object-cover rounded-xl"
        />
        {renderPhotoMenu(index)}
      </div>
    );
  };

  const renderPhotoMenu = index => (
    <div className="absolute top-2 right-2">
      <button
        onMouseDown={e => {
          e.stopPropagation();
          setOpenMenuIndex(prev => (prev === index ? null : index));
        }}
        onClick={e => e.stopPropagation()}
        className="p-1.5 bg-black/60 hover:bg-gray-700 text-white rounded-full transition-colors cursor-pointer"
        aria-label="Photo options"
      >
        <MoreVertical size={14} />
      </button>
      {openMenuIndex === index && (
        <div className="absolute right-0 top-9 z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-1 w-44 whitespace-nowrap">
          {index !== 0 && (
            <button
              onMouseDown={e => {
                e.stopPropagation();
                closeMenu(index);
                onMakeCover(index);
              }}
              onClick={e => e.stopPropagation()}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <Star size={14} />
              Make cover
            </button>
          )}
          {canMoveBackward(index) && (
            <button
              onMouseDown={e => {
                e.stopPropagation();
                closeMenu(index);
                onMoveImage(index, -1);
              }}
              onClick={e => e.stopPropagation()}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <MoveUp size={14} />
              Move backward
            </button>
          )}
          {canMoveForward(index) && (
            <button
              onMouseDown={e => {
                e.stopPropagation();
                closeMenu(index);
                onMoveImage(index, 1);
              }}
              onClick={e => e.stopPropagation()}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <MoveDown size={14} />
              Move forward
            </button>
          )}
          <button
            onMouseDown={e => {
              e.stopPropagation();
              setOpenMenuIndex(null);
              triggerReplace(index);
            }}
            onClick={e => e.stopPropagation()}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <ImagePlus size={14} />
            Change image
          </button>
          <button
            onMouseDown={e => handleDelete(e, index)}
            onClick={e => e.stopPropagation()}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <StepHeader
        title="Add some photos of your property"
        subtitle="You'll need 5 photos to create a complete listing. You change them later."
      />
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="sr-only"
        onChange={handleFileChange}
      />

      <div className="relative rounded-xl group shadow-sm border border-gray-200">
        <img
          src={cover.preview}
          alt="Cover photo"
          className="w-full aspect-[9/4] object-cover rounded-xl"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 text-white text-xs font-semibold rounded-lg backdrop-blur-sm">
          Cover photo
        </span>
        {renderPhotoMenu(0)}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map(index =>
          renderSlot(index, index === 4 ? 'Add more' : 'Add Photo')
        )}
        {Array.from({ length: MAX_PHOTOS - 5 }, (_, i) => i + 5).map(index =>
          imageAt(index) ? renderSlot(index, 'Add more') : null
        )}
        {photoCount >= MIN_PHOTOS &&
          photoCount < MAX_PHOTOS &&
          renderSlot(firstEmptyIndex(), 'Add more')}
      </div>
      <p className="mt-3 text-xs text-gray-400">
        {photoCount} photos added
        {photoCount < MIN_PHOTOS && ' — add at least 5 photos to continue'}
      </p>
    </div>
  );
}
