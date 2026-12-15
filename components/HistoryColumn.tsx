import React, { useState } from 'react';

interface HistoryColumnProps {
  historyImages: string[];
  onSelect: (index: number) => void;
}

const HistoryColumn: React.FC<HistoryColumnProps> = ({ historyImages, onSelect }) => {
  const [isHovered, setIsHovered] = useState(false);

  if (historyImages.length === 0) {
    return null;
  }

  return (
    <div
      className={`relative flex-shrink-0 bg-[#0e0e12]/80 backdrop-blur-md border-l border-[#202028] shadow-2xl transition-all duration-300 ease-in-out ${isHovered ? 'w-28' : 'w-16'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="h-full overflow-y-auto p-2 space-y-2">
        <h3 className={`text-[10px] font-bold uppercase tracking-wider text-red-500 text-center transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0 h-0'}`}>
            Histórico
        </h3>
        {historyImages.map((src, index) => (
          <div key={`${index}-${src.slice(-10)}`} className="relative aspect-square">
            <img
              src={src}
              alt={`History item ${index + 1}`}
              className="w-full h-full object-cover rounded-lg cursor-pointer border border-[#2a2a34] hover:border-red-500 transition-all duration-200 hover:scale-105 shadow-md hover:shadow-red-600/30"
              onClick={() => onSelect(index)}
              title="Clique para carregar esta imagem"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryColumn;