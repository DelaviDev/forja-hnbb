import React, { useState, useRef } from 'react';
import Spinner from './Spinner';
import {
  CharacterSheetModal,
  BLANK_CHARACTER_SHEET_TEMPLATE,
  NOTION_AI_PROMPT_TEMPLATE,
  SAMPLE_CHARACTER_SHEET
} from './CharacterSheetModal';

interface RPGImportSectionProps {
  onImportSuccess: (data: {
    prompt: string;
    primaryColor: string | null;
    secondaryColor: string | null;
    tertiaryColor: string | null;
    height: number;
    build: number;
    muscle: number;
    curves: number;
  }) => void;
  isLoading: boolean;
}

// Extensive color map for RPG visual themes
const COLOR_MAP: Record<string, string> = {
  azul: '#3B82F6',
  blue: '#3B82F6',
  safira: '#1E3A8A',
  celeste: '#38BDF8',
  vermelho: '#EF4444',
  red: '#EF4444',
  carmesim: '#B91C1C',
  rubi: '#DC2626',
  verde: '#10B981',
  green: '#10B981',
  esmeralda: '#059669',
  musgo: '#15803D',
  amarelo: '#F59E0B',
  yellow: '#F59E0B',
  dourado: '#D97706',
  ouro: '#D97706',
  gold: '#D97706',
  preto: '#111827',
  black: '#111827',
  ebano: '#0F172A',
  branco: '#F9FAFB',
  white: '#F9FAFB',
  prateado: '#9CA3AF',
  prata: '#9CA3AF',
  silver: '#9CA3AF',
  roxo: '#8B5CF6',
  purple: '#8B5CF6',
  violeta: '#7C3AED',
  violet: '#7C3AED',
  rosa: '#EC4899',
  pink: '#EC4899',
  laranja: '#F97316',
  orange: '#F97316',
  cinza: '#6B7280',
  gray: '#6B7280',
  marrom: '#78350F',
  brown: '#78350F',
  turquesa: '#06B6D4',
  turquoise: '#06B6D4',
  ciano: '#06B6D4',
  cyan: '#06B6D4',
};

// Deep Search utility to scan all nested objects for potential values
function findDeepValue(obj: any, keys: string[]): any {
  if (!obj || typeof obj !== 'object') return undefined;

  // 1. Direct match on current level
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
    const lowerK = k.toLowerCase();
    const foundKey = Object.keys(obj).find(key => key.toLowerCase() === lowerK);
    if (foundKey && obj[foundKey] !== undefined && obj[foundKey] !== null && obj[foundKey] !== '') {
      return obj[foundKey];
    }
  }

  // 2. Recursive search down nested objects
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const result = findDeepValue(value, keys);
      if (result !== undefined && result !== null && result !== '') return result;
    }
  }

  return undefined;
}

// Heavy utility to flatten any nested lists/arrays (inventory, weapons, spells) to text arrays
function extractListFromAnywhere(obj: any, keys: string[]): string[] {
  const result: string[] = [];
  if (!obj || typeof obj !== 'object') return result;

  const addValue = (val: any) => {
    if (typeof val === 'string' && val.trim().length > 0) {
      result.push(val.trim());
    } else if (typeof val === 'number') {
      result.push(String(val));
    } else if (typeof val === 'object' && val !== null) {
      const nameVal = findDeepValue(val, ['nome', 'name', 'item', 'label', 'titulo', 'title', 'id', 'arma', 'equipamento', 'habilidade']);
      if (typeof nameVal === 'string' && nameVal.trim().length > 0) {
        const desc = findDeepValue(val, ['descricao', 'detalhes', 'efeito']);
        const descText = typeof desc === 'string' && desc.trim().length > 0 ? ` (${desc.trim()})` : '';
        result.push(`${nameVal.trim()}${descText}`);
      }
    }
  };

  // 1. Check direct arrays matching current keys
  for (const k of keys) {
    const arr = obj[k] || findDeepValue(obj, [k]);
    if (Array.isArray(arr)) {
      arr.forEach(addValue);
    } else if (arr && typeof arr === 'object') {
      Object.values(arr).forEach(addValue);
    } else if (typeof arr === 'string' && arr.trim().length > 0) {
      result.push(...arr.split(',').map((s: string) => s.trim()).filter(Boolean));
    }
  }

  // 2. Recursive check down if array is not found easily
  if (result.length === 0) {
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val && typeof val === 'object') {
        const recursiveResult = extractListFromAnywhere(val, keys);
        if (recursiveResult.length > 0) {
          result.push(...recursiveResult);
        }
      }
    }
  }

  return Array.from(new Set(result));
}

