import React, { useState, useEffect } from 'react';

interface RightPanelProps {
  isLoading: boolean;
  isGeneratingVideo: boolean;
  generatedImage: string | null;
  generatedVideo: string | null;
  editCurrentImage: () => void;
  downloadImage: () => void;
  openModal: () => void;
  rerollImage: () => void;
  newImage: () => void;
  brightness: number;
  contrast: number;
  saturation: number;
  sepia: number;
  hue: number;
  vignette: number;
}

const imageLoadingMessages = [
    "A forja está incandescente... Moldando os pixels da sua criação.",
    "Processando renderização em alta precisão... Um momento.",
    "Aplicando texturas táteis, iluminação e contrastes...",
    "Quase pronto! Finalizando os detalhes da obra..."
];

const videoLoadingMessages = [
    "Iniciando o motor de movimento... A animação vai começar.",
    "Renderizando quadro a quadro dinâmico...",
    "A geração de vídeo leva alguns instantes. Criando fluidez...",
    "Finalizando a renderização... Quase pronto para exibição."
];

const ActionButton: React.FC<{ onClick: () => void; title: string; children: React.ReactNode }> = ({ onClick, title, children }) => (
    <button
        className="bg-[#18181c]/90 text-gray-200 border border-[#2e2e36] p-3 rounded-full hover:bg-red-600 hover:text-white hover:border-red-500 hover:shadow-lg hover:shadow-red-600/40 transition-all duration-200 backdrop-blur-md"
        onClick={onClick}
        title={title}
    >
        {children}
    </button>
);

const RightPanel: React.FC<RightPanelProps> = ({ isLoading, isGeneratingVideo, generatedImage, generatedVideo, editCurrentImage, downloadImage, openModal, rerollImage, newImage, brightness, contrast, saturation, sepia, hue, vignette }) => {
  const [loadingMessage, setLoadingMessage] = useState(imageLoadingMessages[0]);
  const isCurrentlyLoading = isLoading || isGeneratingVideo;

  useEffect(() => {
    let intervalId: number | undefined;
    if (isCurrentlyLoading) {
        const messages = isGeneratingVideo ? videoLoadingMessages : imageLoadingMessages;
        setLoadingMessage(messages[0]);
        intervalId = window.setInterval(() => {
            setLoadingMessage(prevMessage => {
                const currentIndex = messages.indexOf(prevMessage);
                const nextIndex = (currentIndex + 1) % messages.length;
                return messages[nextIndex];
            });
        }, 3000);
    }
    return () => {
        if (intervalId) {
            clearInterval(intervalId);
        }
    };
  }, [isCurrentlyLoading, isGeneratingVideo]);

  const filterStyle = `brightness(${100 + brightness}%) contrast(${100 + contrast}%) saturate(${100 + saturation}%) sepia(${sepia}%) hue-rotate(${hue}deg)`;
  const vignetteStyle = { boxShadow: `inset 0px 0px ${vignette * 0.8}px ${vignette * 1.2}px rgba(0, 0, 0, ${vignette / 125})` };

  return (
    <div className="flex-1 bg-[#0a0a0c] p-4 sm:p-6 flex items-center justify-center relative min-h-[50vh] lg:min-h-0 lg:h-screen">
        {isCurrentlyLoading && (
            <div id="loadingContainer" className="flex flex-col items-center text-center text-gray-400">
                <div className="w-16 h-16 border-4 border-t-red-600 border-[#222228] rounded-full animate-spin mb-4 shadow-lg shadow-red-950/40"></div>
                <div className="loading-text text-lg font-bold text-red-400">{isGeneratingVideo ? 'Gerando seu vídeo...' : 'Forjando sua imagem...'}</div>
                <div className="text-sm mt-2 max-w-xs text-gray-400 transition-opacity duration-500">{loadingMessage}</div>
            </div>
        )}

        {!isCurrentlyLoading && !generatedImage && !generatedVideo && (
            <div id="resultPlaceholder" className="text-center text-gray-500 p-8 rounded-2xl border border-[#1a1a20] bg-[#111115]/50 max-w-sm">
                <div className="text-6xl mb-4 text-red-500/80">⚡</div>
                <div className="text-lg font-bold text-gray-300">Sua criação aparecerá aqui</div>
                <div className="text-xs text-gray-500 mt-2">Configure o prompt, estilos e proporções à esquerda e inicie a forja.</div>
            </div>
        )}

        {!isCurrentlyLoading && generatedImage && (
            <div id="imageContainer" className="w-full h-full flex items-center justify-center">
                 <div className="relative group w-full max-w-2xl aspect-square">
                    <img
                        id="generatedImage"
                        src={generatedImage}
                        alt="Generated artwork"
                        className="generated-image w-full h-full object-contain rounded-xl shadow-2xl shadow-black/80 cursor-pointer border border-[#22222a]"
                        onClick={openModal}
                        style={{ filter: filterStyle }}
                    />
                    <div
                        className="absolute inset-0 pointer-events-none rounded-xl transition-all duration-200"
                        style={vignetteStyle}
                    ></div>
                    <div className="image-actions absolute top-4 right-4 flex flex-col space-y-3 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <ActionButton onClick={newImage} title="Nova Imagem">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                        </ActionButton>
                        <ActionButton onClick={rerollImage} title="Gerar Variação">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                        </ActionButton>
                        <ActionButton onClick={editCurrentImage} title="Editar">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L14.732 3.732z" /></svg>
                        </ActionButton>
                        <ActionButton onClick={downloadImage} title="Download">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </ActionButton>
                    </div>
                </div>
            </div>
        )}

        {!isCurrentlyLoading && generatedVideo && (
            <div id="videoContainer" className="w-full h-full flex items-center justify-center">
                <div className="relative group w-full max-w-2xl">
                    <video
                        src={generatedVideo}
                        controls
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-contain rounded-xl shadow-2xl shadow-black/80 border border-[#22222a]"
                    />
                     <div className="image-actions absolute top-4 right-4 flex flex-col space-y-3 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <ActionButton onClick={newImage} title="Nova Criação">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                        </ActionButton>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default RightPanel;
