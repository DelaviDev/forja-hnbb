import React, { useRef } from 'react';

interface ColorPickerButtonProps {
  label: string;
  color: string | null;
  onChange: (color: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

const ColorPickerButton: React.FC<ColorPickerButtonProps> = ({ label, color, onChange, onClear, disabled = false }) => {
  const colorInputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleButtonClick = () => {
    if (disabled || !buttonRef.current) return;
    
    if (colorInputRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        colorInputRef.current.style.position = 'fixed';
        colorInputRef.current.style.left = `${rect.left}px`;
        colorInputRef.current.style.top = `${rect.top}px`;
        colorInputRef.current.style.width = `${rect.width}px`;
        colorInputRef.current.style.height = `${rect.height}px`;
        colorInputRef.current.click();
    }
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${disabled ? 'opacity-40' : ''}`}>
      <div className="relative flex items-center gap-2">
        <button
          ref={buttonRef}
          type="button"
          onClick={handleButtonClick}
          className="w-12 h-12 rounded-full border-2 border-[#363642] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#141418] focus:ring-red-600 shadow-lg disabled:cursor-not-allowed hover:border-red-500 transition-colors"
          style={{ backgroundColor: color || '#22222a' }}
          title={`Selecionar ${label.toLowerCase()}`}
          disabled={disabled}
        >
          <span className="sr-only">Selecionar {label.toLowerCase()}</span>
        </button>
        {color && !disabled && (
          <button
            onClick={onClear}
            className="w-5 h-5 rounded-full bg-[#2a2a34] hover:bg-red-600 text-white text-xs flex items-center justify-center transition-colors shadow-sm"
            title="Limpar cor"
            disabled={disabled}
          >
            &times;
          </button>
        )}
      </div>
       <input
          ref={colorInputRef}
          type="color"
          value={color || '#ffffff'}
          onChange={handleColorChange}
          className="opacity-0 pointer-events-none"
          style={{ width: 0, height: 0, position: 'absolute' }}
          disabled={disabled}
          tabIndex={-1}
        />
      <span className="text-xs font-semibold text-gray-300">{label}</span>
      <span className="text-[10px] font-mono text-gray-500">{color ? color.toUpperCase() : 'Nenhuma'}</span>
    </div>
  );
};

export default ColorPickerButton;