export const RPGImportSection: React.FC<RPGImportSectionProps> = ({ onImportSuccess, isLoading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedQuickPrompt, setCopiedQuickPrompt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States to hold currently loaded character stats preview for high visual fidelity feedback
  const [loadedCharacter, setLoadedCharacter] = useState<{
    name: string;
    title?: string;
    race?: string;
    class?: string;
    level?: string | number;
    gender?: string;
    age?: string | number;
    attributes: Array<{ name: string; value: number }>;
    appearance?: string;
    weapons: string[];
    spells: string[];
    clothing: string[];
    colors: { primary?: string; secondary?: string; tertiary?: string };
    proportions: { height: number; build: number; muscle: number; curves: number };
  } | null>(null);

  const processJson = (jsonInput: string | object) => {
    try {
      let parsed: any;
      if (typeof jsonInput === 'string') {
        // Strip markdown code fences if present from LLMs/Notion AI (```json ... ```)
        let cleaned = jsonInput.trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        }
        parsed = JSON.parse(cleaned);
      } else {
        parsed = jsonInput;
      }

      // 1. Basic Character Info crawling (safe deep finder)
      const name = findDeepValue(parsed, ['nome', 'name', 'characterName', 'nomePersonagem']) || 'Herói Estilo RPG';
      const title = findDeepValue(parsed, ['titulo', 'title', 'alcunha', 'epiteto', 'nickname']);
      const race = findDeepValue(parsed, ['raca', 'race', 'ancestria', 'ancestry', 'especie', 'species', 'breed']);
      const className = findDeepValue(parsed, ['classe', 'class', 'trilha', 'path', 'filiacao', 'profession', 'job']);
      const gender = findDeepValue(parsed, ['genero', 'gender', 'sexo', 'sex']);
      const age = findDeepValue(parsed, ['idade', 'age', 'tempoVida']);
      const level = findDeepValue(parsed, ['nivel', 'level', 'lvl', 'levelVal', 'experiencia']);

      // 2. Visual descriptors crawling
      const appearance = findDeepValue(parsed, [
        'descricao_geral', 'aparencia', 'appearance', 'features', 'detalhes',
        'caracteristicas', 'visual', 'description', 'descricao'
      ]);
      const hair = findDeepValue(parsed, ['cabelo', 'hair', 'estiloCabelo', 'hairColor', 'hair_style', 'corCabelo']);
      const eyes = findDeepValue(parsed, ['olhos', 'eyes', 'corOlhos', 'eyeColor', 'cor_olhos']);
      const skin = findDeepValue(parsed, ['pele', 'skin', 'corPele', 'skinTone', 'cor_pele']);
      const heightVal = findDeepValue(parsed, ['altura', 'height', 'tamanho', 'size', 'height_val']);
      const weightVal = findDeepValue(parsed, ['peso', 'weight', 'porte', 'weight_val']);
      const buildVal = findDeepValue(parsed, ['porte_fisico', 'porte', 'body_build', 'physique']);
      const scarsMarks = findDeepValue(parsed, [
        'marcas_cicatrizes_tatuagens', 'cicatrizes', 'tatuagens', 'marcas',
        'scars', 'tattoos', 'runas_corporais'
      ]);
      const expression = findDeepValue(parsed, ['expressao_facial', 'expressao', 'facial_expression', 'postura', 'pose']);

      // 3. Equipment & Items Heavy Extraction
      const clothing = extractListFromAnywhere(parsed, [
        'traje_principal', 'capa_e_adornos', 'vestuario', 'clothing', 'armadura',
        'armor', 'vestimenta', 'equipamento', 'equipment', 'gear', 'trajes', 'clothes', 'vestes'
      ]);
      const weapons = extractListFromAnywhere(parsed, [
        'armas', 'weapons', 'weapons_list', 'attacks', 'inventario_armas',
        'combat_items', 'combate', 'laminas'
      ]);
      const items = extractListFromAnywhere(parsed, [
        'itens_visiveis_acessorios', 'inventario', 'inventory', 'itens', 'items',
        'equipamentos', 'bag', 'backpack', 'mochila', 'acessorios', 'adornos'
      ]);
      const spells = extractListFromAnywhere(parsed, [
        'efeitos_visuais_ativos', 'habilidades_notaveis', 'magias', 'spells',
        'spellbook', 'poderes', 'powers', 'abilities', 'talents', 'talentos',
        'skills', 'pericias', 'habilidades', 'auras'
      ]);

      // Filter general items list to avoid duplication of already identified weapons and clothing
      const cleanedItems = items.filter(item => 
        !weapons.some(w => w.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(w.toLowerCase())) &&
        !clothing.some(c => c.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(c.toLowerCase()))
      );

      // 4. Color Parsing & Mapping
      const colorsObj = findDeepValue(parsed, ['paleta_de_cores', 'cores', 'colors', 'paleta', 'palette', 'tema_cores']) || {};
      let pColor: string | null = null;
      let sColor: string | null = null;
      let tColor: string | null = null;

      const resolveColor = (colorVal: any): string | null => {
        if (!colorVal || typeof colorVal !== 'string') return null;
        const trimmed = colorVal.trim().toLowerCase();
        // Extract hex from string if enclosed, e.g. "#1E3A8A (ou Azul Safira)"
        const hexMatch = trimmed.match(/#[0-9a-f]{6}|#[0-9a-f]{3}/i);
        if (hexMatch) return hexMatch[0];
        
        // Match color name keywords
        for (const [key, hex] of Object.entries(COLOR_MAP)) {
          if (trimmed.includes(key)) return hex;
        }
        return null;
      };

      if (typeof colorsObj === 'object' && colorsObj !== null) {
        const prim = colorsObj.primaria || colorsObj.primary || colorsObj.principal || colorsObj.cor1 || colorsObj.background;
        const sec = colorsObj.secundaria || colorsObj.secondary || colorsObj.cor2 || colorsObj.accent;
        const tert = colorsObj.terciaria || colorsObj.tertiary || colorsObj.cor3 || colorsObj.highlight;
        pColor = resolveColor(prim);
        sColor = resolveColor(sec);
        tColor = resolveColor(tert);
      } else if (typeof colorsObj === 'string') {
        const list = colorsObj.split(',').map((c: string) => c.trim());
        if (list[0]) pColor = resolveColor(list[0]);
        if (list[1]) sColor = resolveColor(list[1]);
        if (list[2]) tColor = resolveColor(list[2]);
      }

      // Fallback colors from physical descriptions (cabelo/olhos/pele)
      if (!pColor && hair) pColor = resolveColor(hair);
      if (!sColor && eyes) sColor = resolveColor(eyes);
      if (!tColor && skin) tColor = resolveColor(skin);

      // 5. Intelligent Attributes Scanning & Calibrations
      let heightSlider = 4;
      let buildSlider = 4;
      let muscleSlider = 4;
      let curvesSlider = 4;

      const attributesParent = findDeepValue(parsed, ['atributos', 'attributes', 'status', 'characteristics', 'ficha', 'attributes_list']) || parsed;
      const getAttr = (keys: string[]): number | null => {
        if (!attributesParent || typeof attributesParent !== 'object') return null;
        for (const k of keys) {
          const val = attributesParent[k];
          if (typeof val === 'number') return val;
          if (typeof val === 'string' && !isNaN(parseInt(val, 10))) return parseInt(val, 10);
          if (val && typeof val === 'object' && typeof val.valor === 'number') return val.valor;
          if (val && typeof val === 'object' && typeof val.value === 'number') return val.value;
          if (val && typeof val === 'object' && typeof val.total === 'number') return val.total;
          
          const lowerK = k.toLowerCase();
          const fKey = Object.keys(attributesParent).find(key => key.toLowerCase() === lowerK);
          if (fKey) {
            const foundVal = attributesParent[fKey];
            if (typeof foundVal === 'number') return foundVal;
            if (typeof foundVal === 'string' && !isNaN(parseInt(foundVal, 10))) return parseInt(foundVal, 10);
            if (foundVal && typeof foundVal === 'object' && typeof foundVal.valor === 'number') return foundVal.valor;
            if (foundVal && typeof foundVal === 'object' && typeof foundVal.value === 'number') return foundVal.value;
          }
        }
        return null;
      };

      const strength = getAttr(['forca', 'strength', 'str', 'for', 'strength_val']);
      const constitution = getAttr(['constituicao', 'constitution', 'con', 'constitution_val']);
      const dexterity = getAttr(['destreza', 'dexterity', 'dex', 'des', 'dexterity_val']);
      const charisma = getAttr(['carisma', 'charisma', 'cha', 'car', 'charisma_val']);
      const wisdom = getAttr(['sabedoria', 'wisdom', 'wis', 'sab', 'wisdom_val']);
      const intelligence = getAttr(['inteligencia', 'intelligence', 'int', 'int_val']);

      // Muscle Mapping
      if (strength !== null) {
        if (strength >= 18) muscleSlider = 7;
        else if (strength >= 15) muscleSlider = 6;
        else if (strength >= 12) muscleSlider = 5;
        else if (strength >= 9) muscleSlider = 4;
        else if (strength >= 7) muscleSlider = 3;
        else if (strength >= 5) muscleSlider = 2;
        else muscleSlider = 1;
      }

      // Build Mapping
      if (constitution !== null) {
        const buildRef = strength !== null ? (strength + constitution) / 2 : constitution;
        if (buildRef >= 18) buildSlider = 7;
        else if (buildRef >= 15) buildSlider = 6;
        else if (buildRef >= 12) buildSlider = 5;
        else if (buildRef >= 10) buildSlider = 4;
        else if (buildRef >= 8) buildSlider = 3;
        else if (buildRef >= 6) buildSlider = 2;
        else buildSlider = 1;
      }

      if (buildVal && typeof buildVal === 'string') {
        const bLower = buildVal.toLowerCase();
        if (bLower.includes('robusto') || bLower.includes('pesado') || bLower.includes('massivo')) buildSlider = Math.max(buildSlider, 6);
        if (bLower.includes('musculoso')) muscleSlider = Math.max(muscleSlider, 6);
        if (bLower.includes('esguio') || bLower.includes('magro') || bLower.includes('gracioso')) buildSlider = Math.min(buildSlider, 3);
      }

      // Height Logic
      if (heightVal !== undefined) {
        const heightStr = String(heightVal).toLowerCase();
        if (heightStr.includes('anão') || heightStr.includes('dwarf') || heightStr.includes('halfling') || heightStr.includes('pequenino') || heightStr.includes('gnomo') || heightStr.includes('gnome') || heightStr.includes('hobbit') || heightStr.includes('pequeno')) {
          heightSlider = 2;
        } else if (heightStr.includes('gigante') || heightStr.includes('giant') || heightStr.includes('goliath') || heightStr.includes('golias') || heightStr.includes('orc') || heightStr.includes('ogre')) {
          heightSlider = 6;
        } else {
          const numValue = parseFloat(heightStr.replace(/[^\d.]/g, ''));
          if (numValue > 1.95 || numValue > 195) heightSlider = 6;
          else if (numValue > 1.83 || numValue > 183) heightSlider = 5;
          else if (numValue > 1.70 || numValue > 170) heightSlider = 4;
          else if (numValue > 1.55 || numValue > 155) heightSlider = 3;
          else if (numValue > 0) heightSlider = 2;
        }
      } else if (race !== undefined) {
        const raceStr = String(race).toLowerCase();
        if (raceStr.includes('anão') || raceStr.includes('dwarf') || raceStr.includes('halfling') || raceStr.includes('pequenino') || raceStr.includes('gnomo') || raceStr.includes('gnome') || raceStr.includes('goblin')) {
          heightSlider = 1;
        } else if (raceStr.includes('goliath') || raceStr.includes('golias') || raceStr.includes('gigante') || raceStr.includes('giant') || raceStr.includes('minotauro') || raceStr.includes('minotaur')) {
          heightSlider = 7;
        } else if (raceStr.includes('orc') || raceStr.includes('meio-orc') || raceStr.includes('half-orc') || raceStr.includes('firbolg')) {
          heightSlider = 6;
        } else if (raceStr.includes('elfo') || raceStr.includes('elf') || raceStr.includes('aasimar') || raceStr.includes('tiefling')) {
          heightSlider = 5;
        }
      }

      // Curves Mapping
      if (gender !== undefined) {
        const genderStr = String(gender).toLowerCase();
        if (genderStr.includes('femi') || genderStr.includes('female') || genderStr.includes('mulher') || genderStr.includes('woman') || genderStr.includes('feminino')) {
          curvesSlider = 5;
          if (charisma && charisma >= 16) {
            curvesSlider = 6;
          }
        } else if (genderStr.includes('masc') || genderStr.includes('male') || genderStr.includes('homem') || genderStr.includes('man') || genderStr.includes('masculino')) {
          curvesSlider = 1;
        }
      }

      // 6. Deep Prompt Construction: Capturing 100% of rich character details
      let descParts: string[] = [];
      const titleText = title ? `, conhecido(a) como "${title}"` : '';
      const artPromptName = `Retrato dramático e detalhado de corpo inteiro de um personagem heróico de RPG, ${name}${titleText}`;
      descParts.push(artPromptName);

      const rAndC = [
        race ? `da raça fantástica ${race}` : '',
        className ? `da classe ${className}` : ''
      ].filter(Boolean).join(' e ');

      if (rAndC) {
        descParts.push(`O personagem é ${rAndC}` + (level ? ` de nível ${level}` : ''));
      }

      if (gender || age || buildVal) {
        const agePart = age ? `${age}` : '';
        const genPart = gender ? `gênero ${gender}` : '';
        const buildPart = buildVal ? `porte físico ${buildVal}` : '';
        const bioDetails = [agePart, genPart, buildPart].filter(Boolean).join(', ');
        if (bioDetails) descParts.push(`Fisionomia: ${bioDetails}`);
      }

      // Physical traits builder
      let physicalTraits: string[] = [];
      if (appearance) physicalTraits.push(`${appearance}`);
      if (expression) physicalTraits.push(`expressão facial e postura: ${expression}`);
      if (hair) physicalTraits.push(`cabelos característicos: ${hair}`);
      if (eyes) physicalTraits.push(`olhos marcantes: ${eyes}`);
      if (skin) physicalTraits.push(`tom de pele: ${skin}`);
      if (scarsMarks) physicalTraits.push(`marcas corporais distintas: ${scarsMarks}`);
      if (heightVal) physicalTraits.push(`estatura de ${heightVal}`);
      if (weightVal) physicalTraits.push(`massa corporal estimada em ${weightVal}`);
      
      if (physicalTraits.length > 0) {
        descParts.push(`Características anatômicas e fisionômicas: ${physicalTraits.join('; ')}`);
      }

      // Equipment, weapons & clothing
      let gearTraits: string[] = [];
      if (clothing && clothing.length > 0) {
        gearTraits.push(`indumentária e armaduras: ${clothing.join(', ')}`);
      }
      if (weapons && weapons.length > 0) {
        gearTraits.push(`armas em punho ou empunhadura: ${weapons.join(', ')}`);
      }
      if (cleanedItems.length > 0) {
        gearTraits.push(`itens e acessórios visíveis: ${cleanedItems.slice(0, 5).join(', ')}`);
      }

      if (gearTraits.length > 0) {
        descParts.push(`Equipamentos e trajes: ${gearTraits.join('; ')}`);
      }

      // Magic spells, active powers & auras
      if (spells && spells.length > 0) {
        descParts.push(`Efeitos mágicos visíveis, poderes e auras ativas: ${spells.slice(0, 5).join(', ')}`);
      }

      // Alignment, deity, personality & backstory
      const personality = findDeepValue(parsed, ['personalidade', 'personality', 'tracos_personalidade', 'traços']);
      const alignment = findDeepValue(parsed, ['alinhamento', 'tendencia', 'alignment', 'tendência']);
      const deity = findDeepValue(parsed, ['divindade', 'deity', 'deus', 'god', 'crenca']);
      const backstory = findDeepValue(parsed, ['historia_origem', 'historia', 'story', 'background', 'backstory', 'history', 'biografia', 'bio', 'lore']);

      let storyFlavor: string[] = [];
      if (personality) storyFlavor.push(`personalidade e atitude: "${personality}"`);
      if (alignment) storyFlavor.push(`alinhamento moral ${alignment}`);
      if (deity) storyFlavor.push(`devoto(a) de ${deity}`);
      if (backstory && typeof backstory === 'string') {
        const trimmedLore = backstory.length > 200 ? backstory.substring(0, 200) + '...' : backstory;
        storyFlavor.push(`origem: "${trimmedLore}"`);
      }

      if (storyFlavor.length > 0) {
        descParts.push(`Traços narrativos e psicológicos: ${storyFlavor.join(', ')}`);
      }

      // Background setting (Backdrop)
      const userBackdrop = findDeepValue(parsed, ['cenario_de_fundo', 'cenario', 'backdrop', 'ambiente', 'background_scene']);
      let backdrop = userBackdrop;

      if (!backdrop) {
        const lowerClass = String(className || '').toLowerCase();
        const lowerRace = String(race || '').toLowerCase();
        backdrop = "taverna de fantasia antiga com lareira crepitante e iluminação volumétrica dinâmica de velas";

        if (lowerClass.includes('mago') || lowerClass.includes('wizard') || lowerClass.includes('bruxo') || lowerClass.includes('warlock') || lowerClass.includes('sorcerer')) {
          backdrop = "biblioteca arcana mística com pergaminhos flutuantes, poeira de estrelas mágica e constelações brilhantes ao fundo";
        } else if (lowerClass.includes('guerreiro') || lowerClass.includes('fighter') || lowerClass.includes('barbaro') || lowerClass.includes('paladino')) {
          backdrop = "campo de batalha épico sob nuvens tempestuosas de trovão, ruínas de pedra antiga e névoa cinzenta";
        } else if (lowerClass.includes('ladino') || lowerClass.includes('rogue') || lowerClass.includes('assassino')) {
          backdrop = "ruas estreitas de paralelepípedo de uma cidade gótica à meia-noite sob luar misterioso e névoa nos telhados";
        } else if (lowerClass.includes('clérigo') || lowerClass.includes('cleric') || lowerClass.includes('monge')) {
          backdrop = "catedral sagrada colossal com vitrais góticos multicoloridos e raios de luz solar solene brilhando através do ar";
        } else if (lowerClass.includes('ranger') || lowerClass.includes('druida') || lowerRace.includes('elf')) {
          backdrop = "floresta mágica ancestral repleta de árvores gigantescas, cogumelos bioluminescentes brilhantes e fadas de luz";
        }
      }

      const userArtStyle = findDeepValue(parsed, ['estilo_artistico', 'estilo', 'art_style']) ||
        "Arte conceitual dramática de alta fantasia, cinematográfica, iluminação volumétrica e ultra detalhada";

      descParts.push(`Cenário de fundo: ${backdrop}`);
      descParts.push(`Estilo visual: ${userArtStyle}`);

      const finalPrompt = descParts.join('. ') + '.';

      // Send directly to application LeftPanel
      onImportSuccess({
        prompt: finalPrompt,
        primaryColor: pColor,
        secondaryColor: sColor,
        tertiaryColor: tColor,
        height: heightSlider,
        build: buildSlider,
        muscle: muscleSlider,
        curves: curvesSlider,
      });

      // Stats wrapper for presentation board
      const attrList: Array<{ name: string; value: number }> = [];
      if (strength !== null) attrList.push({ name: 'Força (FOR)', value: strength });
      if (constitution !== null) attrList.push({ name: 'Constituição (CON)', value: constitution });
      if (dexterity !== null) attrList.push({ name: 'Destreza (DES)', value: dexterity });
      if (intelligence !== null) attrList.push({ name: 'Inteligência (INT)', value: intelligence });
      if (wisdom !== null) attrList.push({ name: 'Sabedoria (SAB)', value: wisdom });
      if (charisma !== null) attrList.push({ name: 'Carisma (CAR)', value: charisma });

      setLoadedCharacter({
        name,
        title: title ? String(title) : undefined,
        race: race ? String(race) : undefined,
        class: className ? String(className) : undefined,
        level: level ? String(level) : undefined,
        gender: gender ? String(gender) : undefined,
        age: age ? String(age) : undefined,
        attributes: attrList,
        appearance: appearance ? String(appearance) : undefined,
        weapons: weapons,
        spells: spells,
        clothing: clothing,
        colors: {
          primary: pColor || undefined,
          secondary: sColor || undefined,
          tertiary: tColor || undefined,
        },
        proportions: {
          height: heightSlider,
          build: buildSlider,
          muscle: muscleSlider,
          curves: curvesSlider,
        },
      });

      setError(null);
    } catch (e: any) {
      console.error(e);
      setError(`Erro ao analisar a ficha JSON. Verifique se o arquivo possui um formato JSON válido. Detalhes: ${e.message}`);
    }
  };

  const handleDownloadBlankSheet = () => {
    const jsonStr = JSON.stringify(BLANK_CHARACTER_SHEET_TEMPLATE, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ficha_personagem_modelo.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyNotionPrompt = () => {
    navigator.clipboard.writeText(NOTION_AI_PROMPT_TEMPLATE);
    setCopiedQuickPrompt(true);
    setTimeout(() => {
      setCopiedQuickPrompt(false);
    }, 2500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const contents = event.target?.result;
      if (typeof contents === 'string') {
        processJson(contents);
      }
    };
    reader.onerror = () => {
      setError('Falha ao ler o arquivo selecionado.');
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const contents = event.target?.result;
        if (typeof contents === 'string') {
          processJson(contents);
        }
      };
      reader.readAsText(file);
    } else {
      setError('Por favor, solte um arquivo JSON da sua ficha de personagem.');
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <div className="border border-red-900/35 bg-[#140e10]/40 rounded-xl p-3.5 space-y-3 transition-all duration-300">
        
        {/* Header with Title and Quick Generator Trigger */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 text-sm font-bold text-red-400 hover:text-red-300 transition-colors text-left"
          >
            <span className="text-lg">⚔️</span>
            <span>Ficha de Personagem & Notion AI</span>
            <span className="text-xs bg-red-950/60 px-2 py-0.5 rounded-full border border-red-800/40 text-red-400 font-medium">
              {isOpen ? 'Ocultar' : 'Expandir'}
            </span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-2.5 py-1 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shadow-red-600/30 shrink-0"
            title="Abrir gerador de ficha estruturada para preencher com a IA do Notion"
          >
            <span>📜</span>
            <span>Gerar Ficha</span>
          </button>
        </div>

        {isOpen && (
          <div id="rpg-import-dropzone" className="space-y-3.5 animate-fade-in text-xs">
            
            {/* Notion AI Integration Box */}
            <div className="bg-[#181013]/60 border border-red-900/30 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-red-300 flex items-center gap-1.5 text-xs">
                  <span>✨</span> Ponte Notion AI ➔ Imagem Fiel
                </span>
                <span className="text-[10px] text-gray-400">Banco de Dados Notion</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Gere a ficha estruturada em branco com todos os campos necessários (fisionomia, armas, poderes, lore) para a <strong className="text-red-300">IA do Notion</strong> preencher a partir da sua base de dados, ou importe o JSON pronto!
              </p>
              
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex-1 min-w-[130px] py-1.5 px-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors shadow-sm shadow-red-600/30"
                >
                  <span>📜</span>
                  <span>Abrir Formulário / Gerador</span>
                </button>

                <button
                  onClick={handleDownloadBlankSheet}
                  className="py-1.5 px-2.5 bg-[#202028] hover:bg-[#2a2a34] text-gray-200 rounded-lg font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors border border-[#32323e]"
                  title="Baixar arquivo modelo .json em branco"
                >
                  <span>📥</span>
                  <span>Baixar Modelo JSON</span>
                </button>

                <button
                  onClick={handleCopyNotionPrompt}
                  className="py-1.5 px-2.5 bg-[#221215] hover:bg-[#2e151a] text-red-300 rounded-lg font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors border border-red-800/40"
                  title="Copiar prompt pronto para invocar a IA do Notion"
                >
                  <span>{copiedQuickPrompt ? '✅' : '🤖'}</span>
                  <span>{copiedQuickPrompt ? 'Prompt Copiado!' : 'Copiar Prompt Notion'}</span>
                </button>
              </div>
            </div>

            {/* Drag & Drop Import Box */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleButtonClick}
              className={`cursor-pointer border-2 border-dashed rounded-xl p-4 text-center transition-all bg-[#121216]/50 ${
                isDragging
                  ? 'border-red-500 bg-[#221215]/60'
                  : 'border-[#2c2c36] hover:border-red-500/70 hover:bg-[#1a1214]/40'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json,application/json"
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center space-y-1.5">
                <span className="text-2xl">📥</span>
                <span className="font-semibold text-gray-200 text-xs">
                  {isDragging ? 'Solte a ficha de personagem RPG aqui!' : 'Clique ou Arraste o arquivo JSON da ficha aqui'}
                </span>
                <span className="text-[10px] text-gray-500">
                  Compatível com o modelo Notion AI, D&D, Tormenta20, Pathfinder e fichas customizadas.
                </span>
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-[#201012] border border-red-800/60 text-red-300 rounded-lg text-xs">
                ⚠️ {error}
              </div>
            )}

            {/* Loaded Character Visual Preview */}
            {loadedCharacter && (
              <div className="p-3.5 bg-[#141418] border border-red-900/40 rounded-xl space-y-3 animate-fade-in shadow-xl">
                <div className="flex justify-between items-start gap-2 border-b border-[#22222a] pb-2">
                  <div>
                    <h3 className="font-bold text-sm text-red-400 flex items-center gap-1.5">
                      <span>👑</span> {loadedCharacter.name}
                      {loadedCharacter.title && (
                        <span className="text-[11px] font-normal text-red-300/80 italic">
                          ({loadedCharacter.title})
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-gray-400">
                      {[loadedCharacter.race, loadedCharacter.class].filter(Boolean).join(' • ')} 
                      {loadedCharacter.level && ` (Nível ${loadedCharacter.level})`}
                    </p>
                  </div>
                  <div className="bg-red-950 text-red-400 px-2 py-0.5 rounded border border-red-800/40 text-[10px] font-bold shrink-0 flex items-center gap-1">
                    <span>✨</span> Ficha Mapeada
                  </div>
                </div>

                {/* Attributes Grid */}
                {loadedCharacter.attributes.length > 0 && (
                  <div className="grid grid-cols-3 gap-1.5 bg-[#0e0e12] p-2 rounded-lg border border-[#22222a]">
                    {loadedCharacter.attributes.map((attr, index) => (
                      <div key={index} className="text-center p-1 bg-[#16161c] rounded">
                        <p className="text-[9px] text-gray-400 font-medium">{attr.name}</p>
                        <p className="text-xs font-bold text-gray-200">{attr.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Body Proportions Preview */}
                <div className="space-y-1">
                  <p className="text-[9px] text-gray-400 font-bold tracking-tight uppercase">Regulagem do Forjador de Corpo:</p>
                  <div className="grid grid-cols-4 gap-1 text-[10px] text-center text-gray-400">
                    <div className="py-1 bg-[#0e0e12] rounded border border-[#22222a]">
                      <span className="block text-[8px] text-gray-500">Altura</span>
                      <span className="font-bold text-red-400">Lvl {loadedCharacter.proportions.height}</span>
                    </div>
                    <div className="py-1 bg-[#0e0e12] rounded border border-[#22222a]">
                      <span className="block text-[8px] text-gray-500">Porte</span>
                      <span className="font-bold text-red-400">Lvl {loadedCharacter.proportions.build}</span>
                    </div>
                    <div className="py-1 bg-[#0e0e12] rounded border border-[#22222a]">
                      <span className="block text-[8px] text-gray-500">Músculo</span>
                      <span className="font-bold text-red-400">Lvl {loadedCharacter.proportions.muscle}</span>
                    </div>
                    <div className="py-1 bg-[#0e0e12] rounded border border-[#22222a]">
                      <span className="block text-[8px] text-gray-500">Curvas</span>
                      <span className="font-bold text-red-400">Lvl {loadedCharacter.proportions.curves}</span>
                    </div>
                  </div>
                </div>

                {/* Color Palette Preview */}
                {(loadedCharacter.colors.primary || loadedCharacter.colors.secondary || loadedCharacter.colors.tertiary) && (
                  <div className="flex items-center gap-2">
                    <p className="text-[9px] text-gray-400 font-bold uppercase shrink-0">Paleta:</p>
                    <div className="flex gap-1.5">
                      {loadedCharacter.colors.primary && (
                        <span className="inline-flex items-center gap-1 bg-[#0e0e12] p-1 px-1.5 rounded text-[9px] text-gray-300 border border-[#22222a]">
                          <span className="w-2.5 h-2.5 rounded-full inline-block border border-gray-700/50" style={{ backgroundColor: loadedCharacter.colors.primary }} />
                          Primária
                        </span>
                      )}
                      {loadedCharacter.colors.secondary && (
                        <span className="inline-flex items-center gap-1 bg-[#0e0e12] p-1 px-1.5 rounded text-[9px] text-gray-300 border border-[#22222a]">
                          <span className="w-2.5 h-2.5 rounded-full inline-block border border-gray-700/50" style={{ backgroundColor: loadedCharacter.colors.secondary }} />
                          Secundária
                        </span>
                      )}
                      {loadedCharacter.colors.tertiary && (
                        <span className="inline-flex items-center gap-1 bg-[#0e0e12] p-1 px-1.5 rounded text-[9px] text-gray-300 border border-[#22222a]">
                          <span className="w-2.5 h-2.5 rounded-full inline-block border border-gray-700/50" style={{ backgroundColor: loadedCharacter.colors.tertiary }} />
                          Terciária
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Weapons list */}
                {loadedCharacter.weapons.length > 0 && (
                  <div className="text-[10px] text-gray-400">
                    <span className="font-bold text-gray-500 uppercase mr-1">Armamento:</span>
                    {loadedCharacter.weapons.join(', ')}
                  </div>
                )}

                {/* Clothing list */}
                {loadedCharacter.clothing.length > 0 && (
                  <div className="text-[10px] text-gray-400">
                    <span className="font-bold text-gray-500 uppercase mr-1">Vestimenta:</span>
                    {loadedCharacter.clothing.slice(0, 5).join(', ')}
                    {loadedCharacter.clothing.length > 5 && '...'}
                  </div>
                )}

                {/* Spells / Powers */}
                {loadedCharacter.spells.length > 0 && (
                  <div className="text-[10px] text-gray-400">
                    <span className="font-bold text-gray-500 uppercase mr-1">Magias / Auras / Poderes:</span>
                    {loadedCharacter.spells.slice(0, 5).join(', ')}
                    {loadedCharacter.spells.length > 5 && '...'}
                  </div>
                )}

                <div className="pt-2 border-t border-[#22222a] flex items-center justify-between text-[10px]">
                  <span className="text-red-400 font-semibold flex items-center gap-1">
                    <span>✨</span> Ficha Carregada & Prompt Detalhado Aplicado!
                  </span>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="text-red-400 hover:text-red-300 font-medium text-[10px] underline"
                  >
                    Editar Ficha
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Structured Character Sheet Modal */}
      <CharacterSheetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApplySheet={(sheetData) => {
          processJson(sheetData);
        }}
      />
    </>
  );
};
