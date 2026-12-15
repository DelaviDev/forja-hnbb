import React, { useState, useCallback, useEffect } from 'react';
import LeftPanel from './components/LeftPanel';
import RightPanel from './components/RightPanel';
import MobileModal from './components/MobileModal';
import PromptGalleryModal from './components/PromptGalleryModal';
import HistoryColumn from './components/HistoryColumn';
import { AppMode, CreateFunction, EditFunction, ImageStyle, ImageData, BodyProportions, BodyType, ImageTheme, SavedPrompt } from './types';
import { generateImage, editImage, composeImages, enhancePrompt, suggestDetails, changePose, changeBackground, changeCameraAngle, changeFace, applyStyleAndTheme, changeLighting, changeEmotion, changeOutfit, changeGender, changeBodyProportions, changeBodyType, changeHair, changeAccessories, changeHat, changeJewelry, generateVideoFromImage, generateFirearm, generateMeleeWeapon, generateRandomObject } from './services/geminiService';

type ImageAspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

type GenerationParams = {
    prompt: string;
    mode: AppMode;
    activeCreateFunction: CreateFunction;
    selectedStyles: ImageStyle[];
    selectedTheme: ImageTheme | null;
    creativity: number;
    activeEditFunction: EditFunction;
    uploadedImage: ImageData | null;
    uploadedImage1: ImageData | null;
    uploadedImage2: ImageData | null;
    imageAspectRatio: ImageAspectRatio;
    primaryColor: string | null;
    secondaryColor: string | null;
    tertiaryColor: string | null;
    referenceImage: ImageData | null;
};

const MAX_HISTORY_SIZE = 50;


