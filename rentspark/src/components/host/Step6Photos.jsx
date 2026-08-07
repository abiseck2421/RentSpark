import React from 'react';
import { Upload } from 'lucide-react';
import StepHeader from './StepHeader';

export default function Step6Photos({ imagePreview, handleImageChange }) {
  return (
    <div>
      <StepHeader
        eyebrow="Step 6 of 8"
        title="Add a cover photo"
        subtitle="A great photo helps your listing stand out to renters."
      />
      <label
        htmlFor="file-upload"
        className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:bg-gray-50 hover:border-blue-400 transition-all group relative overflow-hidden bg-gray-50 cursor-pointer"
      >
        <input
          id="file-upload"
          name="file-upload"
          type="file"
          className="sr-only"
          accept="image/*"
          onChange={handleImageChange}
        />
        <div className="space-y-1 text-center relative z-10 w-full pointer-events-none">
          {!imagePreview ? (
            <>
              <Upload className="mx-auto h-12 w-12 text-gray-400 group-hover:text-blue-500 transition-colors" />
              <div className="flex text-sm text-gray-500 justify-center">
                <span className="relative font-medium text-blue-600 group-hover:text-blue-500">
                  Upload a file
                </span>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
            </>
          ) : (
            <div className="relative rounded-lg overflow-hidden animate-in fade-in duration-300 inline-block w-full max-w-xs">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-32 object-cover rounded-lg shadow-md"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                <span className="px-4 py-2 bg-blue-600/90 text-white rounded-lg backdrop-blur-sm transition-colors text-sm font-medium">
                  Change Image
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="absolute inset-0 bg-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      </label>
    </div>
  );
}