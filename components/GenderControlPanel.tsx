import React from 'react';
import { BodyProportions } from '../types';
import Spinner from './Spinner';

interface SliderProps {
  label: string;
  minLabel: string;
  maxLabel: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ControlSlider: React.FC<SliderProps> = ({ label, minLabel, maxLabel, value, onChange }) => (
    <div className="space-y-1.5">
        <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-gray-300">{label}</label>
            <span className="text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-md shadow-sm shadow-red-950/50">{value}</span>
        </div>
        <div className="flex items-center space-x-2">
            <span className="text-[10px] text-gray-500 w-12 text-center">{minLabel}</span>
            <input
                type="range"
                min="1" max="7" value={value} step="1"
                className="w-full h-1.5 bg-[#202028] rounded-lg appearance-none cursor-pointer accent-red-600"
                onChange={onChange}
            />
            <span className="text-[10px] text-gray-500 w-12 text-center">{maxLabel}</span>
        </div>
    </div>
);

interface GenderControlPanelProps {
  proportions: BodyProportions;
  onProportionChange: (proportion: keyof BodyProportions, value: number) => void;
  onAdjustBody: () => void;
  isAdjustingBody: boolean;
  onQuickGenderChange: () => void;
  isChangingGender: boolean;
  onClose: () => void;
  isLoading: boolean;
}

const GenderControlPanel: React.FC<GenderControlPanelProps> = ({
  proportions, onProportionChange, onAdjustBody, isAdjustingBody,
  onQuickGenderChange, isChangingGender, onClose, isLoading
}) => {
  return (
    <div className="p-4 mt-3 bg-[#121216]/95 border border-[#2a2a34] rounded-xl space-y-3.5 animate-fade-in shadow-xl">
        <div className="flex justify-between items-center pb-2 border-b border-[#202028]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-red-400">Ajuste Fino de Proporções</h3>
            <button onClick={onClose} className="text-lg text-gray-400 hover:text-white leading-none">&times;</button>
        </div>
        
        <ControlSlider
            label="Estatura"
            minLabel="Baixo" maxLabel="Alto"
            value={proportions.height}
            onChange={(e) => onProportionChange('height', parseInt(e.target.value))}
        />
        <ControlSlider
            label="Compleição"
            minLabel="Magro" maxLabel="Gordo"
            value={proportions.build}
            onChange={(e) => onProportionChange('build', parseInt(e.target.value))}
        />
        <ControlSlider
            label="Músculos"
            minLabel="Poucos" maxLabel="Muitos"
            value={proportions.muscle}
            onChange={(e) => onProportionChange('muscle', parseInt(e.target.value))}
        />
        <ControlSlider
            label="Curvas"
            minLabel="Linear" maxLabel="Voluptuoso"
            value={proportions.curves}
            onChange={(e) => onProportionChange('curves', parseInt(e.target.value))}
        />

        <div className="pt-2 border-t border-[#202028] flex flex-col sm:flex-row gap-2">
            <button onClick={onAdjustBody} disabled={isLoading} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center transition-colors duration-200 disabled:bg-red-600/50 disabled:cursor-not-allowed text-xs shadow-md shadow-red-600/30">
                {isAdjustingBody ? <Spinner /> : 'Aplicar Proporções'}
            </button>
            <button onClick={onQuickGenderChange} disabled={isLoading} className="flex-1 bg-[#22222a] hover:bg-[#2c2c36] text-gray-200 font-semibold py-2 px-3 rounded-lg flex items-center justify-center transition-colors duration-200 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-xs border border-[#30303c]">
                {isChangingGender ? <Spinner /> : 'Troca Rápida de Gênero'}
            </button>
        </div>
    </div>
  );
};

export default GenderControlPanel;