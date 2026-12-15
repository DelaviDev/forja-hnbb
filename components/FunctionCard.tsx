import React from 'react';
import Spinner from './Spinner';

interface FunctionCardProps {
  icon: React.ReactNode;
  name: string;
  isActive: boolean;
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  title?: string;
  onEdit?: () => void;
}

const FunctionCard: React.FC<FunctionCardProps> = ({
  icon,
  name,
  isActive,
  onClick,
  isLoading = false,
  disabled = false,
  title,
  onEdit
}) => {
  const baseClasses = "relative group flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-200 aspect-square";
  const activeClasses = "bg-red-600 text-white shadow-lg shadow-red-600/35 scale-105 border border-red-500 font-semibold";
  const inactiveClasses = "bg-[#1c1c21] hover:bg-[#25252b] border border-[#2e2e36] hover:border-red-500/50 text-gray-300 hover:text-white shadow-sm";
  const disabledClasses = "bg-[#141418]/50 border border-[#222228] cursor-not-allowed opacity-40 text-gray-500";

  const isDisabled = isLoading || disabled;

  return (
    <div
      className={`${baseClasses} ${isActive && !isDisabled ? activeClasses : inactiveClasses} ${isDisabled ? disabledClasses : ''}`}
      onClick={!isDisabled ? onClick : undefined}
      title={title || name}
    >
      {onEdit && !isDisabled && (
        <button
          type="button"
          id={`edit-btn-${name.toLowerCase().replace(/[^\w]/g, '-')}`}
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="absolute top-1.5 right-1.5 p-1 bg-[#101014] hover:bg-red-600 rounded-md text-[9px] text-gray-400 hover:text-white border border-[#2e2e36] opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-sm flex items-center justify-center pointer-events-auto"
          title="Editar este botão"
        >
          ✏️
        </button>
      )}
      <div className="text-2xl mb-1 h-7 flex items-center justify-center">
        {isLoading ? <Spinner /> : icon}
      </div>
      <div className="text-xs text-center font-medium line-clamp-2">{name}</div>
    </div>
  );
};

export default FunctionCard;