const App: React.FC = () => {
    // Core State
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [history, setHistory] = useState<string[]>([]);
    const generatedImage = history[0] || null;

    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
    
    // Quick Edit Loading States
    const [isGeneratingVideo, setIsGeneratingVideo] = useState<boolean>(false);
    const [isChangingPose, setIsChangingPose] = useState<boolean>(false);
    const [isChangingBackground, setIsChangingBackground] = useState<boolean>(false);
    const [isChangingAngle, setIsChangingAngle] = useState<boolean>(false);
    const [isChangingFace, setIsChangingFace] = useState<boolean>(false);
    const [isApplyingStyleOrTheme, setIsApplyingStyleOrTheme] = useState<boolean>(false);
    const [isChangingLighting, setIsChangingLighting] = useState<boolean>(false);
    const [isChangingEmotion, setIsChangingEmotion] = useState<boolean>(false);
    const [isChangingOutfit, setIsChangingOutfit] = useState<boolean>(false);
    const [isChangingGender, setIsChangingGender] = useState<boolean>(false);
    const [isChangingBodyType, setIsChangingBodyType] = useState<BodyType | null>(null);
    const [isChangingHair, setIsChangingHair] = useState<boolean>(false);
    const [isChangingAccessories, setIsChangingAccessories] = useState<boolean>(false);
    const [isChangingHat, setIsChangingHat] = useState<boolean>(false);
    const [isChangingJewelry, setIsChangingJewelry] = useState<boolean>(false);
    const [isAdjusting, setIsAdjusting] = useState<boolean>(false);
    const [isAdjustingBody, setIsAdjustingBody] = useState<boolean>(false);
    const [adjustmentPrompt, setAdjustmentPrompt] = useState<string>('');
    const [isGeneratingFirearm, setIsGeneratingFirearm] = useState<boolean>(false);
    const [isGeneratingMeleeWeapon, setIsGeneratingMeleeWeapon] = useState<boolean>(false);
    const [isGeneratingRandomObject, setIsGeneratingRandomObject] = useState<boolean>(false);
    const [isSuggestingDetails, setIsSuggestingDetails] = useState<boolean>(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);


    // Mode and Function State
    const [mode, setMode] = useState<AppMode>(AppMode.Create);
    const [activeCreateFunction, setActiveCreateFunction] = useState<CreateFunction>(CreateFunction.Free);
    const [activeEditFunction, setActiveEditFunction] = useState<EditFunction>(EditFunction.AddRemove);
    const [selectedStyles, setSelectedStyles] = useState<ImageStyle[]>([]);
    const [selectedTheme, setSelectedTheme] = useState<ImageTheme | null>(null);
    const [creativity, setCreativity] = useState<number>(3);
    const [bodyProportions, setBodyProportions] = useState<BodyProportions>({
        height: 4, build: 4, muscle: 4, curves: 4,
    });
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [imageAspectRatio, setImageAspectRatio] = useState<ImageAspectRatio>('1:1');
    const [primaryColor, setPrimaryColor] = useState<string | null>(null);
    const [secondaryColor, setSecondaryColor] = useState<string | null>(null);
    const [tertiaryColor, setTertiaryColor] = useState<string | null>(null);
    const [brightness, setBrightness] = useState<number>(0);
    const [contrast, setContrast] = useState<number>(0);
    const [useComplementaryColors, setUseComplementaryColors] = useState<boolean>(false);
    const [saturation, setSaturation] = useState<number>(0);
    const [sepia, setSepia] = useState<number>(0);
    const [hue, setHue] = useState<number>(0);
    const [vignette, setVignette] = useState<number>(0);


    // Image Upload State
    const [uploadedImage, setUploadedImage] = useState<ImageData | null>(null);
    const [uploadedImage1, setUploadedImage1] = useState<ImageData | null>(null);
    const [uploadedImage2, setUploadedImage2] = useState<ImageData | null>(null);
    const [videoSourceImage, setVideoSourceImage] = useState<ImageData | null>(null);
    const [referenceImage, setReferenceImage] = useState<ImageData | null>(null);
    const [showTwoImagesSection, setShowTwoImagesSection] = useState<boolean>(false);
    const [lastGenerationParams, setLastGenerationParams] = useState<GenerationParams | null>(null);

    // UI State
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
    const [galleryPrompts, setGalleryPrompts] = useState<SavedPrompt[]>([]);
    const [isGenderPanelOpen, setIsGenderPanelOpen] = useState<boolean>(false);

    const isBusy = isLoading || isEnhancing || isChangingPose || isChangingBackground || isChangingAngle || isChangingFace || isApplyingStyleOrTheme || isChangingLighting || isChangingEmotion || isChangingOutfit || isAdjusting || isChangingGender || isAdjustingBody || isChangingBodyType !== null || isChangingHair || isChangingAccessories || isChangingHat || isChangingJewelry || isGeneratingVideo || isGeneratingFirearm || isGeneratingMeleeWeapon || isGeneratingRandomObject || isSuggestingDetails;

    useEffect(() => {
        // Automatically set the generated image as the video source when switching to video mode.
        if (mode === AppMode.Video && generatedImage) {
            setVideoSourceImage({ base64: generatedImage, mimeType: 'image/png' });
        }
    }, [mode, generatedImage]);

    const addImageToHistory = (newImage: string) => {
        setHistory(prev => [newImage, ...prev].slice(0, MAX_HISTORY_SIZE));
    };

    // --- Color Calculation Logic ---
    const hexToHsl = (hex: string): [number, number, number] => {
        let r = 0, g = 0, b = 0;
        if (hex.length === 4) {
            r = parseInt(hex[1] + hex[1], 16);
            g = parseInt(hex[2] + hex[2], 16);
            b = parseInt(hex[3] + hex[3], 16);
        } else if (hex.length === 7) {
            r = parseInt(hex.substring(1, 3), 16);
            g = parseInt(hex.substring(3, 5), 16);
            b = parseInt(hex.substring(5, 7), 16);
        }
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0, l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return [h * 360, s, l];
    };
    
    const hslToHex = (h: number, s: number, l: number): string => {
        let r, g, b;
        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p: number, q: number, t: number) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            h /= 360;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }
        const toHex = (x: number) => {
            const hex = Math.round(x * 255).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    };

    const getTriadicColors = (hex: string): [string, string] => {
        const [h, s, l] = hexToHsl(hex);
        const secondaryHue = (h + 120) % 360;
        const tertiaryHue = (h + 240) % 360;
        return [hslToHex(secondaryHue, s, l), hslToHex(tertiaryHue, s, l)];
    };

    useEffect(() => {
        if (useComplementaryColors) {
            if (primaryColor) {
                const [newSecondary, newTertiary] = getTriadicColors(primaryColor);
                setSecondaryColor(newSecondary);
                setTertiaryColor(newTertiary);
            } else {
                setSecondaryColor(null);
                setTertiaryColor(null);
            }
        }
    }, [primaryColor, useComplementaryColors]);
    
    useEffect(() => {
        try {
            const savedPromptsRaw = localStorage.getItem('galleryPrompts');
            
            if (savedPromptsRaw === null) {
                // Key doesn't exist, this is likely the first visit. Set defaults.
                const defaultPrompts: SavedPrompt[] = [
                    { id: 1, title: "Retrato de Personagem", prompt: "Close-up portrait of a character's bust, illustrative style, neutral background, perfect for a descriptive sheet." },
                    { id: 2, title: "Cena de Filme Épica", prompt: "Cinematic shot, wide-angle lens, dramatic lighting, epic movie scene, high detail, 8k." },
                    { id: 3, title: "Cena de Ação Dinâmica", prompt: "Dynamic action scene, character demonstrating power with firearms, muzzle flashes, flying debris, motion blur, intense expression." },
                    { id: 4, title: "Paisagem de Fantasia", prompt: "A serene fantasy landscape at dawn, mystical glowing flora, a majestic castle in the distance, soft morning light." }
                ];
                setGalleryPrompts(defaultPrompts);
                localStorage.setItem('galleryPrompts', JSON.stringify(defaultPrompts));
            } else {
                // Key exists, parse it.
                const savedData = JSON.parse(savedPromptsRaw);
                
                // Migration logic for old string array format
                if (Array.isArray(savedData) && savedData.length > 0 && typeof savedData[0] === 'string') {
                    const migratedPrompts: SavedPrompt[] = savedData.map((p: string, index: number) => ({
                        id: index + 1,
                        title: p.substring(0, 40) + (p.length > 40 ? '...' : '') || `Prompt Salvo #${index + 1}`,
                        prompt: p,
                    }));
                    setGalleryPrompts(migratedPrompts);
                    localStorage.setItem('galleryPrompts', JSON.stringify(migratedPrompts));
                } else if (Array.isArray(savedData)) {
                    // It's the new format or an empty array, just load it.
                    setGalleryPrompts(savedData);
                } else {
                    // Data is malformed but not null. Don't overwrite, start with an empty array.
                    console.warn("Gallery prompts data in localStorage is malformed. Starting with an empty gallery.");
                    setGalleryPrompts([]);
                }
            }
        } catch (error) {
            console.error("Failed to load or parse prompts from localStorage. Starting with an empty gallery.", error);
            // If parsing fails, it's safer to start with an empty list than to delete the key.
            setGalleryPrompts([]);
        }
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (isModalOpen) return; // Don't trigger shortcuts when modal is open
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isModalOpen]);

    const handleSelectPrompt = (selectedPrompt: string) => {
        setPrompt(selectedPrompt);
        setIsGalleryOpen(false);
    };

    const handleSavePrompt = (newPromptData: { title: string; prompt: string }) => {
        if (newPromptData.prompt.trim() && newPromptData.title.trim()) {
            const newId = galleryPrompts.length > 0 ? Math.max(...galleryPrompts.map(p => p.id)) + 1 : 1;
            const newSavedPrompt: SavedPrompt = {
                id: newId,
                title: newPromptData.title,
                prompt: newPromptData.prompt
            };
            const updatedPrompts = [...galleryPrompts, newSavedPrompt];
            setGalleryPrompts(updatedPrompts);
            localStorage.setItem('galleryPrompts', JSON.stringify(updatedPrompts));
        }
    };
    
    const handleSaveCurrentPrompt = () => {
        if (!prompt.trim()) return;
        const defaultTitle = prompt.substring(0, 40) + (prompt.length > 40 ? '...' : '');
        handleSavePrompt({ title: defaultTitle, prompt: prompt.trim() });
    };

    const handleUpdatePrompt = (updatedPrompt: SavedPrompt) => {
        const updatedPrompts = galleryPrompts.map(p => p.id === updatedPrompt.id ? updatedPrompt : p);
        setGalleryPrompts(updatedPrompts);
        localStorage.setItem('galleryPrompts', JSON.stringify(updatedPrompts));
    };

    const handleDeletePrompt = (idToDelete: number) => {
        const updatedPrompts = galleryPrompts.filter(p => p.id !== idToDelete);
        setGalleryPrompts(updatedPrompts);
        localStorage.setItem('galleryPrompts', JSON.stringify(updatedPrompts));
    };
    
    const fileToImageData = (file: File): Promise<ImageData> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                resolve({ base64: reader.result as string, mimeType: file.type });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleImageUpload = async (file: File, target: 'image' | 'image1' | 'image2' | 'videoSource' | 'reference') => {
        try {
            const imageData = await fileToImageData(file);
            if (target === 'image') setUploadedImage(imageData);
            else if (target === 'image1') setUploadedImage1(imageData);
            else if (target === 'image2') setUploadedImage2(imageData);
            else if (target === 'videoSource') setVideoSourceImage(imageData);
            else if (target === 'reference') setReferenceImage(imageData);
        } catch (err) {
            console.error("Error reading file:", err);
            setError("Não foi possível carregar a imagem.");
        }
    };
    
    const validateInputs = (): boolean => {
        if (!prompt.trim()) {
            setError("Por favor, descreva sua ideia.");
            return false;
        }
        if (mode === AppMode.Edit) {
            if(activeEditFunction === EditFunction.Compose) {
                if(!uploadedImage1 || !uploadedImage2) {
                     setError("Por favor, carregue duas imagens para unir.");
                     return false;
                }
            } else if (!uploadedImage) {
                 setError("Por favor, carregue uma imagem para editar.");
                 return false;
            }
        }
        if (mode === AppMode.Video && !videoSourceImage) {
            setError("Por favor, carregue uma imagem para gerar o vídeo.");
            return false;
        }
        return true;
    }

    const handleGenerate = useCallback(async () => {
        setError(null);
        if (!validateInputs()) return;
        
        const currentParams: GenerationParams = { prompt, mode, activeCreateFunction, selectedStyles, selectedTheme, creativity, activeEditFunction, uploadedImage, uploadedImage1, uploadedImage2, imageAspectRatio, primaryColor, secondaryColor, tertiaryColor, referenceImage };

        setBrightness(0);
        setContrast(0);
        setSaturation(0);
        setSepia(0);
        setHue(0);
        setVignette(0);
        setHistory([]);
        setGeneratedVideo(null);
        
        if (mode === AppMode.Video) {
             setIsGeneratingVideo(true);
        } else {
             setIsLoading(true);
        }

        try {
            let result: string | null = null;
            if (mode === AppMode.Create) {
                result = await generateImage(prompt, activeCreateFunction, selectedStyles, selectedTheme, creativity, imageAspectRatio, primaryColor, secondaryColor, tertiaryColor, referenceImage);
                if (result) {
                    addImageToHistory(result);
                    setLastGenerationParams(currentParams);
                }
            } else if (mode === AppMode.Edit) {
                if (activeEditFunction === EditFunction.Compose && uploadedImage1 && uploadedImage2) {
                    result = await composeImages(prompt, uploadedImage1, uploadedImage2);
                } else if (uploadedImage) {
                    result = await editImage(prompt, activeEditFunction, uploadedImage, selectedStyles);
                }
                if (result) {
                    addImageToHistory(result);
                    setLastGenerationParams(currentParams);
                }
            } else if (mode === AppMode.Video && videoSourceImage) {
                result = await generateVideoFromImage(videoSourceImage, prompt, aspectRatio);
                setGeneratedVideo(result);
                setHistory([]);
            }
        } catch (err: any) {
            console.error("API Error:", err);
            setError(`Ocorreu um erro: ${err.message}`);
        } finally {
            setIsLoading(false);
            setIsGeneratingVideo(false);
        }
    }, [prompt, mode, activeCreateFunction, selectedStyles, selectedTheme, creativity, activeEditFunction, uploadedImage, uploadedImage1, uploadedImage2, videoSourceImage, aspectRatio, imageAspectRatio, primaryColor, secondaryColor, tertiaryColor, referenceImage]);
    
    const handleReroll = useCallback(async () => {
        if (!lastGenerationParams) {
            setError("Não há geração anterior para tentar novamente.");
            return;
        }

        setIsLoading(true);
        setBrightness(0);
        setContrast(0);
        setSaturation(0);
        setSepia(0);
        setHue(0);
        setVignette(0);
        setGeneratedVideo(null);
        setError(null);

        try {
            let result: string | null = null;
            const { prompt, mode, activeCreateFunction, selectedStyles, selectedTheme, creativity, activeEditFunction, uploadedImage, uploadedImage1, uploadedImage2, imageAspectRatio, primaryColor, secondaryColor, tertiaryColor, referenceImage } = lastGenerationParams;

            if (mode === AppMode.Create) {
                result = await generateImage(prompt, activeCreateFunction, selectedStyles, selectedTheme, creativity, imageAspectRatio, primaryColor, secondaryColor, tertiaryColor, referenceImage);
            } else { // Edit Mode
                if (activeEditFunction === EditFunction.Compose && uploadedImage1 && uploadedImage2) {
                    result = await composeImages(prompt, uploadedImage1, uploadedImage2);
                } else if (uploadedImage) {
                    result = await editImage(prompt, activeEditFunction, uploadedImage, selectedStyles);
                }
            }
            if (result) {
                addImageToHistory(result);
            }
        } catch (err: any)
{
            console.error("API Error on Reroll:", err);
            setError(`Ocorreu um erro ao tentar novamente: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [lastGenerationParams]);

    const handleEnhancePrompt = useCallback(async () => {
        if (!prompt.trim()) return;
    
        setIsEnhancing(true);
        setError(null);
        try {
            const enhanced = await enhancePrompt(prompt, selectedStyles, selectedTheme, creativity, primaryColor, secondaryColor, tertiaryColor);
            setPrompt(enhanced);
        } catch (err: any) {
            console.error("Enhancement Error:", err);
            setError(`Falha ao otimizar o prompt: ${err.message}`);
        } finally {
            setIsEnhancing(false);
        }
    }, [prompt, selectedStyles, selectedTheme, creativity, primaryColor, secondaryColor, tertiaryColor]);

    const handleSuggestDetails = useCallback(async () => {
        if (selectedStyles.length === 0 && !selectedTheme) {
            setError("Selecione ao menos um estilo ou tema para receber sugestões.");
            return;
        }
        setIsSuggestingDetails(true);
        setError(null);
        setSuggestions([]); // Clear previous suggestions
        try {
            const result = await suggestDetails(selectedStyles, selectedTheme);
            setSuggestions(result);
        } catch (err: any) {
            console.error("Suggestion Error:", err);
            setError(`Falha ao obter sugestões: ${err.message}`);
        } finally {
            setIsSuggestingDetails(false);
        }
    }, [selectedStyles, selectedTheme]);

    const handleQuickEdit = useCallback(async (
        editFunction: (image: ImageData, prompt: string, creativity: number) => Promise<string>, 
        setLoadingState: (loading: boolean) => void,
        errorMessage: string
    ) => {
        if (!generatedImage) {
            setError("Gere uma imagem primeiro para poder editá-la.");
            return;
        }
        setError(null);
        setLoadingState(true);
        const originalPrompt = lastGenerationParams?.prompt || prompt;

        try {
            const result = await editFunction({ base64: generatedImage, mimeType: 'image/png' }, originalPrompt, creativity);
            addImageToHistory(result);
        } catch (err: any) {
            console.error(`API Error on ${errorMessage}:`, err);
            setError(`Ocorreu um erro ao ${errorMessage}: ${err.message}`);
        } finally {
            setLoadingState(false);
        }
    }, [generatedImage, prompt, lastGenerationParams, creativity]);

    const handleChangePose = () => handleQuickEdit(changePose, setIsChangingPose, 'mudar a pose');
    const handleChangeBackground = () => handleQuickEdit(changeBackground, setIsChangingBackground, 'mudar o cenário');
    const handleChangeCameraAngle = () => handleQuickEdit(changeCameraAngle, setIsChangingAngle, 'mudar o ângulo');
    const handleChangeFace = () => handleQuickEdit(changeFace, setIsChangingFace, 'trocar o rosto');
    const handleChangeLighting = () => handleQuickEdit(changeLighting, setIsChangingLighting, 'trocar a iluminação');
    const handleChangeEmotion = () => handleQuickEdit(changeEmotion, setIsChangingEmotion, 'trocar a emoção');
    const handleChangeOutfit = () => handleQuickEdit(changeOutfit, setIsChangingOutfit, 'trocar o figurino');
    const handleChangeGender = () => handleQuickEdit(changeGender, setIsChangingGender, 'mudar o gênero');

    const handleApplyStyleOrTheme = useCallback(async () => {
        if (!generatedImage) {
            setError("Gere uma imagem primeiro para poder aplicar um estilo ou tema.");
            return;
        }
        if (selectedStyles.length === 0 && !selectedTheme) {
            setError("Selecione um estilo ou tema no painel para aplicar.");
            return;
        }
        setError(null);
        setIsApplyingStyleOrTheme(true);
        const originalPrompt = lastGenerationParams?.prompt || prompt;

        try {
            const result = await applyStyleAndTheme({ base64: generatedImage, mimeType: 'image/png' }, selectedStyles, selectedTheme, originalPrompt, creativity);
            addImageToHistory(result);
        } catch (err: any) {
            console.error("API Error on Apply Style/Theme:", err);
            setError(`Ocorreu um erro ao aplicar o estilo/tema: ${err.message}`);
        } finally {
            setIsApplyingStyleOrTheme(false);
        }
    }, [generatedImage, prompt, lastGenerationParams, selectedStyles, selectedTheme, creativity]);

    const handleChangeBodyTypePreset = useCallback(async (bodyType: BodyType) => {
        if (!generatedImage) {
            setError("Gere uma imagem primeiro para poder mudar o tipo de corpo.");
            return;
        }
        setError(null);
        setIsChangingBodyType(bodyType);
        const originalPrompt = lastGenerationParams?.prompt || prompt;
    
        try {
            const result = await changeBodyType({ base64: generatedImage, mimeType: 'image/png' }, originalPrompt, bodyType);
            addImageToHistory(result);
        } catch (err: any) {
            console.error(`API Error on Change Body Type (${BodyType[bodyType]}):`, err);
            setError(`Ocorreu um erro ao mudar o tipo de corpo: ${err.message}`);
        } finally {
            setIsChangingBodyType(null);
        }
    }, [generatedImage, prompt, lastGenerationParams]);
    
    const createSimpleQuickEdit = (editFunc: (image: ImageData, prompt: string) => Promise<string>, setLoading: (isLoading: boolean) => void, errorMsg: string) => async () => {
        if (!generatedImage) {
            setError("Gere uma imagem primeiro.");
            return;
        }
        setError(null);
        setLoading(true);
        const originalPrompt = lastGenerationParams?.prompt || prompt;
        try {
            const result = await editFunc({ base64: generatedImage, mimeType: 'image/png' }, originalPrompt);
            addImageToHistory(result);
        } catch (err: any) {
            console.error(`API Error on ${errorMsg}:`, err);
            setError(`Ocorreu um erro ao ${errorMsg}: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };
    
    const handleChangeHair = createSimpleQuickEdit(changeHair, setIsChangingHair, "mudar o cabelo");
    const handleChangeAccessories = createSimpleQuickEdit(changeAccessories, setIsChangingAccessories, "adicionar acessórios");
    const handleChangeHat = createSimpleQuickEdit(changeHat, setIsChangingHat, "adicionar um chapéu");
    const handleChangeJewelry = createSimpleQuickEdit(changeJewelry, setIsChangingJewelry, "adicionar jóias");
    const handleGenerateFirearm = createSimpleQuickEdit(generateFirearm, setIsGeneratingFirearm, "gerar arma de fogo");
    const handleGenerateMeleeWeapon = createSimpleQuickEdit(generateMeleeWeapon, setIsGeneratingMeleeWeapon, "gerar arma branca");
    const handleGenerateRandomObject = createSimpleQuickEdit(generateRandomObject, setIsGeneratingRandomObject, "gerar objeto aleatório");

    const handleQuickAdjust = useCallback(async () => {
        if (!generatedImage) {
            setError("Gere uma imagem primeiro para poder fazer um ajuste.");
            return;
        }
        if (!adjustmentPrompt.trim()) {
            setError("Descreva o ajuste que você quer fazer.");
            return;
        }
        setError(null);
        setIsAdjusting(true);

        try {
            const result = await editImage(adjustmentPrompt, EditFunction.AddRemove, { base64: generatedImage, mimeType: 'image/png' }, []);
            addImageToHistory(result);
            setAdjustmentPrompt(''); // Clear input on success
        } catch (err: any) {
            console.error("API Error on Quick Adjust:", err);
            setError(`Ocorreu um erro ao fazer o ajuste: ${err.message}`);
        } finally {
            setIsAdjusting(false);
        }
    }, [generatedImage, adjustmentPrompt]);

    const handleProportionChange = (proportion: keyof BodyProportions, value: number) => {
        setBodyProportions(prev => ({ ...prev, [proportion]: value }));
    };

    const handleAdjustBody = useCallback(async () => {
        if (!generatedImage) {
            setError("Gere uma imagem primeiro para poder ajustar o corpo.");
            return;
        }
        setError(null);
        setIsAdjustingBody(true);
        const originalPrompt = lastGenerationParams?.prompt || prompt;

        try {
            const result = await changeBodyProportions({ base64: generatedImage, mimeType: 'image/png' }, originalPrompt, bodyProportions);
            addImageToHistory(result);
        } catch (err: any) {
            console.error("API Error on Adjust Body:", err);
            setError(`Ocorreu um erro ao ajustar as proporções: ${err.message}`);
        } finally {
            setIsAdjustingBody(false);
        }
    }, [generatedImage, prompt, lastGenerationParams, bodyProportions]);

    const downloadImage = () => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.href = generatedImage;
        link.download = `ai_studio_art_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const editCurrentImage = () => {
        if (!generatedImage) return;
        setMode(AppMode.Edit);
        setActiveEditFunction(EditFunction.AddRemove);
        setShowTwoImagesSection(false);
        setUploadedImage({base64: generatedImage, mimeType: 'image/png'});
        setIsModalOpen(false);
    };
    
    const handleNewImage = () => {
        setHistory([]);
        setGeneratedVideo(null);
        setPrompt('');
        setMode(AppMode.Create);
        setSelectedStyles([]);
        setSelectedTheme(null);
        setPrimaryColor(null);
        setSecondaryColor(null);
        setTertiaryColor(null);
        setUploadedImage(null);
        setUploadedImage1(null);
        setUploadedImage2(null);
        setVideoSourceImage(null);
        setReferenceImage(null);
        setShowTwoImagesSection(false);
        setLastGenerationParams(null);
        setIsModalOpen(false); // Close modal if open
        setBrightness(0);
        setContrast(0);
        setSaturation(0);
        setSepia(0);
        setHue(0);
        setVignette(0);
    };

    const handleSelectHistoryItem = (selectedIndex: number) => {
        setHistory(prev => {
            const newHistory = [...prev];
            const currentImage = newHistory[0];
            const selectedImage = newHistory[selectedIndex + 1];

            // Swap them
            newHistory[0] = selectedImage;
            newHistory[selectedIndex + 1] = currentImage;
            
            return newHistory;
        });
    };
    
    return (
        <div className="w-full min-h-screen bg-[#0a0a0c] text-gray-100 flex flex-col-reverse lg:flex-row selection:bg-red-600 selection:text-white">
            {error && (
                <div 
                    className="absolute top-4 right-4 bg-[#181012] border border-red-600/80 text-white p-4 rounded-xl shadow-2xl shadow-red-950/60 z-[100] max-w-md animate-fade-in backdrop-blur-md"
                >
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <svg className="h-6 w-6 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-base font-bold text-red-400">Ocorreu um Erro</h3>
                            <div className="mt-1 text-sm text-gray-300">
                                <p>{error}</p>
                            </div>
                            {!isApiUnavailable && (
                                <div className="mt-3">
                                    <button 
                                        onClick={() => setError(null)} 
                                        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded-lg text-xs transition-colors shadow-md"
                                    >
                                        Fechar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            <LeftPanel
                prompt={prompt} setPrompt={setPrompt}
                mode={mode} setMode={setMode}
                activeCreateFunction={activeCreateFunction} setActiveCreateFunction={setActiveCreateFunction}
                activeEditFunction={activeEditFunction} setActiveEditFunction={setActiveEditFunction}
                selectedStyles={selectedStyles} setSelectedStyles={setSelectedStyles}
                selectedTheme={selectedTheme} setSelectedTheme={setSelectedTheme}
                creativity={creativity} setCreativity={setCreativity}
                uploadedImage={uploadedImage} uploadedImage1={uploadedImage1} uploadedImage2={uploadedImage2}
                handleImageUpload={handleImageUpload}
                onGenerate={handleGenerate}
                isLoading={isBusy}
                isEnhancing={isEnhancing}
                onEnhancePrompt={handleEnhancePrompt}
                showTwoImagesSection={showTwoImagesSection} setShowTwoImagesSection={setShowTwoImagesSection}
                generatedImage={generatedImage}
                isChangingPose={isChangingPose}
                isChangingBackground={isChangingBackground}
                onChangePose={handleChangePose}
                onChangeBackground={handleChangeBackground}
                isChangingAngle={isChangingAngle}
                onChangeCameraAngle={handleChangeCameraAngle}
                isChangingFace={isChangingFace}
                onChangeFace={handleChangeFace}
                isApplyingStyleOrTheme={isApplyingStyleOrTheme}
                onApplyStyleOrTheme={handleApplyStyleOrTheme}
                isChangingLighting={isChangingLighting}
                onChangeLighting={handleChangeLighting}
                isChangingEmotion={isChangingEmotion}
                onChangeEmotion={handleChangeEmotion}
                isChangingOutfit={isChangingOutfit}
                onChangeOutfit={handleChangeOutfit}
                isChangingGender={isChangingGender}
                onChangeGender={handleChangeGender}
                isChangingBodyType={isChangingBodyType}
                onChangeBodyTypePreset={handleChangeBodyTypePreset}
                isChangingHair={isChangingHair}
                onChangeHair={handleChangeHair}
                isChangingAccessories={isChangingAccessories}
                onChangeAccessories={handleChangeAccessories}
                isChangingHat={isChangingHat}
                onChangeHat={handleChangeHat}
                isChangingJewelry={isChangingJewelry}
                onChangeJewelry={handleChangeJewelry}
                isGeneratingFirearm={isGeneratingFirearm}
                onGenerateFirearm={handleGenerateFirearm}
                isGeneratingMeleeWeapon={isGeneratingMeleeWeapon}
                onGenerateMeleeWeapon={handleGenerateMeleeWeapon}
                isGeneratingRandomObject={isGeneratingRandomObject}
                onGenerateRandomObject={handleGenerateRandomObject}
                onOpenGallery={() => setIsGalleryOpen(true)}
                onSavePrompt={handleSaveCurrentPrompt}
                adjustmentPrompt={adjustmentPrompt}
                setAdjustmentPrompt={setAdjustmentPrompt}
                isAdjusting={isAdjusting}
                onQuickAdjust={handleQuickAdjust}
                onReroll={handleReroll}
                isGenderPanelOpen={isGenderPanelOpen}
                setIsGenderPanelOpen={setIsGenderPanelOpen}
                bodyProportions={bodyProportions}
                onProportionChange={handleProportionChange}
                onAdjustBody={handleAdjustBody}
                isAdjustingBody={isAdjustingBody}
                isGeneratingVideo={isGeneratingVideo}
                videoSourceImage={videoSourceImage}
                aspectRatio={aspectRatio}
                setAspectRatio={setAspectRatio}
                imageAspectRatio={imageAspectRatio}
                setImageAspectRatio={setImageAspectRatio}
                primaryColor={primaryColor}
                setPrimaryColor={setPrimaryColor}
                secondaryColor={secondaryColor}
                setSecondaryColor={setSecondaryColor}
                tertiaryColor={tertiaryColor}
                setTertiaryColor={setTertiaryColor}
                galleryPrompts={galleryPrompts}
                brightness={brightness}
                setBrightness={setBrightness}
                contrast={contrast}
                setContrast={setContrast}
                useComplementaryColors={useComplementaryColors}
                setUseComplementaryColors={setUseComplementaryColors}
                saturation={saturation}
                setSaturation={setSaturation}
                sepia={sepia}
                setSepia={setSepia}
                hue={hue}
                setHue={setHue}
                vignette={vignette}
                setVignette={setVignette}
                isSuggestingDetails={isSuggestingDetails}
                onSuggestDetails={handleSuggestDetails}
                suggestions={suggestions}
                setSuggestions={setSuggestions}
                referenceImage={referenceImage}
                setReferenceImage={setReferenceImage}
            />
            <div className="flex-1 flex overflow-hidden">
                <RightPanel
                    isLoading={isLoading}
                    isGeneratingVideo={isGeneratingVideo}
                    generatedImage={generatedImage}
                    generatedVideo={generatedVideo}
                    editCurrentImage={editCurrentImage}
                    downloadImage={downloadImage}
                    openModal={() => setIsModalOpen(true)}
                    rerollImage={handleReroll}
                    newImage={handleNewImage}
                    brightness={brightness}
                    contrast={contrast}
                    saturation={saturation}
                    sepia={sepia}
                    hue={hue}
                    vignette={vignette}
                />
                <HistoryColumn 
                    historyImages={history.slice(1)}
                    onSelect={handleSelectHistoryItem}
                />
            </div>
            <MobileModal 
                isOpen={isModalOpen}
                imageSrc={generatedImage}
                onClose={() => setIsModalOpen(false)}
                onEdit={editCurrentImage}
                onDownload={downloadImage}
                onReroll={handleReroll}
                onNewImage={handleNewImage}
                brightness={brightness}
                contrast={contrast}
                saturation={saturation}
                sepia={sepia}
                hue={hue}
                vignette={vignette}
            />
            <PromptGalleryModal
                isOpen={isGalleryOpen}
                prompts={galleryPrompts}
                onClose={() => setIsGalleryOpen(false)}
                onSelect={handleSelectPrompt}
                onSave={handleSavePrompt}
                onUpdate={handleUpdatePrompt}
                onDelete={handleDeletePrompt}
            />
        </div>
    );
};

export default App;