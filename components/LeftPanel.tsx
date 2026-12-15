import React, { useState, useEffect, useRef } from 'react';
import { AppMode, CreateFunction, EditFunction, ImageStyle, ImageData, BodyProportions, ImageTheme, BodyType, SavedPrompt } from '../types';
import FunctionCard from './FunctionCard';
import UploadArea from './UploadArea';
import Spinner from './Spinner';
import GenderControlPanel from './GenderControlPanel';
import ColorPickerButton from './ColorPickerButton';
import ButtonEditModal from './ButtonEditModal';
import { RPGImportSection } from './RPGImportSection';
import { stylePrompts, themePrompts } from '../services/geminiService';

interface LeftPanelProps {
  prompt: string;
  setPrompt: (prompt: string | ((prev: string) => string)) => void;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  activeCreateFunction: CreateFunction;
  setActiveCreateFunction: (func: CreateFunction) => void;
  activeEditFunction: EditFunction;
  setActiveEditFunction: (func: EditFunction) => void;
  selectedStyles: ImageStyle[];
  setSelectedStyles: (styles: ImageStyle[]) => void;
  selectedTheme: ImageTheme | null;
  setSelectedTheme: (theme: ImageTheme | null) => void;
  creativity: number;
  setCreativity: (value: number) => void;
  uploadedImage: ImageData | null;
  uploadedImage1: ImageData | null;
  uploadedImage2: ImageData | null;
  handleImageUpload: (file: File, target: 'image' | 'image1' | 'image2' | 'videoSource' | 'reference') => void;
  onGenerate: () => void;
  isLoading: boolean;
  isEnhancing: boolean;
  onEnhancePrompt: () => void;
  showTwoImagesSection: boolean;
  setShowTwoImagesSection: (show: boolean) => void;
  generatedImage: string | null;
  isChangingPose: boolean;
  isChangingBackground: boolean;
  onChangePose: () => void;
  onChangeBackground: () => void;
  isChangingAngle: boolean;
  isChangingFace: boolean;
  onChangeCameraAngle: () => void;
  onChangeFace: () => void;
  isApplyingStyleOrTheme: boolean;
  onApplyStyleOrTheme: () => void;
  isChangingLighting: boolean;
  onChangeLighting: () => void;
  isChangingEmotion: boolean;
  onChangeEmotion: () => void;
  isChangingOutfit: boolean;
  onChangeOutfit: () => void;
  isChangingGender: boolean;
  onChangeGender: () => void;
  isChangingBodyType: BodyType | null;
  onChangeBodyTypePreset: (bodyType: BodyType) => void;
  isChangingHair: boolean;
  onChangeHair: () => void;
  isChangingAccessories: boolean;
  onChangeAccessories: () => void;
  isChangingHat: boolean;
  onChangeHat: () => void;
  isChangingJewelry: boolean;
  onChangeJewelry: () => void;
  onOpenGallery: () => void;
  onSavePrompt: () => void;
  adjustmentPrompt: string;
  setAdjustmentPrompt: (prompt: string) => void;
  isAdjusting: boolean;
  onQuickAdjust: () => void;
  onReroll: () => void;
  isGenderPanelOpen: boolean;
  setIsGenderPanelOpen: (isOpen: boolean) => void;
  bodyProportions: BodyProportions;
  onProportionChange: (proportion: keyof BodyProportions, value: number) => void;
  onAdjustBody: () => void;
  isAdjustingBody: boolean;
  isGeneratingVideo: boolean;
  videoSourceImage: ImageData | null;
  aspectRatio: '16:9' | '9:16';
  setAspectRatio: (ratio: '16:9' | '9:16') => void;
  imageAspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  setImageAspectRatio: (ratio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4') => void;
  primaryColor: string | null;
  setPrimaryColor: (color: string | null) => void;
  secondaryColor: string | null;
  setSecondaryColor: (color: string | null) => void;
  tertiaryColor: string | null;
  setTertiaryColor: (color: string | null) => void;
  galleryPrompts: SavedPrompt[];
  brightness: number;
  setBrightness: (value: number) => void;
  contrast: number;
  setContrast: (value: number) => void;
  useComplementaryColors: boolean;
  setUseComplementaryColors: (use: boolean) => void;
  isGeneratingFirearm: boolean;
  onGenerateFirearm: () => void;
  isGeneratingMeleeWeapon: boolean;
  onGenerateMeleeWeapon: () => void;
  isGeneratingRandomObject: boolean;
  onGenerateRandomObject: () => void;
  saturation: number;
  setSaturation: (value: number) => void;
  sepia: number;
  setSepia: (value: number) => void;
  hue: number;
  setHue: (value: number) => void;
  vignette: number;
  setVignette: (value: number) => void;
  isSuggestingDetails: boolean;
  onSuggestDetails: () => void;
  suggestions: string[];
  setSuggestions: (suggestions: string[]) => void;
  referenceImage: ImageData | null;
  setReferenceImage: (image: ImageData | null) => void;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">{children}</div>
);

const CollapsibleSection: React.FC<{ title: string; isOpen: boolean; onToggle: () => void; children: React.ReactNode; nested?: boolean }> = ({ title, isOpen, onToggle, children, nested = false }) => {
    const contentId = React.useId();
    return (
        <div className={!nested ? "border-t border-[#22222a]" : ""}>
            <button
                onClick={onToggle}
                className={`w-full flex justify-between items-center text-xs font-bold tracking-wide text-gray-300 hover:text-white transition-colors ${nested ? 'py-2.5 pl-2' : 'py-3.5'}`}
                aria-expanded={isOpen}
                aria-controls={contentId}
            >
                <span className="flex items-center gap-1.5">{title}</span>
                <svg
                    className={`w-4 h-4 transform transition-transform duration-300 ease-out text-red-500 ${isOpen ? 'rotate-180' : 'rotate-0'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            <div
                id={contentId}
                className={`grid transition-all duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            >
                <div className="overflow-hidden">
                    <div className={nested ? "pb-3 pt-1 ml-2 pl-3 border-l border-[#24242e]" : "pb-3"}>
                         {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

const BodyPresetButton: React.FC<{ onClick: () => void; label: string; isLoading: boolean; disabled: boolean }> = ({ onClick, label, isLoading, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="w-full bg-[#1c1c22] hover:bg-[#25252d] text-gray-200 border border-[#2e2e38] hover:border-red-500/50 font-semibold py-2.5 px-2 rounded-xl flex items-center justify-center transition-colors duration-200 disabled:bg-[#141418] disabled:text-gray-600 disabled:border-transparent disabled:cursor-not-allowed text-xs shadow-sm"
    >
        {isLoading ? <Spinner /> : label}
    </button>
);

const LeftPanel: React.FC<LeftPanelProps> = (props) => {
    const {
        prompt, setPrompt, mode, setMode, activeCreateFunction, setActiveCreateFunction,
        activeEditFunction, setActiveEditFunction, selectedStyles, setSelectedStyles,
        selectedTheme, setSelectedTheme, 
        creativity, setCreativity, uploadedImage, uploadedImage1, uploadedImage2,
        handleImageUpload, onGenerate, isLoading, isEnhancing, onEnhancePrompt,
        showTwoImagesSection, setShowTwoImagesSection, generatedImage,
        isChangingPose, isChangingBackground, onChangePose, onChangeBackground,
        isChangingAngle, isChangingFace, onChangeCameraAngle, onChangeFace,
        isApplyingStyleOrTheme, onApplyStyleOrTheme, isChangingLighting, onChangeLighting,
        isChangingEmotion, onChangeEmotion, isChangingOutfit, onChangeOutfit,
        isChangingGender, onChangeGender, isChangingBodyType, onChangeBodyTypePreset,
        isChangingHair, onChangeHair, isChangingAccessories, onChangeAccessories,
        isChangingHat, onChangeHat, isChangingJewelry, onChangeJewelry,
        onOpenGallery, onSavePrompt, adjustmentPrompt, setAdjustmentPrompt, isAdjusting, onQuickAdjust,
        onReroll,
        isGenderPanelOpen, setIsGenderPanelOpen,
        bodyProportions, onProportionChange, onAdjustBody, isAdjustingBody,
        isGeneratingVideo, videoSourceImage, aspectRatio, setAspectRatio,
        imageAspectRatio, setImageAspectRatio, primaryColor, setPrimaryColor,
        secondaryColor, setSecondaryColor, tertiaryColor, setTertiaryColor, galleryPrompts,
        brightness, setBrightness, contrast, setContrast,
        useComplementaryColors, setUseComplementaryColors,
        isGeneratingFirearm, onGenerateFirearm,
        isGeneratingMeleeWeapon, onGenerateMeleeWeapon,
        isGeneratingRandomObject, onGenerateRandomObject,
        saturation, setSaturation, sepia, setSepia, hue, setHue, vignette, setVignette,
        isSuggestingDetails, onSuggestDetails, suggestions, setSuggestions,
        referenceImage, setReferenceImage
    } = props;
    
    const isUsingGeneratedImageAsSource = mode === AppMode.Video && videoSourceImage && videoSourceImage.base64 === generatedImage;

    // Custom button settings
    const [customButtons, setCustomButtons] = useState<Record<string, { name: string; description: string; prompt: string }>>({});
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [activeEditButton, setActiveEditButton] = useState<{
        key: string;
        defaultName: string;
        defaultDesc: string;
        defaultPrompt: string;
        currentName: string;
        currentDesc: string;
        currentPrompt: string;
    } | null>(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('custom_buttons_settings');
            if (saved) {
                setCustomButtons(JSON.parse(saved));
            }
        } catch (e) {
            console.error("Failed to load customized buttons", e);
        }
    }, []);

    const openEditModal = (key: ImageStyle | ImageTheme, defaultName: string, defaultDesc: string, defaultPrompt: string) => {
        const customs = customButtons[key] || {};
        setActiveEditButton({
            key,
            defaultName,
            defaultDesc,
            defaultPrompt,
            currentName: customs.name || defaultName,
            currentDesc: customs.description !== undefined ? customs.description : defaultDesc,
            currentPrompt: customs.prompt || defaultPrompt,
        });
        setIsEditModalOpen(true);
    };

    const handleSaveButtonSetting = (key: string, name: string, description: string, prompt: string) => {
        const updated = {
            ...customButtons,
            [key]: { name, description, prompt }
        };
        setCustomButtons(updated);
        localStorage.setItem('custom_buttons_settings', JSON.stringify(updated));
    };

    const getButtonData = (key: ImageStyle | ImageTheme, defaultName: string, defaultDesc: string, defaultPrompt: string) => {
        const customs = customButtons[key];
        return {
            name: customs?.name || defaultName,
            title: customs?.description !== undefined ? customs.description : defaultDesc,
            prompt: customs?.prompt || defaultPrompt,
        };
    };

    const renderStyleCard = (style: ImageStyle, icon: React.ReactNode, defaultName: string, defaultDesc: string = '') => {
        const data = getButtonData(style, defaultName, defaultDesc, stylePrompts[style] || '');
        return (
            <FunctionCard
                key={style}
                icon={icon}
                name={data.name}
                title={data.title}
                isActive={selectedStyles.includes(style)}
                onClick={() => toggleStyle(style)}
                onEdit={() => openEditModal(style, defaultName, defaultDesc, stylePrompts[style] || '')}
            />
        );
    };

    const renderThemeCard = (theme: ImageTheme, icon: React.ReactNode, defaultName: string, defaultDesc: string = '') => {
        const data = getButtonData(theme, defaultName, defaultDesc, themePrompts[theme] || '');
        return (
            <FunctionCard
                key={theme}
                icon={icon}
                name={data.name}
                title={data.title}
                isActive={selectedTheme === theme}
                onClick={() => setSelectedTheme(selectedTheme === theme ? null : theme)}
                onEdit={() => openEditModal(theme, defaultName, defaultDesc, themePrompts[theme] || '')}
            />
        );
    };

    const [isStyleSectionOpen, setIsStyleSectionOpen] = useState(false);
    const [isThemeSectionOpen, setIsThemeSectionOpen] = useState(false);
    const [isQuickEditSectionOpen, setIsQuickEditSectionOpen] = useState(false);
    const [isBodyControlSectionOpen, setIsBodyControlSectionOpen] = useState(false);
    const [isFineTunePanelOpen, setIsFineTunePanelOpen] = useState(false);
    const [isColorPaletteOpen, setIsColorPaletteOpen] = useState(false);
    const [isReferenceImageOpen, setIsReferenceImageOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    const [isGraphicsStyleOpen, setIsGraphicsStyleOpen] = useState(false);
    const [isComicsStyleOpen, setIsComicsStyleOpen] = useState(false);
    const [isRealismStyleOpen, setIsRealismStyleOpen] = useState(false);
    const [isFictionStyleOpen, setIsFictionStyleOpen] = useState(false);
    const [isGamesStyleOpen, setIsGamesStyleOpen] = useState(false);
    const [isPictorialStyleOpen, setIsPictorialStyleOpen] = useState(false);

    
    const hasGeneratedImage = useRef(false);

    useEffect(() => {
      if (generatedImage && !hasGeneratedImage.current) {
        setIsQuickEditSectionOpen(true);
        setIsBodyControlSectionOpen(true);
        hasGeneratedImage.current = true;
      }
      if (!generatedImage) {
        hasGeneratedImage.current = false;
      }
    }, [generatedImage]);

    const handleEditFunctionClick = (func: EditFunction) => {
        setActiveEditFunction(func);
        setShowTwoImagesSection(func === EditFunction.Compose);
    }
    
    const toggleStyle = (style: ImageStyle) => {
        setSelectedStyles(
            selectedStyles.includes(style)
                ? selectedStyles.filter((s) => s !== style)
                : [...selectedStyles, style]
        );
    };

    const handleCopyPrompt = () => {
        if (!prompt) return;
        navigator.clipboard.writeText(prompt).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy prompt: ', err);
        });
    };

    const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const currentValue = e.target.value;
        const updatedValue = currentValue.replace(/#(\d+)(\s|\n)/g, (match, idStr, separator) => {
            const id = parseInt(idStr, 10);
            const foundPrompt = galleryPrompts.find(p => p.id === id);
            return foundPrompt ? foundPrompt.prompt + separator : match;
        });
        setPrompt(updatedValue);
    };

    const handleRPGImportSuccess = (data: {
        prompt: string;
        primaryColor: string | null;
        secondaryColor: string | null;
        tertiaryColor: string | null;
        height: number;
        build: number;
        muscle: number;
        curves: number;
    }) => {
        setPrompt(data.prompt);
        setPrimaryColor(data.primaryColor);
        setSecondaryColor(data.secondaryColor);
        setTertiaryColor(data.tertiaryColor);
        onProportionChange('height', data.height);
        onProportionChange('build', data.build);
        onProportionChange('muscle', data.muscle);
        onProportionChange('curves', data.curves);
    };

    const generateButtonText = mode === AppMode.Create 
        ? "🚀 Criar Imagem" 
        : mode === AppMode.Edit
        ? "✨ Aplicar Edição"
        : "🎬 Gerar Vídeo";
    
    const applyStyleTitle = !generatedImage 
        ? "Gere uma imagem primeiro para aplicar um estilo" 
        : (selectedStyles.length === 0 && !selectedTheme) 
        ? "Selecione um estilo ou tema no painel para aplicar" 
        : "Aplicar estilo/tema selecionado na imagem atual";


  return (
    <div className="w-full lg:w-[400px] lg:max-w-[400px] bg-[#141418] border-r border-[#22222a] flex flex-col lg:h-screen text-gray-100">
      <div className="flex-1 lg:overflow-y-auto">
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 tracking-tight">
                <span className="text-red-500 text-2xl">⚡</span>
                <span className="bg-gradient-to-r from-white via-gray-200 to-red-500 bg-clip-text text-transparent">AI Image Studio</span>
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">Forja profissional de imagens e vídeos</p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-lg shadow-red-600/80 animate-pulse" title="Sistema online"></span>
          </div>
        
          <div className="grid grid-cols-4 bg-[#0e0e12] p-1 rounded-xl gap-1 border border-[#22222a]">
              <button 
                  className={`p-2 rounded-lg text-xs font-bold transition-all duration-200 ${mode === AppMode.Create ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'text-gray-400 hover:bg-[#202028] hover:text-gray-200'}`}
                  onClick={() => setMode(AppMode.Create)}
              >
                  Criar
              </button>
              <button 
                  className={`p-2 rounded-lg text-xs font-bold transition-all duration-200 ${mode === AppMode.Video ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'text-gray-400 hover:bg-[#202028] hover:text-gray-200'}`}
                  onClick={() => setMode(AppMode.Video)}
              >
                  Vídeo
              </button>
              <button 
                  className={`p-2 rounded-lg text-xs font-bold transition-all duration-200 ${mode === AppMode.Edit ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'text-gray-400 hover:bg-[#202028] hover:text-gray-200'}`}
                  onClick={() => setMode(AppMode.Edit)}
              >
                  Editar
              </button>
              <button
                  onClick={onOpenGallery}
                  className="p-2 rounded-lg text-xs font-bold text-gray-400 hover:bg-[#202028] hover:text-gray-200 flex items-center justify-center gap-1 transition-colors"
                  title="Galeria de Prompts"
              >
                  <span className="text-sm">📚</span>
                  <span>Galeria</span>
              </button>
          </div>

          <RPGImportSection onImportSuccess={handleRPGImportSuccess} isLoading={isLoading} />

          <div className="prompt-section space-y-2">
              <div className="flex justify-between items-center">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      {mode === AppMode.Video ? '🎬 Descreva a animação' : '💭 Descreva sua ideia'}
                  </h2>
                  <button
                      onClick={handleCopyPrompt}
                      disabled={!prompt.trim()}
                      className="p-1.5 rounded-lg text-gray-400 hover:bg-[#202028] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-transparent hover:border-[#30303a]"
                      title="Copiar prompt"
                  >
                      {isCopied ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                      ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                      )}
                  </button>
              </div>
              <textarea
                  id="prompt"
                  className="w-full p-3 bg-[#0e0e12] border border-[#262630] rounded-xl focus:ring-2 focus:ring-red-600 focus:border-red-500 text-gray-100 placeholder:text-gray-500 transition-colors duration-200 min-h-[96px] resize-y text-xs sm:text-sm leading-relaxed"
                  placeholder={
                      mode === AppMode.Video 
                      ? "Ex: um close-up cinematográfico, a câmera se afasta lentamente..." 
                      : "Descreva a imagem que você deseja criar... (Dica: use #001 para um atalho!)"
                  }
                  value={prompt}
                  onChange={handlePromptChange}
              />
          </div>
           {mode !== AppMode.Video && (
            <>
              <div className="flex gap-2">
                  <button
                      onClick={onEnhancePrompt}
                      disabled={isEnhancing || !prompt.trim() || isLoading}
                      className="flex items-center justify-center gap-1.5 flex-1 p-2 rounded-xl text-xs font-semibold bg-[#1c1c22] text-red-400 hover:bg-[#25252d] hover:text-red-300 border border-[#2e2e38] hover:border-red-500/50 disabled:bg-[#141418] disabled:text-gray-600 disabled:border-transparent disabled:cursor-not-allowed transition-colors shadow-sm"
                      title="Otimizar prompt com IA"
                  >
                      {isEnhancing ? (
                          <div className="w-3.5 h-3.5 border-2 border-t-red-500 border-gray-600 rounded-full animate-spin"></div>
                      ) : (
                          <span className="text-sm">✨</span>
                      )}
                      <span>Otimizar Prompt</span>
                  </button>
                  <button
                      onClick={onSuggestDetails}
                      disabled={isSuggestingDetails || (selectedStyles.length === 0 && !selectedTheme) || isLoading}
                      className="flex items-center justify-center gap-1.5 flex-1 p-2 rounded-xl text-xs font-semibold bg-[#1c1c22] text-gray-300 hover:bg-[#25252d] hover:text-white border border-[#2e2e38] hover:border-red-500/50 disabled:bg-[#141418] disabled:text-gray-600 disabled:border-transparent disabled:cursor-not-allowed transition-colors shadow-sm"
                      title="Sugerir detalhes com base no estilo/tema selecionado"
                  >
                      {isSuggestingDetails ? (
                          <div className="w-3.5 h-3.5 border-2 border-t-red-500 border-gray-600 rounded-full animate-spin"></div>
                      ) : (
                          <span className="text-sm">💡</span>
                      )}
                      <span>Sugerir Detalhes</span>
                  </button>
              </div>
              {suggestions.length > 0 && (
                  <div className="mt-2 p-3 bg-[#0e0e12] border border-[#262630] rounded-xl space-y-2 animate-fade-in">
                      <div className="flex justify-between items-center">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Sugestões de Detalhes:</p>
                          <button onClick={() => setSuggestions([])} className="text-base text-gray-500 hover:text-white leading-none">&times;</button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                          {suggestions.map((suggestion, index) => (
                              <button
                                  key={index}
                                  onClick={() => setPrompt(prev => `${prev.trim()}${prev.trim() ? ', ' : ''}${suggestion}`)}
                                  className="px-2 py-1 bg-[#1c1c22] text-gray-300 text-xs rounded-lg hover:bg-red-600 hover:text-white border border-[#2e2e38] transition-colors"
                              >
                                  + {suggestion}
                              </button>
                          ))}
                      </div>
                  </div>
              )}
            </>
          )}

          {mode === AppMode.Create && (
            <>
                <div id="createFunctions" className="functions-section border-t border-[#22222a] pt-4">
                    <SectionTitle>🎨 Escolha um Modo de Forja</SectionTitle>
                    <div className="functions-grid grid grid-cols-3 gap-3">
                        <FunctionCard icon="✨" name="Prompt" isActive={activeCreateFunction === CreateFunction.Free} onClick={() => setActiveCreateFunction(CreateFunction.Free)} />
                        <FunctionCard 
                            icon="🎨" 
                            name="Aplicar Estilo" 
                            isActive={false} 
                            onClick={onApplyStyleOrTheme}
                            isLoading={isApplyingStyleOrTheme}
                            disabled={!generatedImage || (selectedStyles.length === 0 && !selectedTheme)}
                            title={applyStyleTitle}
                        />
                        <FunctionCard icon="💾" name="Salvar" isActive={false} onClick={onSavePrompt} disabled={!prompt.trim()} title="Salvar prompt na galeria" />
                    </div>
                </div>

                <div id="creativityControlSection" className="control-section border-t border-[#22222a] pt-4">
                    <SectionTitle>🧠 Nível de Força Criativa</SectionTitle>
                    <div className="flex items-center space-x-4">
                        <input
                            type="range"
                            id="creativitySlider"
                            min="1" max="7" value={creativity} step="1"
                            className="w-full h-1.5 bg-[#202028] rounded-lg appearance-none cursor-pointer accent-red-600"
                            onInput={(e) => setCreativity(parseInt((e.target as HTMLInputElement).value))}
                        />
                        <div id="creativityValue" className="slider-value text-sm font-bold w-6 h-6 rounded-md bg-red-600 text-white flex items-center justify-center shadow-sm shadow-red-600/30">{creativity}</div>
                    </div>
                </div>

                <div id="aspectRatioSection" className="control-section border-t border-[#22222a] pt-4">
                    <fieldset disabled={!!referenceImage}>
                        <SectionTitle>📐 Proporção da Imagem</SectionTitle>
                         {!!referenceImage && <p className="text-xs text-gray-500 mb-2 -mt-2">A proporção será baseada na imagem de referência.</p>}
                        <div className="grid grid-cols-5 gap-3">
                            <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="1:1" isActive={imageAspectRatio === '1:1'} onClick={() => setImageAspectRatio('1:1')} />
                            <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="2" y="6.5" width="20" height="11" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="16:9" isActive={imageAspectRatio === '16:9'} onClick={() => setImageAspectRatio('16:9')} />
                            <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="6.5" y="2" width="11" height="20" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="9:16" isActive={imageAspectRatio === '9:16'} onClick={() => setImageAspectRatio('9:16')} />
                            <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="4:3" isActive={imageAspectRatio === '4:3'} onClick={() => setImageAspectRatio('4:3')} />
                            <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="6" y="3" width="12" height="18" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="3:4" isActive={imageAspectRatio === '3:4'} onClick={() => setImageAspectRatio('3:4')} />
                        </div>
                    </fieldset>
                </div>
                
                <CollapsibleSection title="🖼️ Imagem de Referência" isOpen={isReferenceImageOpen} onToggle={() => setIsReferenceImageOpen(!isReferenceImageOpen)}>
                    <div className="space-y-3">
                        <UploadArea
                            id="referenceUpload"
                            onImageUpload={(f) => handleImageUpload(f, 'reference')}
                            previewSrc={referenceImage?.base64 || null}
                            mainText="Carregar Imagem de Referência"
                            subText="A IA usará esta imagem como inspiração."
                        />
                        {referenceImage && (
                            <button
                                onClick={() => setReferenceImage(null)}
                                className="w-full bg-red-800/50 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center hover:bg-red-800 transition-colors duration-200 text-sm"
                            >
                                Remover Referência
                            </button>
                        )}
                        <p className="text-xs text-gray-500 text-center">
                            Usar uma imagem de referência pode influenciar o estilo, composição e conteúdo. O modelo `imagen-4.0` será substituído por `gemini-2.5-flash-image` e as proporções serão ignoradas.
                        </p>
                    </div>
                </CollapsibleSection>

                <CollapsibleSection title="🎨 Paleta de Cores & Ajustes" isOpen={isColorPaletteOpen} onToggle={() => setIsColorPaletteOpen(!isColorPaletteOpen)}>
                  <div className="space-y-6">
                      <div>
                          <p className="text-xs text-gray-400 mb-4 text-center">Defina as cores predominantes para a sua imagem. Isso funciona melhor com estilos não realistas.</p>
                          <div className="flex items-center justify-center mb-6">
                            <label htmlFor="complementaryToggle" className="flex items-center cursor-pointer">
                              <div className="relative">
                                <input type="checkbox" id="complementaryToggle" className="sr-only" checked={useComplementaryColors} onChange={() => setUseComplementaryColors(!useComplementaryColors)} />
                                <div className="block bg-[#24242c] border border-[#343440] w-14 h-8 rounded-full"></div>
                                <div className={`dot absolute left-1 top-1 w-6 h-6 rounded-full transition-all duration-200 ${useComplementaryColors ? 'transform translate-x-6 bg-red-600 shadow-md shadow-red-600/50' : 'bg-gray-400'}`}></div>
                              </div>
                              <div className="ml-3 text-gray-300 font-medium">
                                Cores Complementares
                              </div>
                            </label>
                          </div>
                          <div className="flex justify-around items-start">
                              <ColorPickerButton label="Cor Primária" color={primaryColor} onChange={setPrimaryColor} onClear={() => setPrimaryColor(null)} />
                              <ColorPickerButton label="Cor Secundária" color={secondaryColor} onChange={setSecondaryColor} onClear={() => setSecondaryColor(null)} disabled={useComplementaryColors} />
                              <ColorPickerButton label="Cor Terciária" color={tertiaryColor} onChange={setTertiaryColor} onClear={() => setTertiaryColor(null)} disabled={useComplementaryColors} />
                          </div>
                      </div>
                      <div className="border-t border-[#2e2e38] pt-4">
                          <p className="text-xs text-gray-400 mb-4 text-center">Ajuste os parâmetros da imagem final. Isso não afeta a geração.</p>
                          <div className="space-y-4">
                              <div className="flex flex-col space-y-2">
                                  <div className="flex justify-between items-center text-sm">
                                      <label htmlFor="brightnessSlider" className="font-medium text-gray-300">Brilho</label>
                                      <span className="font-bold text-red-300 bg-red-950/80 border border-red-800/40 font-mono text-xs px-2 py-0.5 rounded">{brightness}</span>
                                  </div>
                                  <input type="range" id="brightnessSlider" min="-100" max="100" value={brightness} className="w-full h-2 bg-[#101014] border border-[#2a2a34] rounded-lg appearance-none cursor-pointer accent-red-600 disabled:opacity-50 disabled:cursor-not-allowed" onInput={(e) => setBrightness(parseInt((e.target as HTMLInputElement).value))} disabled={!generatedImage} />
                              </div>
                              <div className="flex flex-col space-y-2">
                                  <div className="flex justify-between items-center text-sm">
                                      <label htmlFor="contrastSlider" className="font-medium text-gray-300">Contraste</label>
                                      <span className="font-bold text-red-300 bg-red-950/80 border border-red-800/40 font-mono text-xs px-2 py-0.5 rounded">{contrast}</span>
                                  </div>
                                  <input type="range" id="contrastSlider" min="-100" max="100" value={contrast} className="w-full h-2 bg-[#101014] border border-[#2a2a34] rounded-lg appearance-none cursor-pointer accent-red-600 disabled:opacity-50 disabled:cursor-not-allowed" onInput={(e) => setContrast(parseInt((e.target as HTMLInputElement).value))} disabled={!generatedImage} />
                              </div>
                              <div className="flex flex-col space-y-2">
                                  <div className="flex justify-between items-center text-sm">
                                      <label htmlFor="saturationSlider" className="font-medium text-gray-300">Saturação</label>
                                      <span className="font-bold text-red-300 bg-red-950/80 border border-red-800/40 font-mono text-xs px-2 py-0.5 rounded">{saturation}</span>
                                  </div>
                                  <input type="range" id="saturationSlider" min="-100" max="100" value={saturation} className="w-full h-2 bg-[#101014] border border-[#2a2a34] rounded-lg appearance-none cursor-pointer accent-red-600 disabled:opacity-50 disabled:cursor-not-allowed" onInput={(e) => setSaturation(parseInt((e.target as HTMLInputElement).value))} disabled={!generatedImage} />
                              </div>
                               <div className="flex flex-col space-y-2">
                                  <div className="flex justify-between items-center text-sm">
                                      <label htmlFor="sepiaSlider" className="font-medium text-gray-300">Sépia</label>
                                      <span className="font-bold text-red-300 bg-red-950/80 border border-red-800/40 font-mono text-xs px-2 py-0.5 rounded">{sepia}</span>
                                  </div>
                                  <input type="range" id="sepiaSlider" min="0" max="100" value={sepia} className="w-full h-2 bg-[#101014] border border-[#2a2a34] rounded-lg appearance-none cursor-pointer accent-red-600 disabled:opacity-50 disabled:cursor-not-allowed" onInput={(e) => setSepia(parseInt((e.target as HTMLInputElement).value))} disabled={!generatedImage} />
                              </div>
                               <div className="flex flex-col space-y-2">
                                  <div className="flex justify-between items-center text-sm">
                                      <label htmlFor="hueSlider" className="font-medium text-gray-300">Matiz</label>
                                      <span className="font-bold text-red-300 bg-red-950/80 border border-red-800/40 font-mono text-xs px-2 py-0.5 rounded">{hue}°</span>
                                  </div>
                                  <input type="range" id="hueSlider" min="0" max="360" value={hue} className="w-full h-2 bg-[#101014] border border-[#2a2a34] rounded-lg appearance-none cursor-pointer accent-red-600 disabled:opacity-50 disabled:cursor-not-allowed" onInput={(e) => setHue(parseInt((e.target as HTMLInputElement).value))} disabled={!generatedImage} />
                              </div>
                              <div className="flex flex-col space-y-2">
                                  <div className="flex justify-between items-center text-sm">
                                      <label htmlFor="vignetteSlider" className="font-medium text-gray-300">Vinheta</label>
                                      <span className="font-bold text-red-300 bg-red-950/80 border border-red-800/40 font-mono text-xs px-2 py-0.5 rounded">{vignette}</span>
                                  </div>
                                  <input type="range" id="vignetteSlider" min="0" max="100" value={vignette} className="w-full h-2 bg-[#101014] border border-[#2a2a34] rounded-lg appearance-none cursor-pointer accent-red-600 disabled:opacity-50 disabled:cursor-not-allowed" onInput={(e) => setVignette(parseInt((e.target as HTMLInputElement).value))} disabled={!generatedImage} />
                              </div>
                          </div>
                      </div>
                  </div>
                </CollapsibleSection>

                <CollapsibleSection title="✨ Escolha um Estilo de Forja" isOpen={isStyleSectionOpen} onToggle={() => setIsStyleSectionOpen(!isStyleSectionOpen)}>
                    <CollapsibleSection title="Gráficos e Vetoriais" isOpen={isGraphicsStyleOpen} onToggle={() => setIsGraphicsStyleOpen(!isGraphicsStyleOpen)} nested>
                        <div className="functions-grid grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {renderStyleCard(ImageStyle.Sticker, "🎨", "Adesivo", "Design de adesivo vibrante com borda branca.")}
                            {renderStyleCard(ImageStyle.Logo, "✏️", "Logo", "Design de logotipo profissional e moderno.")}
                            {renderStyleCard(ImageStyle.VoxelArt, "🧱", "Voxel Art", "Cena colorida em voxel 3D isométrica.")}
                            {renderStyleCard(ImageStyle.VectorCartoon, "✏️", "Vetor Cartoon", "Ilustração vetorial limpa.")}
                            {renderStyleCard(ImageStyle.Y2KFuturism, "💿", "Futurismo Y2K", "Estilo Futurismo Y2K: otimismo tecnológico dos anos 2000, com cromo, brilho e formas orgânicas.")}
                            {renderStyleCard(ImageStyle.UrbanGraffiti, "🖌️", "Grafite Urbano", "Estilo de grafite de rua: spray, tags, cores vibrantes e energia urbana.")}
                            {renderStyleCard(ImageStyle.AcidGraphics, "🧪", "Design Ácido", "Estilo Gráfico Ácido: psicodélico, distorcido, iridescente, inspirado na cultura rave dos anos 90.")}
                            {renderStyleCard(ImageStyle.DigitalBrutalism, "🔳", "Brutalismo", "Estilo Brutalismo Digital: cru, funcional, sem adornos, focado na estrutura.")}
                            {renderStyleCard(ImageStyle.GeometricAbstract, "📐", "Abstrato", "Estilo Abstrato Geométrico: composição com formas geométricas simples, focada em cor e equilíbrio.")}
                            {renderStyleCard(ImageStyle.Storyboard, "🎞️", "Storyboard", "Estilo de storyboard: esboço conceitual com múltiplos painéis e ângulos de câmera para narrativa visual.")}
                            {renderStyleCard(ImageStyle.StainedGlass, "💠", "Vitral", "Estilo de Vitral: linhas escuras e grossas, vidro colorido e luminoso.")}
                        </div>
                    </CollapsibleSection>
                    <CollapsibleSection title="Quadrinhos" isOpen={isComicsStyleOpen} onToggle={() => setIsComicsStyleOpen(!isComicsStyleOpen)} nested>
                        <div className="functions-grid grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {renderStyleCard(ImageStyle.Comic, "💬", "HQ", "Estilo de quadrinhos moderno.")}
                            {renderStyleCard(ImageStyle.HQAction, "🦸", "Ação HQ", "Ilustração de quadrinhos de ação.")}
                            {renderStyleCard(ImageStyle.VintageComic, "💥", "HQ Vintage", "Quadrinhos dos anos 1960-70 com pontos Ben-Day.")}
                            {renderStyleCard(ImageStyle.EuropeanComic, "✒️", "HQ Europeia", "Estilo de quadrinhos europeus, inspirado em Milo Manara: sensual, artístico e narrativo.")}
                            {renderStyleCard(ImageStyle.MikeMignola, "🌑", "Mignola", "Estilo de Mike Mignola: sombras pesadas, gótico, contraste.")}
                            {renderStyleCard(ImageStyle.FrankCho, "💃", "Cho", "Estilo de Frank Cho: anatomia realista, personagens curvilíneos, linhas limpas.")}
                            {renderStyleCard(ImageStyle.DaveStevens, "🚀", "Stevens", "Estilo de Dave Stevens: nostálgico, pin-up, art déco.")}
                            {renderStyleCard(ImageStyle.FrankFrazetta, "⚔️", "Frazetta", "Estilo de Frank Frazetta: fantasia épica, energia bruta, ação.")}
                            {renderStyleCard(ImageStyle.Artgerm, "💎", "Artgerm", "Estilo de Artgerm (Stanley Lau): arte digital polida, vibrante, semi-realista.")}
                            {renderStyleCard(ImageStyle.Moebius, "🪐", "Moebius", "Estilo de Moebius (Jean Giraud): sci-fi, linhas limpas, vasto, onírico.")}
                            {renderStyleCard(ImageStyle.ToddMcFarlane, "🕸️", "McFarlane", "Estilo de Todd McFarlane: quadrinhos anos 90, dinâmico, detalhado, sombrio.")}
                            {renderStyleCard(ImageStyle.BillSienkiewicz, "🎭", "Sienkiewicz", "Estilo de Bill Sienkiewicz: experimental, expressionista, mixed media.")}
                            {renderStyleCard(ImageStyle.BernieWrightson, "🧟", "Wrightson", "Estilo de Bernie Wrightson: mestre do horror, hachuras detalhadas, gótico.")}
                            {renderStyleCard(ImageStyle.JamesStokoe, "🤯", "Stokoe", "Estilo de James Stokoe: insanamente detalhado, vibrante, grotesco.")}
                            {renderStyleCard(ImageStyle.GeoffDarrow, "💥", "Darrow", "Estilo de Geoff Darrow: ultra detalhado, linhas finas, ação caótica.")}
                            {renderStyleCard(ImageStyle.QHayashida, "🥟", "Hayashida", "Estilo de Q Hayashida: gritty, caótico, texturizado, punk-rock.")}
                            {renderStyleCard(ImageStyle.YusukeMurata, "👊", "Murata", "Estilo de Yusuke Murata: hiper detalhado, dinâmico, linhas limpas, ação épica.")}
                            {renderStyleCard(ImageStyle.TakehikoInoue, "🖌️", "Inoue", "Estilo de Takehiko Inoue: pinceladas magistrais, realista, expressivo.")}
                            {renderStyleCard(ImageStyle.JunjiIto, "🌀", "Junji Ito", "Estilo de Junji Ito: mestre do horror, body horror, linhas finas, perturbador.")}
                            {renderStyleCard(ImageStyle.KeisukeItagaki, "💪", "Itagaki", "Estilo de Keisuke Itagaki: musculatura exagerada, ação brutal, grotesco.")}
                            {renderStyleCard(ImageStyle.HiroakiSamura, "✒️", "Samura", "Estilo de Hiroaki Samura: traço de lápis, esboço, realismo brutal.")}
                        </div>
                    </CollapsibleSection>
                    <CollapsibleSection title="Realismo e Cinema" isOpen={isRealismStyleOpen} onToggle={() => setIsRealismStyleOpen(!isRealismStyleOpen)} nested>
                        <div className="functions-grid grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {renderStyleCard(ImageStyle.DarkProvocative, "😈", "Obscuro", "Gótico sombrio, atmosfera de heavy metal.")}
                            {renderStyleCard(ImageStyle.FilmNoir, "🎬", "Film Noir", "Cena dramática em preto e branco.")}
                            {renderStyleCard(ImageStyle.UltraRealistic4K, "💎", "4K", "Fotorrealismo extremo: 4K, detalhes nítidos, iluminação profissional.")}
                            {renderStyleCard(ImageStyle.CyberpunkStyle, "🏙️", "Cyberpunk", "Estilo Cyberpunk: futuro sombrio, neon vibrante, atmosfera high-tech.")}
                            {renderStyleCard(ImageStyle.Steampunk, "⚙️", "Steampunk", "Estilo Steampunk: vitoriano com máquinas a vapor, engrenagens e latão.")}
                            {renderStyleCard(ImageStyle.VintagePhoto, "📷", "Foto Antiga", "Estilo de fotografia antiga: tons de sépia, grão de filme, visual nostálgico.")}
                            {renderStyleCard(ImageStyle.Dieselpunk, "⛽️", "Dieselpunk", "Estilo Dieselpunk: estética dos anos 1920-50 com máquinas a diesel e art déco.")}
                            {renderStyleCard(ImageStyle.Biopunk, "🧬", "Biopunk", "Estilo Biopunk: futuro sombrio com engenharia genética e modificações orgânicas.")}
                            {renderStyleCard(ImageStyle.Desertpunk, "🏜️", "Desertpunk", "Estilo Desertpunk: mundo pós-apocalíptico em desertos áridos, com tecnologia de sucata.")}
                            {renderStyleCard(ImageStyle.Solarpunk, "🌿", "Solarpunk", "Estilo Solarpunk: futuro utópico e otimista, com tecnologia e natureza em harmonia.")}
                            {renderStyleCard(ImageStyle.Atompunk, "⚛️", "Atompunk", "Estilo Atompunk: retrofuturismo da Era Atômica (1945-65), carros voadores e otimismo tecnológico.")}
                            {renderStyleCard(ImageStyle.Stonepunk, "🗿", "Stonepunk", "Estilo Stonepunk: cenário pré-histórico com tecnologia feita de materiais primitivos.")}
                            {renderStyleCard(ImageStyle.Retrofuturism, "🛸", "Retrofuturista", "Futuro como imaginado nos anos 50-60: carros voadores e design atômico.")}
                            {renderStyleCard(ImageStyle.Afrofuturism, "🌍", "Afrofuturista", "Futuro tecnológico centrado na cultura da diáspora africana.")}
                            {renderStyleCard(ImageStyle.CassetteFuturism, "💾", "Futuro Cassete", "Futuro visto dos anos 80: tecnologia analógica, CRTs e fitas VHS.")}
                            {renderStyleCard(ImageStyle.Nanopunk, "🔗", "Nanopunk", "Futuro dominado por nanotecnologia, máquinas moleculares.")}
                            {renderStyleCard(ImageStyle.Arcanepunk, "🔮", "Arcanepunk", "Mundo onde magia e tecnologia avançada se fundem.")}
                            {renderStyleCard(ImageStyle.Thicc, "⏳", "Thicc", "Estilo Thicc: celebra corpos voluptuosos e bem definidos, com uma estética sensual e poderosa.")}
                        </div>
                    </CollapsibleSection>
                    <CollapsibleSection title="Ficção" isOpen={isFictionStyleOpen} onToggle={() => setIsFictionStyleOpen(!isFictionStyleOpen)} nested>
                        <div className="functions-grid grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {renderStyleCard(ImageStyle.Anime90s, "📼", "Anime 90s", "Estética de anime dos anos 90, pintura cel.")}
                            {renderStyleCard(ImageStyle.AnimeModern, "✨", "Anime Moderno", "Cores vibrantes, iluminação polida.")}
                            {renderStyleCard(ImageStyle.Chibi, "😊", "Chibi", "Estilo de arte Chibi/Super Deformed: fofo, cabeças grandes, olhos expressivos e cores vibrantes.")}
                            {renderStyleCard(ImageStyle.DragonBall, "🐉", "Dragon Ball", "Estilo de Akira Toriyama: ação, músculos definidos.")}
                            {renderStyleCard(ImageStyle.SailorMoon, "🌙", "Sailor Moon", "Estilo shoujo dos anos 90: elegante, olhos grandes, tons pastel.")}
                            {renderStyleCard(ImageStyle.AttackOnTitan, "🧱", "Shingeki", "Attack on Titan/Shingeki no Kyojin: estilo sombrio, contornos pesados.")}
                            {renderStyleCard(ImageStyle.CthulhuFantasy, "🐙", "Cthulhu", "Estilo de horror cósmico Lovecraftiano: terror, tentáculos e entidades antigas.")}
                            {renderStyleCard(ImageStyle.MedievalFantasy, "🏰", "Medieval", "Estilo de fantasia medieval: cavaleiros, dragões, magia e aventura.")}
                            {renderStyleCard(ImageStyle.DarkFantasy, "💀", "Dark Fantasy", "Estilo de fantasia sombria: mundo cruel, monstros e atmosfera opressora.")}
                            {renderStyleCard(ImageStyle.Simpsons, "🍩", "Simpsons", "Estilo de desenho animado clássico dos Simpsons.")}
                            {renderStyleCard(ImageStyle.Ghibli, "🍃", "Ghibli", "Estética icônica e calorosa do Studio Ghibli.")}
                            {renderStyleCard(ImageStyle.Naruto, "🍥", "Naruto", "Estilo clássico da saga Naruto anime.")}
                            {renderStyleCard(ImageStyle.OnePiece, "👒", "One Piece", "Estilo dinâmico e cômico característico de aventureiros piratas.")}
                            {renderStyleCard(ImageStyle.JujutsuKaisen, "🤞", "Jujutsu", "Estilo de ação moderno estilo Jujutsu Kaisen.")}
                            {renderStyleCard(ImageStyle.OnePunchMan, "👊", "One Punch", "Estilo de desenho One Punch Man com ação limpa e dinâmica.")}
                            {renderStyleCard(ImageStyle.Berserk, "🗡️", "Berserk", "Estética sombria medieval detalhada de Berserk.")}
                            {renderStyleCard(ImageStyle.CowboyBebop, "🎷", "Bebop", "Estética neo-noir de ficção espacial retrô de Cowboy Bebop.")}
                            {renderStyleCard(ImageStyle.Disney, "🏰", "Disney", "Brilho e magia estilizada de contos clássicos animados.")}
                            {renderStyleCard(ImageStyle.Shoujo, "💖", "Shoujo", "Romântico e florido focado em emoções intensas de shoujo.")}
                            {renderStyleCard(ImageStyle.EcchiCartoon, "💋", "Ecchi Cartoon", "Estilo Ecchi Cartoon Ocidental: exagerado, caricatural e vibrante, com um tom humorístico e sugestivo.")}
                            {renderStyleCard(ImageStyle.EcchiAnime, "💃", "Ecchi Anime", "Estilo Ecchi Anime Japonês: moderno, detalhado e sensual, celebrando personagens confiantes e estilizados.")}
                        </div>
                    </CollapsibleSection>
                    <CollapsibleSection title="Games" isOpen={isGamesStyleOpen} onToggle={() => setIsGamesStyleOpen(!isGamesStyleOpen)} nested>
                        <div className="functions-grid grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {renderStyleCard(ImageStyle.PixelDetailed, "👾", "Pixel Art", "Estilo pixel art de 16-bit detalhado.")}
                            {renderStyleCard(ImageStyle.PixelCartoon, "🍄", "Pixel Cartum", "Pixel art fofo de 8 bits.")}
                            {renderStyleCard(ImageStyle.Isometric, "🏢", "Isométrico", "Pixel art com perspectiva isométrica 2.5D.")}
                            {renderStyleCard(ImageStyle.Gameboy, "🎮", "Gameboy", "Estilo retro com a paleta de 4 cores do Gameboy clássico.")}
                            {renderStyleCard(ImageStyle.TopDown, "🗺️", "Top-Down", "Pixel art com visão de cima, estilo RPG clássico.")}
                            {renderStyleCard(ImageStyle.RetroRPG, "📜", "RPG Retrô", "Estilo de JRPG 16-bit da era SNES, com sprites detalhados e mapas em tiles.")}
                            {renderStyleCard(ImageStyle.FightingGame, "🥊", "Luta", "Arte de jogo de luta moderno, com poses de ação dinâmicas e efeitos de energia.")}
                            {renderStyleCard(ImageStyle.SurvivalHorror, "🧟", "Survival Horror", "Cena de survival horror clássico da era PS1, com ângulos de câmera fixos e atmosfera sombria.")}
                            {renderStyleCard(ImageStyle.PS1Aesthetic, "💾", "Estética PS1", "Estilo de um jogo de PlayStation 1: baixa resolução, texturas com warping e modelos 3D low-poly.")}
                            {renderStyleCard(ImageStyle.LowPoly, "🔺", "Low Poly", "Arte Low Poly: visual geométrico e facetado com cores vibrantes e um estilo minimalista.")}
                            {renderStyleCard(ImageStyle.FF7Remake, "🗡️", "FF7 Remake", "Estilo do Final Fantasy VII Remake: hiper-realismo estilizado, iluminação cinematográfica e detalhes extremos.")}
                        </div>
                    </CollapsibleSection>
                    <CollapsibleSection title="Pictóricos" isOpen={isPictorialStyleOpen} onToggle={() => setIsPictorialStyleOpen(!isPictorialStyleOpen)} nested>
                        <div className="functions-grid grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {renderStyleCard(ImageStyle.OldPainting, "🖼️", "Pintura Antiga", "Pintura a óleo clássica em moldura dourada.")}
                            {renderStyleCard(ImageStyle.Watercolor, "💧", "Aquarela", "Lavagens de cores translúcidas de aquarela.")}
                            {renderStyleCard(ImageStyle.Impressionism, "🎨", "Impressionismo", "Estilo Impressionista: pinceladas visíveis, foco na luz.")}
                            {renderStyleCard(ImageStyle.Cubism, "🧊", "Cubismo", "Estilo Cubista: formas geométricas, múltiplas perspectivas.")}
                            {renderStyleCard(ImageStyle.Surrealism, "👁️", "Surrealismo", "Estilo Surrealista: cenas de sonho, ilógicas e misteriosas.")}
                            {renderStyleCard(ImageStyle.PinUp, "💃", "Pin-up", "Estilo Pin-up: sensual, glamoroso e clássico, com um toque provocante.")}
                            {renderStyleCard(ImageStyle.ArtDeco, "🏛️", "Art Déco", "Estilo Art Déco: geométrico, luxuoso e elegante, inspirado nos anos 1920.")}
                            {renderStyleCard(ImageStyle.ArtNouveau, "🌿", "Art Nouveau", "Estilo Art Nouveau: linhas orgânicas e sinuosas, inspiradas na natureza.")}
                            {renderStyleCard(ImageStyle.TarotCard, "🃏", "Carta de Tarô", "Estilo de Carta de Tarô: simbólico, místico, com bordas decorativas.")}
                            {renderStyleCard(ImageStyle.PimpStyle, "💎", "Pimp", "Estilo Pimp anos 70: extravagante, cores vibrantes, luxo exagerado.")}
                            {renderStyleCard(ImageStyle.FanzinePunkArt, "📰", "Zine Punk", "Arte de fanzine punk DIY, colagem, fotocópia.")}
                            {renderStyleCard(ImageStyle.HRGiger, "👽", "H. R. Giger", "Estilo de H. R. Giger: biomecânico, surreal, sombrio e alienígena.")}
                            {renderStyleCard(ImageStyle.Banksy, "🎈", "Banksy", "Estilo de Banksy: estêncil, grafite, sátira política.")}
                            {renderStyleCard(ImageStyle.Basquiat, "👑", "Basquiat", "Estilo de Basquiat: neo-expressionista, com texto e símbolos.")}
                            {renderStyleCard(ImageStyle.ChromaticAberration, "🕷️", "Aranhaverso", "Estilo Aranhaverso: estético de quadrinhos, aberração cromática e energia gráfica, como no filme.")}
                            {renderStyleCard(ImageStyle.ThanatosEros, "💀", "Thanatos Eros", "Estilo Thanatos Eros: surrealismo biomecânico sombrio, fundindo o orgânico e o mecânico, inspirado em H.R. Giger e Scorn.")}
                            {renderStyleCard(ImageStyle.Blasphemous, "🙏", "Blasphemous", "Estilo Blasphemous: arte religiosa barroca sombria e pixelada, com horror bíblico e iconografia gótica, como no jogo.")}
                        </div>
                    </CollapsibleSection>
                </CollapsibleSection>
                <CollapsibleSection title="🎭 Escolha uma Temática" isOpen={isThemeSectionOpen} onToggle={() => setIsThemeSectionOpen(!isThemeSectionOpen)}>
                    <fieldset disabled={isLoading} className="grid grid-cols-3 sm:grid-cols-4 gap-3 disabled:opacity-50">
                        {renderThemeCard(ImageTheme.PirateFantasy, "🏴‍☠️", "Pirata", "Cenário marítimo de fantasia de piratas do século 18.")}
                        {renderThemeCard(ImageTheme.VictorianLondon, "🧐", "Vitoriana", "Londres vitoriana nebulosa e gótica com carruagens.")}
                        {renderThemeCard(ImageTheme.ModernJapan, "🌸", "Japão", "Cena animada contemporânea com estética futurista de Tóquio.")}
                        {renderThemeCard(ImageTheme.UtopianFuture, "🤖", "Futuro", "Futuro utópico limpo com arquitetura avançada de ficção científica.")}
                        {renderThemeCard(ImageTheme.RealisticHeroes, "💥", "Heróis", "Cenário de herói tático realista e combatente do crime.")}
                        {renderThemeCard(ImageTheme.Cyberpunk, "🌃", "Cyberpunk", "Futuro chuvoso neon de alta tecnologia e baixa qualidade de vida.")}
                        {renderThemeCard(ImageTheme.SpaceOpera, "🚀", "Espacial", "Aventura clássica de ficção científica com naves espaciais.")}
                        {renderThemeCard(ImageTheme.MagicalFantasy, "🧙", "Mágico", "Mundo de fantasia encantado inspirado em Ghibli.")}
                        {renderThemeCard(ImageTheme.GothicDark, "👻", "Gótico", "Paisagem retorcida romântica sombria estilo Tim Burton.")}
                    </fieldset>
                </CollapsibleSection>
                <CollapsibleSection title="🔧 Edições Rápidas (Pós-Geração)" isOpen={isQuickEditSectionOpen} onToggle={() => setIsQuickEditSectionOpen(!isQuickEditSectionOpen)}>
                  <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                          <button onClick={onChangePose} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingPose ? <Spinner /> : '🤸 Pose'} </button>
                          <button onClick={onChangeBackground} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingBackground ? <Spinner /> : '🏞️ Cenário'} </button>
                          <button onClick={onChangeCameraAngle} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingAngle ? <Spinner /> : '🔄 Ângulo'} </button>
                          <button onClick={onChangeFace} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingFace ? <Spinner /> : '👤 Rosto'} </button>
                          <button onClick={onChangeLighting} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingLighting ? <Spinner /> : '💡 Iluminação'} </button>
                          <button onClick={onChangeEmotion} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingEmotion ? <Spinner /> : '🎭 Emoção'} </button>
                          <button onClick={onChangeOutfit} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingOutfit ? <Spinner /> : '👕 Figurino'} </button>
                          <button onClick={onChangeHair} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingHair ? <Spinner /> : '💇 Cabelo'} </button>
                          <button onClick={onChangeAccessories} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingAccessories ? <Spinner /> : '💍 Acessórios'} </button>
                          <button onClick={onChangeHat} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingHat ? <Spinner /> : '🎩 Chapéu'} </button>
                          <button onClick={onChangeJewelry} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isChangingJewelry ? <Spinner /> : '💎 Joias'} </button>
                          <button onClick={onGenerateFirearm} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isGeneratingFirearm ? <Spinner /> : '🔫 Arma de Fogo'} </button>
                          <button onClick={onGenerateMeleeWeapon} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isGeneratingMeleeWeapon ? <Spinner /> : '⚔️ Arma Branca'} </button>
                          <button onClick={onGenerateRandomObject} disabled={!generatedImage || isLoading} className="w-full bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isGeneratingRandomObject ? <Spinner /> : '🎲 Objeto Aleatório'} </button>
                      </div>
                  </div>
                </CollapsibleSection>
                <CollapsibleSection title="🔬 Ajuste Fino (Pós-Geração)" isOpen={isFineTunePanelOpen} onToggle={() => setIsFineTunePanelOpen(!isFineTunePanelOpen)}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="adjustmentPrompt" className="block text-sm font-medium text-gray-300 mb-1">Ajuste com prompt de texto:</label>
                            <textarea id="adjustmentPrompt" value={adjustmentPrompt} onChange={(e) => setAdjustmentPrompt(e.target.value)} placeholder="Ex: adicione um chapéu de pirata, faça o cabelo ficar azul..." rows={3} className="w-full p-2.5 bg-[#101014] border border-[#2e2e38] rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-y text-white placeholder-gray-500 text-sm" disabled={!generatedImage || isLoading} />
                            <button onClick={onQuickAdjust} disabled={!generatedImage || isLoading || !adjustmentPrompt.trim()} className="w-full mt-2 bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed"> {isAdjusting ? <Spinner /> : 'Ajustar'} </button>
                        </div>
                    </div>
                </CollapsibleSection>
                <CollapsibleSection title="🧍 Controle Corporal (Pós-Geração)" isOpen={isBodyControlSectionOpen} onToggle={() => setIsBodyControlSectionOpen(!isBodyControlSectionOpen)}>
                    <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                            {(Object.keys(BodyType).filter(k => isNaN(Number(k))) as (keyof typeof BodyType)[]).map(key => (
                                <BodyPresetButton key={key} onClick={() => onChangeBodyTypePreset(BodyType[key])} label={key.replace(/([A-Z])/g, ' $1').trim()} isLoading={isChangingBodyType === BodyType[key]} disabled={!generatedImage || isLoading} />
                            ))}
                        </div>
                        <button onClick={() => setIsGenderPanelOpen(!isGenderPanelOpen)} className="w-full mt-2 bg-gray-700 text-white font-semibold py-2.5 px-2 rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed text-xs" disabled={!generatedImage || isLoading}>Ajuste Fino de Proporções e Gênero</button>
                        {isGenderPanelOpen && (
                            <GenderControlPanel proportions={bodyProportions} onProportionChange={onProportionChange} onAdjustBody={onAdjustBody} isAdjustingBody={isAdjustingBody} onQuickGenderChange={onChangeGender} isChangingGender={isChangingGender} onClose={() => setIsGenderPanelOpen(false)} isLoading={isLoading} />
                        )}
                    </div>
                </CollapsibleSection>
            </>
          )}

          {mode === AppMode.Edit && (
            <div id="editFunctions" className="functions-section border-t border-gray-700/50 pt-4">
                <SectionTitle>🎨 Escolha um Modo de Edição</SectionTitle>
                <div className="grid grid-cols-4 gap-3">
                    <FunctionCard icon="✨" name="Adicionar/Remover" isActive={activeEditFunction === EditFunction.AddRemove} onClick={() => handleEditFunctionClick(EditFunction.AddRemove)} />
                    <FunctionCard icon="🖌️" name="Retocar" isActive={activeEditFunction === EditFunction.Retouch} onClick={() => handleEditFunctionClick(EditFunction.Retouch)} />
                    <FunctionCard icon="🎨" name="Estilo" isActive={activeEditFunction === EditFunction.Style} onClick={() => handleEditFunctionClick(EditFunction.Style)} />
                    <FunctionCard icon="🖼️" name="Unir Imagens" isActive={activeEditFunction === EditFunction.Compose} onClick={() => handleEditFunctionClick(EditFunction.Compose)} />
                </div>
                {showTwoImagesSection ? (
                    <div className="mt-4 grid grid-cols-2 gap-4">
                        <UploadArea id="upload1" onImageUpload={(f) => handleImageUpload(f, 'image1')} previewSrc={uploadedImage1?.base64 || null} mainText="Carregar Imagem 1" subText="Arraste ou clique" />
                        <UploadArea id="upload2" onImageUpload={(f) => handleImageUpload(f, 'image2')} previewSrc={uploadedImage2?.base64 || null} mainText="Carregar Imagem 2" subText="Arraste ou clique" />
                    </div>
                ) : (
                    <div className="mt-4">
                        <UploadArea id="upload" onImageUpload={(f) => handleImageUpload(f, 'image')} previewSrc={uploadedImage?.base64 || null} mainText="Carregar Imagem Base" subText="Arraste ou clique para selecionar" />
                    </div>
                )}
            </div>
          )}

          {mode === AppMode.Video && (
            <>
                <div className="control-section border-t border-gray-700/50 pt-4">
                    <SectionTitle>🎬 Proporção do Vídeo</SectionTitle>
                    <div className="grid grid-cols-2 gap-3">
                        <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="2" y="6.5" width="20" height="11" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="16:9 (Paisagem)" isActive={aspectRatio === '16:9'} onClick={() => setAspectRatio('16:9')} />
                        <FunctionCard icon={<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6"><rect x="6.5" y="2" width="11" height="20" rx="2" stroke="currentColor" strokeWidth="2"></rect></svg>} name="9:16 (Retrato)" isActive={aspectRatio === '9:16'} onClick={() => setAspectRatio('9:16')} />
                    </div>
                </div>
                <div className="border-t border-gray-700/50 pt-4">
                    <SectionTitle>🖼️ Imagem de Origem</SectionTitle>
                    <UploadArea
                        id="videoSource"
                        onImageUpload={(f) => handleImageUpload(f, 'videoSource')}
                        previewSrc={videoSourceImage?.base64 || null}
                        mainText={isUsingGeneratedImageAsSource ? "Usando Imagem Gerada" : "Carregar Imagem de Origem"}
                        subText={isUsingGeneratedImageAsSource ? "Clique para carregar uma imagem diferente" : "A animação começará a partir desta imagem"}
                    />
                    <p className="text-xs text-center text-gray-500 mt-2">A geração de vídeo pode levar alguns minutos. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-red-400 hover:text-red-300 hover:underline">Consulte o faturamento</a>.</p>
                </div>
            </>
          )}
        </div>
      </div>
      
      <div className="flex-shrink-0 p-4 sm:p-6 bg-[#141418] border-t border-[#2a2a34] space-y-3 shadow-[0_-8px_20px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-between gap-2">
            <button onClick={onReroll} disabled={isLoading || !generatedImage} className="flex-1 flex items-center justify-center gap-2 bg-[#1c1c22] text-gray-200 border border-[#2e2e38] font-semibold py-2.5 px-4 rounded-xl hover:bg-[#25252e] hover:border-red-500/40 hover:text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed" title="Gerar uma variação da imagem atual">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                <span>Variação</span>
            </button>
        </div>
        <button
            id="generateButton"
            onClick={onGenerate}
            disabled={isLoading}
            className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center transition-all duration-200 disabled:bg-red-600/40 disabled:cursor-not-allowed text-lg shadow-xl shadow-red-600/30 border border-red-500/50"
        >
            {isLoading ? <Spinner /> : <span>{generateButtonText}</span>}
        </button>
      </div>

      {isEditModalOpen && activeEditButton && (
        <ButtonEditModal
          isOpen={isEditModalOpen}
          buttonKey={activeEditButton.key}
          defaultName={activeEditButton.defaultName}
          defaultDesc={activeEditButton.defaultDesc}
          defaultPrompt={activeEditButton.defaultPrompt}
          currentName={activeEditButton.currentName}
          currentDesc={activeEditButton.currentDesc}
          currentPrompt={activeEditButton.currentPrompt}
          onSave={handleSaveButtonSetting}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  );
};

// Fix: Changed the export from 'App' to the correct component name 'LeftPanel'.
export default LeftPanel;