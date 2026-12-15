import React, { useEffect, useState, useRef } from 'react';

interface MobileModalProps {
    isOpen: boolean;
    imageSrc: string | null;
    onClose: () => void;
    onEdit: () => void;
    onDownload: () => void;
    onReroll: () => void;
    onNewImage: () => void;
    brightness: number;
    contrast: number;
    saturation: number;
    sepia: number;
    hue: number;
    vignette: number;
}

const ModalButton: React.FC<{ onClick: () => void; className?: string; children: React.ReactNode }> = ({ onClick, className, children }) => (
    <button
        onClick={onClick}
        className={`p-3 rounded-lg text-sm font-semibold flex items-center justify-center space-x-2 transition-colors duration-200 ${className}`}
    >
        {children}
    </button>
);

const MobileModal: React.FC<MobileModalProps> = ({ isOpen, imageSrc, onClose, onEdit, onDownload, onReroll, onNewImage, brightness, contrast, saturation, sepia, hue, vignette }) => {
    const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
    const imageRef = useRef<HTMLImageElement>(null);
    const isPanning = useRef(false);
    const lastMousePosition = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            // Reset transform when modal opens or image changes
            setTransform({ scale: 1, x: 0, y: 0 });
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, imageSrc, onClose]);

    if (!isOpen || !imageSrc) return null;

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        
        const rect = e.currentTarget.getBoundingClientRect();
        const zoomFactor = 1.1;

        const oldScale = transform.scale;
        const newScale = e.deltaY < 0 
            ? Math.min(10, oldScale * zoomFactor) 
            : Math.max(1, oldScale / zoomFactor);

        if (newScale === oldScale) return;

        // Position of the mouse relative to the container
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // The point on the image that the mouse is over (before zoom)
        const imagePointX = (mouseX - transform.x) / oldScale;
        const imagePointY = (mouseY - transform.y) / oldScale;
        
        // Calculate new position to keep that image point under the cursor
        const newX = mouseX - imagePointX * newScale;
        const newY = mouseY - imagePointY * newScale;
        
        setTransform({ scale: newScale, x: newX, y: newY });
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (transform.scale <= 1) return;
        e.preventDefault();
        e.stopPropagation();
        isPanning.current = true;
        lastMousePosition.current = { x: e.clientX, y: e.clientY };
        if (imageRef.current) imageRef.current.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isPanning.current) return;
        e.preventDefault();
        e.stopPropagation();
        
        const dx = e.clientX - lastMousePosition.current.x;
        const dy = e.clientY - lastMousePosition.current.y;

        lastMousePosition.current = { x: e.clientX, y: e.clientY };
        
        setTransform(prev => ({
            ...prev,
            x: prev.x + dx,
            y: prev.y + dy,
        }));
    };
    
    const handleMouseUpOrLeave = (e: React.MouseEvent) => {
        isPanning.current = false;
        if (imageRef.current) {
            imageRef.current.style.cursor = transform.scale > 1 ? 'grab' : 'zoom-in';
        }
    };
    
    const getCursorStyle = () => {
        if (isPanning.current) return 'grabbing';
        if (transform.scale > 1) return 'grab';
        return 'zoom-in';
    };

    const handleCloseButtonClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onClose();
    };

    const filterStyle = `brightness(${100 + brightness}%) contrast(${100 + contrast}%) saturate(${100 + saturation}%) sepia(${sepia}%) hue-rotate(${hue}deg)`;
    const vignetteStyle = { boxShadow: `inset 0px 0px ${vignette * 0.8}px ${vignette * 1.2}px rgba(0, 0, 0, ${vignette / 125})` };


    return (
        <div 
            id="mobileModal" 
            className="fixed inset-0 bg-black/80 z-50 flex flex-col p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <button
                onClick={handleCloseButtonClick}
                className="absolute top-4 right-4 w-10 h-10 bg-red-600/80 hover:bg-red-700 text-white text-2xl font-bold rounded-full flex items-center justify-center z-[51] transition-colors duration-200"
                aria-label="Fechar modal"
            >
                &times;
            </button>
            <div 
                className="modal-content w-full flex-1 flex items-center justify-center overflow-hidden relative" 
                onClick={e => e.stopPropagation()}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
            >
                <img 
                    id="modalImage" 
                    ref={imageRef}
                    src={imageSrc} 
                    alt="Generated artwork in modal" 
                    className="modal-image max-w-none max-h-none object-contain transition-transform"
                    style={{
                        transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                        cursor: getCursorStyle(),
                        transition: isPanning.current ? 'none' : 'transform 0.1s ease-out',
                        filter: filterStyle,
                    }}
                />
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={vignetteStyle}
                ></div>
            </div>
            <div className="modal-actions w-full flex-shrink-0 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-white" onClick={e => e.stopPropagation()}>
                <ModalButton onClick={onEdit} className="bg-[#202028] hover:bg-[#2a2a34] text-gray-200 border border-[#32323e]">
                    <span>✏️</span><span>Editar</span>
                </ModalButton>
                <ModalButton onClick={onReroll} className="bg-[#181214] hover:bg-[#261215] text-red-400 border border-red-800/40 hover:border-red-500">
                    <span>🪄</span><span>Variação</span>
                </ModalButton>
                 <ModalButton onClick={onDownload} className="bg-[#202028] hover:bg-[#2a2a34] text-gray-200 border border-[#32323e]">
                    <span>💾</span><span>Salvar</span>
                </ModalButton>
                 <ModalButton onClick={onNewImage} className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-600/30">
                    <span>✨</span><span>Nova Imagem</span>
                </ModalButton>
            </div>
        </div>
    );
}

export default MobileModal;