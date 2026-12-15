import React, { useRef } from 'react';

interface UploadAreaProps {
  id: string;
  onImageUpload: (file: File) => void;
  previewSrc: string | null;
  mainText: string;
  subText: string;
  icon?: string;
}

const UploadArea: React.FC<UploadAreaProps> = ({ id, onImageUpload, previewSrc, mainText, subText, icon = "📁" }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageUpload(event.target.files[0]);
    }
  };

  return (
    <div
      className="relative w-full p-4 border-2 border-dashed border-[#2e2e38] rounded-xl flex flex-col items-center justify-center text-center text-gray-400 cursor-pointer hover:border-red-500 hover:bg-[#1b1214]/40 transition-colors duration-200 min-h-[140px] bg-[#121216]/60 group"
      onClick={handleClick}
    >
      <input
        type="file"
        id={id}
        ref={inputRef}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
      />
      {previewSrc ? (
        <img src={previewSrc} alt="Preview" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
      ) : (
        <>
          <div className="text-3xl mb-1.5 transition-transform group-hover:scale-110">{icon}</div>
          <div className="font-semibold text-gray-200 text-xs sm:text-sm group-hover:text-red-400 transition-colors">{mainText}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">{subText}</div>
        </>
      )}
    </div>
  );
};

export default UploadArea;
