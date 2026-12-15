import React, { useState } from 'react';

export interface RPGCharacterSheetData {
  versao_ficha?: string;
  identidade: {
    nome: string;
    titulo?: string;
    raca: string;
    classe: string;
    nivel: number | string;
    genero: string;
    idade?: string | number;
  };
  aparencia_fisica: {
    descricao_geral?: string;
    cabelo?: string;
    olhos?: string;
    pele?: string;
    altura?: string;
    peso?: string;
    porte_fisico?: string;
    marcas_cicatrizes_tatuagens?: string;
    expressao_facial?: string;
  };
  vestuario_e_equipamentos: {
    traje_principal?: string;
    capa_e_adornos?: string;
    armas: string[];
    itens_visiveis_acessorios: string[];
  };
  poderes_magias_auras: {
    efeitos_visuais_ativos?: string;
    habilidades_notaveis: string[];
  };
  paleta_de_cores: {
    primaria: string;
    secundaria: string;
    terciaria: string;
  };
  atributos: {
    forca: number;
    constituicao: number;
    destreza: number;
    inteligencia: number;
    sabedoria: number;
    carisma: number;
  };
  lore_e_personalidade: {
    personalidade?: string;
    alinhamento?: string;
    divindade?: string;
    historia_origem?: string;
  };
  ambientacao_e_estilo: {
    cenario_de_fundo?: string;
    estilo_artistico?: string;
  };
}

export const BLANK_CHARACTER_SHEET_TEMPLATE: RPGCharacterSheetData = {
  versao_ficha: "1.0",
  identidade: {
    nome: "[Nome Completo do Personagem]",
    titulo: "[Alcunha ou Título, ex: O Flagelo de Sombras, Guardiã do Amanhecer]",
    raca: "[Raça ou Espécie, ex: Elfo da Noite, Humano, Tiefling, Anão, Meio-Orc]",
    classe: "[Classe ou Função, ex: Paladino da Luz, Mago Arcano, Ladino das Sombras, Druida]",
    nivel: 5,
    genero: "[Feminino / Masculino / Não-binário]",
    idade: "28 anos"
  },
  aparencia_fisica: {
    descricao_geral: "[Visão geral da fisionomia, presença e atitude corporal]",
    cabelo: "[Cor, comprimento e textura, ex: Longos cabelos prateados ondulados com tranças élficas]",
    olhos: "[Cor, formato e brilho, ex: Olhos violeta penetrantes com faíscas arcanas sutis]",
    pele: "[Tonalidade e textura, ex: Pele pálida com brilho perolado]",
    altura: "1.80m",
    peso: "75kg",
    porte_fisico: "[Atlético, Esguio, Robusto, Musculoso, Gracioso]",
    marcas_cicatrizes_tatuagens: "[Cicatrizes de lâmina, runas desenhadas no rosto, tatuagens mágicas]",
    expressao_facial: "[Séria, vigilante, misteriosa, desafiadora ou resoluta]"
  },
  vestuario_e_equipamentos: {
    traje_principal: "[Descrição da armadura ou túnica, materiais, detalhes metálicos ou tecidos]",
    capa_e_adornos: "[Capa longa de veludo escuro esvoaçante, ombreiras reforçadas com brasão]",
    armas: [
      "Espada longa luminosa forjada em aço estelar",
      "Adaga élfica embainhada na bota esquerda"
    ],
    itens_visiveis_acessorios: [
      "Amuleto lunar de prata no peito",
      "Cinto com bolsas de poções coloridas e frascos arcanos",
      "Grimório antigo com fecho de bronze preso à cintura"
    ]
  },
  poderes_magias_auras: {
    efeitos_visuais_ativos: "[Aura de chamas sagradas douradas envolvendo a lâmina e os punhos]",
    habilidades_notaveis: [
      "Lâmina Sagrada Radiante",
      "Passo Nebuloso das Sombras"
    ]
  },
  paleta_de_cores: {
    primaria: "#3B82F6",
    secundaria: "#D97706",
    terciaria: "#111827"
  },
  atributos: {
    forca: 16,
    constituicao: 14,
    destreza: 14,
    inteligencia: 12,
    sabedoria: 15,
    carisma: 18
  },
  lore_e_personalidade: {
    personalidade: "[Disciplinada, leal, compenetrada e implacável contra o mal]",
    alinhamento: "Leal e Bom",
    divindade: "Selûne / Divindade da Lua e Proteção",
    historia_origem: "[Origem, juramento, motivo de peregrinar ou objetivo vital do personagem]"
  },
  ambientacao_e_estilo: {
    cenario_de_fundo: "[Interior de catedral gótica abandonada sob feixes de luar através de vitrais quebrados]",
    estilo_artistico: "Arte conceitual dramática de alta fantasia, cinematográfica, iluminação volumétrica e ultra detalhada"
  }
};

export const SAMPLE_CHARACTER_SHEET: RPGCharacterSheetData = {
  versao_ficha: "1.0",
  identidade: {
    nome: "Valéria Sombrasol",
    titulo: "A Lâmina do Crepúsculo",
    raca: "Meio-Elfa",
    classe: "Paladina do Juramento da Vingança",
    nivel: 8,
    genero: "Feminino",
    idade: "29 anos"
  },
  aparencia_fisica: {
    descricao_geral: "Presença imponente, postura marcial impecável e olhar penetrante de quem sobreviveu a inúmeras batalhas.",
    cabelo: "Cabelos longos e platinados, parcialmente presos por presilhas de prata e fios de couro negro.",
    olhos: "Olhos dourados âmbar com um leve brilho místico quando canaliza energia divina.",
    pele: "Pele clara com leve bronzeado de viagens pelo deserto e uma sutil runa de proteção desenhada na maçã do rosto.",
    altura: "1.78m",
    peso: "72kg",
    porte_fisico: "Atlético e esguio, musculatura definida e ágil.",
    marcas_cicatrizes_tatuagens: "Pequena cicatriz de combate vertical cruzando a sobrancelha esquerda; tatuagem de asas de falcão nas costas.",
    expressao_facial: "Expressão determinada, queixo erguido e lábios firmes em prontidão de combate."
  },
  vestuario_e_equipamentos: {
    traje_principal: "Armadura completa de placas de mitral escurecido com filigranas de ouro polido nos contornos das ombreiras e peitoral.",
    capa_e_adornos: "Capa longa de veludo azul-safira profundo com forro negro, presa por dois broches de cabeça de leão em prata.",
    armas: [
      "Espada de duas mãos 'Luz Crepuscular' com lâmina entalhada em runas solares",
      "Adaga ritualística de aço damasco na cintura"
    ],
    itens_visiveis_acessorios: [
      "Relicário sagrado em forma de sol solar pendurado em corrente no pescoço",
      "Coldre lateral com 3 poções cintilantes (uma azul arcana e duas vermelhas de cura)",
      "Luvas de combate de couro reforçado com placas articuladas"
    ]
  },
  poderes_magias_auras: {
    efeitos_visuais_ativos: "Chamas de luz solar dourada e faíscas arcanas roxas crepitando suavemente ao longo do fio da espada longa.",
    habilidades_notaveis: [
      "Golpe Divino do Crepúsculo",
      "Aura de Coragem Solar",
      "Voto de Inimizade Sagrada"
    ]
  },
  paleta_de_cores: {
    primaria: "#1E3A8A",
    secundaria: "#D97706",
    terciaria: "#111827"
  },
  atributos: {
    forca: 17,
    constituicao: 15,
    destreza: 14,
    inteligencia: 11,
    sabedoria: 14,
    carisma: 18
  },
  lore_e_personalidade: {
    personalidade: "Inabalável diante do perigo, protetora feroz dos inocentes, fala mansa porém com autoridade natural de líder militar.",
    alinhamento: "Leal e Neutro",
    divindade: "Lathander e Selûne (O Equilíbrio entre Luz e Noite)",
    historia_origem: "Herdeira de uma ordem de cavaleiros que protegia os passos montanhosos contra incursões abissais, busca vingar os irmãos caídos."
  },
  ambientacao_e_estilo: {
    cenario_de_fundo: "Passo de montanha ao entardecer sob tempestade iminente, ruínas de fortaleza antiga com névoa mística e tochas acesas ao vento.",
    estilo_artistico: "Arte conceitual dramática de alta fantasia, cinematográfica, iluminação volumétrica e ultra detalhada"
  }
};

export const NOTION_AI_PROMPT_TEMPLATE = `Aja como um especialista em RPG e gerador de fichas estruturadas para o sintetizador de imagens de IA.
Com base nas anotações, propriedades, biografia, lore e equipamentos da página do personagem selecionada na minha base de dados do Notion, preencha o JSON estruturado abaixo.

DIRETRIZES FUNDAMENTAIS:
1. Mantenha TODAS as chaves do JSON exatamente como estão estruturadas abaixo.
2. Substitua os textos de exemplo entre colchetes pelas informações reais extraídas da página do personagem no Notion.
3. Se algum detalhe visual específico (como corte de cabelo, cor dos olhos, trajes ou armas) não estiver explícito na página do Notion, deduza detalhes ricos e verossímeis que combinem perfeitamente com a raça, classe, alinhamento e história do personagem.
4. Para a "paleta_de_cores", utilize códigos hexadecimais coerentes (ex: "#3B82F6", "#D97706", "#111827") ou nomes comuns de cores.
5. Para os "atributos", preencha com valores numéricos de RPG (escala 3 a 20).
6. RETORNE EXCLUSIVAMENTE O BLOCO DE CÓDIGO JSON VÁLIDO, sem textos introdutórios ou comentários antes ou depois do código.

MODELO JSON A PREENCHER:
${JSON.stringify(BLANK_CHARACTER_SHEET_TEMPLATE, null, 2)}`;

interface CharacterSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySheet: (jsonData: any) => void;
}

export const CharacterSheetModal: React.FC<CharacterSheetModalProps> = ({
  isOpen,
  onClose,
  onApplySheet,
}) => {
  const [activeTab, setActiveTab] = useState<'notion' | 'form' | 'json'>('notion');
  const [formData, setFormData] = useState<RPGCharacterSheetData>(BLANK_CHARACTER_SHEET_TEMPLATE);
  const [copiedState, setCopiedState] = useState<'prompt' | 'blank' | 'custom' | null>(null);

  if (!isOpen) return null;

  const downloadJson = (data: any, filename: string) => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text: string, type: 'prompt' | 'blank' | 'custom') => {
    navigator.clipboard.writeText(text);
    setCopiedState(type);
    setTimeout(() => {
      setCopiedState(null);
    }, 2500);
  };

  const handleLoadSample = () => {
    setFormData(SAMPLE_CHARACTER_SHEET);
  };

  const handleResetBlank = () => {
    setFormData(BLANK_CHARACTER_SHEET_TEMPLATE);
  };

  const handleApplyToGenerator = (dataToApply = formData) => {
    onApplySheet(dataToApply);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#141418] border border-red-600/30 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-gray-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#22222a] bg-[#0e0e12] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 bg-red-950/50 border border-red-600/30 rounded-xl text-red-400">📜</span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Gerador de Ficha RPG & Ponte Notion AI
                <span className="text-[10px] bg-red-950/60 text-red-400 border border-red-700/40 px-2 py-0.5 rounded-full font-bold">
                  JSON Estruturado
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Gere a ficha em branco para preencher com a IA do Notion ou edite diretamente pelo formulário.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-[#202028] transition-colors"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#22222a] bg-[#101014] px-4 pt-2 gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('notion')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'notion'
                ? 'border-red-600 text-red-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <span>🤖</span>
            <span>Fluxo Notion AI & Download</span>
          </button>
          <button
            onClick={() => setActiveTab('form')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'form'
                ? 'border-red-600 text-red-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <span>📝</span>
            <span>Formulário Completo da Ficha</span>
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'json'
                ? 'border-red-600 text-red-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <span>💻</span>
            <span>Visualizador JSON em Tempo Real</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 text-xs bg-[#121216]">
          {activeTab === 'notion' && (
            <div className="space-y-5">
              {/* Workflow Stepper */}
              <div className="bg-gradient-to-r from-red-950/25 via-[#181820] to-[#121216] p-4 rounded-xl border border-red-600/30">
                <h3 className="font-bold text-sm text-red-300 mb-3 flex items-center gap-2">
                  <span>⚡</span> Como funciona o fluxo Notion AI ➔ Imagem Fiel
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-[#181820] p-3 rounded-lg border border-[#282834] space-y-1.5">
                    <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
                      <span className="w-5 h-5 rounded-full bg-red-950/80 flex items-center justify-center border border-red-600/40 text-[10px]">1</span>
                      Copie o Prompt
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Copie o prompt estruturado pronto para a IA do Notion clicando no botão abaixo.
                    </p>
                  </div>
                  <div className="bg-[#181820] p-3 rounded-lg border border-[#282834] space-y-1.5">
                    <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
                      <span className="w-5 h-5 rounded-full bg-red-950/80 flex items-center justify-center border border-red-600/40 text-[10px]">2</span>
                      Cole no Notion
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Abra a página do personagem no Notion, invoque a IA do Notion e cole o prompt. A IA preencherá o JSON.
                    </p>
                  </div>
                  <div className="bg-[#181820] p-3 rounded-lg border border-[#282834] space-y-1.5">
                    <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
                      <span className="w-5 h-5 rounded-full bg-red-950/80 flex items-center justify-center border border-red-600/40 text-[10px]">3</span>
                      Importe de Volta
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Salve como <code className="text-red-400">.json</code> e arraste para o importador. Todos os atributos serão alinhados!
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <button
                  onClick={() => downloadJson(BLANK_CHARACTER_SHEET_TEMPLATE, 'ficha_personagem_modelo.json')}
                  className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-red-600/25"
                >
                  <span className="text-base">📥</span>
                  <span>Baixar Ficha Modelo (.json)</span>
                </button>

                <button
                  onClick={() => copyToClipboard(NOTION_AI_PROMPT_TEMPLATE, 'prompt')}
                  className="flex items-center justify-center gap-2 bg-[#201518] hover:bg-[#2c181c] text-red-300 font-semibold py-3 px-4 rounded-xl transition-all border border-red-700/50 shadow-md"
                >
                  <span className="text-base">{copiedState === 'prompt' ? '✅' : '🤖'}</span>
                  <span>{copiedState === 'prompt' ? 'Prompt Copiado!' : 'Copiar Prompt para Notion AI'}</span>
                </button>

                <button
                  onClick={() => copyToClipboard(JSON.stringify(BLANK_CHARACTER_SHEET_TEMPLATE, null, 2), 'blank')}
                  className="flex items-center justify-center gap-2 bg-[#202028] hover:bg-[#2a2a34] text-gray-200 font-semibold py-3 px-4 rounded-xl border border-[#30303c] transition-all"
                >
                  <span className="text-base">{copiedState === 'blank' ? '✅' : '📋'}</span>
                  <span>{copiedState === 'blank' ? 'JSON Copiado!' : 'Copiar JSON do Modelo'}</span>
                </button>
              </div>

              {/* Instant Test Sample Box */}
              <div className="p-4 bg-[#141418] rounded-xl border border-[#242430] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-gray-200 flex items-center gap-1.5">
                    <span>🎲</span> Quer testar agora mesmo sem ir ao Notion?
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Preenchemos uma ficha lendária de demonstração (*Valéria Sombrasol, Paladina da Vingança*) para você testar a fidelidade imediata do gerador.
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      handleLoadSample();
                      setActiveTab('form');
                    }}
                    className="px-3 py-2 bg-[#22222a] hover:bg-[#2c2c36] text-gray-300 font-medium rounded-lg transition-colors border border-[#32323e]"
                  >
                    Ver no Formulário
                  </button>
                  <button
                    onClick={() => handleApplyToGenerator(SAMPLE_CHARACTER_SHEET)}
                    className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors shadow-md shadow-red-600/30 flex items-center gap-1.5"
                  >
                    <span>⚡</span>
                    <span>Aplicar Direto</span>
                  </button>
                </div>
              </div>

              {/* Prompt Preview Code Box */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-gray-400">
                  <span className="font-semibold text-gray-300">Prompt Estruturado de Alimentação do Notion AI:</span>
                  <button
                    onClick={() => copyToClipboard(NOTION_AI_PROMPT_TEMPLATE, 'prompt')}
                    className="text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <span>{copiedState === 'prompt' ? '✅ Copiado' : '📋 Copiar'}</span>
                  </button>
                </div>
                <pre className="p-3 bg-[#0e0e12] rounded-lg border border-[#24242e] overflow-x-auto text-[11px] text-gray-300 font-mono max-h-56">
                  {NOTION_AI_PROMPT_TEMPLATE}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'form' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400">
                  Preencha ou edite qualquer campo da ficha abaixo. Você pode baixar o resultado em JSON ou aplicá-lo instantaneamente ao Forjador de Imagens.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleLoadSample}
                    className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 text-[11px] border border-gray-700"
                  >
                    Carregar Exemplo
                  </button>
                  <button
                    onClick={handleResetBlank}
                    className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 text-[11px] border border-gray-700"
                  >
                    Limpar
                  </button>
                </div>
              </div>

              {/* 1. IDENTIDADE */}
              <div className="bg-gray-950/60 p-4 rounded-xl border border-gray-800 space-y-3">
                <h4 className="font-bold text-red-400 flex items-center gap-2">
                  <span>👑</span> 1. Identidade do Personagem
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Nome do Personagem *</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.identidade.nome}
                      onChange={(e) => setFormData({
                        ...formData,
                        identidade: { ...formData.identidade, nome: e.target.value }
                      })}
                      placeholder="Ex: Valéria Sombrasol"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Alcunha / Título</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.identidade.titulo || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        identidade: { ...formData.identidade, titulo: e.target.value }
                      })}
                      placeholder="Ex: A Lâmina do Crepúsculo"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Raça / Espécie *</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.identidade.raca}
                      onChange={(e) => setFormData({
                        ...formData,
                        identidade: { ...formData.identidade, raca: e.target.value }
                      })}
                      placeholder="Ex: Meio-Elfa, Tiefling, Anão"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Classe / Função *</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.identidade.classe}
                      onChange={(e) => setFormData({
                        ...formData,
                        identidade: { ...formData.identidade, classe: e.target.value }
                      })}
                      placeholder="Ex: Paladino da Vingança, Mago"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Nível / Experiência</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.identidade.nivel}
                      onChange={(e) => setFormData({
                        ...formData,
                        identidade: { ...formData.identidade, nivel: e.target.value }
                      })}
                      placeholder="Ex: 5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Gênero</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.identidade.genero}
                      onChange={(e) => setFormData({
                        ...formData,
                        identidade: { ...formData.identidade, genero: e.target.value }
                      })}
                      placeholder="Ex: Feminino, Masculino"
                    />
                  </div>
                </div>
              </div>

              {/* 2. APARÊNCIA FÍSICA & ANATOMIA */}
              <div className="bg-gray-950/60 p-4 rounded-xl border border-gray-800 space-y-3">
                <h4 className="font-bold text-red-400 flex items-center gap-2">
                  <span>👤</span> 2. Fisionomia & Anatomia Visual
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 md:col-span-3">
                    <label className="block text-[10px] text-gray-400 mb-1">Descrição Fisionômica Geral</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.descricao_geral || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, descricao_geral: e.target.value }
                      })}
                      placeholder="Ex: Postura marcial impecável, olhar penetrante e presença imponente"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Cabelo (Cor, corte, estilo)</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.cabelo || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, cabelo: e.target.value }
                      })}
                      placeholder="Ex: Longos cabelos platinados trançados"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Olhos (Cor, brilho, formato)</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.olhos || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, olhos: e.target.value }
                      })}
                      placeholder="Ex: Olhos dourados âmbar com brilho místico"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Tom de Pele</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.pele || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, pele: e.target.value }
                      })}
                      placeholder="Ex: Pele clara com leve bronzeado"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Altura</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.altura || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, altura: e.target.value }
                      })}
                      placeholder="Ex: 1.78m"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Porte Físico</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.porte_fisico || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, porte_fisico: e.target.value }
                      })}
                      placeholder="Ex: Atlético, musculoso, esguio"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Marcas / Tatuagens / Cicatrizes</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.aparencia_fisica.marcas_cicatrizes_tatuagens || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        aparencia_fisica: { ...formData.aparencia_fisica, marcas_cicatrizes_tatuagens: e.target.value }
                      })}
                      placeholder="Ex: Cicatriz fina na sobrancelha, runa no rosto"
                    />
                  </div>
                </div>
              </div>

              {/* 3. VESTUÁRIO, ARMAS & EQUIPAMENTOS */}
              <div className="bg-gray-950/60 p-4 rounded-xl border border-gray-800 space-y-3">
                <h4 className="font-bold text-red-400 flex items-center gap-2">
                  <span>🛡️</span> 3. Armaduras, Trajes, Armas & Acessórios
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Traje / Armadura Principal</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.vestuario_e_equipamentos.traje_principal || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        vestuario_e_equipamentos: { ...formData.vestuario_e_equipamentos, traje_principal: e.target.value }
                      })}
                      placeholder="Ex: Armadura completa de placas de mitral escurecido com filigranas de ouro"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Capa & Adornos</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.vestuario_e_equipamentos.capa_e_adornos || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        vestuario_e_equipamentos: { ...formData.vestuario_e_equipamentos, capa_e_adornos: e.target.value }
                      })}
                      placeholder="Ex: Capa longa de veludo azul-safira com forro negro e broches de leão"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 mb-1">Armas (separadas por vírgula)</label>
                      <input
                        type="text"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                        value={formData.vestuario_e_equipamentos.armas.join(', ')}
                        onChange={(e) => setFormData({
                          ...formData,
                          vestuario_e_equipamentos: {
                            ...formData.vestuario_e_equipamentos,
                            armas: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          }
                        })}
                        placeholder="Ex: Espada de duas mãos runada, Adaga de aço damasco"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 mb-1">Itens Visíveis & Acessórios (vírgula)</label>
                      <input
                        type="text"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                        value={formData.vestuario_e_equipamentos.itens_visiveis_acessorios.join(', ')}
                        onChange={(e) => setFormData({
                          ...formData,
                          vestuario_e_equipamentos: {
                            ...formData.vestuario_e_equipamentos,
                            itens_visiveis_acessorios: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          }
                        })}
                        placeholder="Ex: Relicário sagrado, Frascos de poções azuis, Grimório na cintura"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. PODERES, MAGIAS & PALETA DE CORES */}
              <div className="bg-gray-950/60 p-4 rounded-xl border border-gray-800 space-y-3">
                <h4 className="font-bold text-red-400 flex items-center gap-2">
                  <span>✨</span> 4. Efeitos Mágicos, Auras & Paleta Visual
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-gray-400 mb-1">Efeitos Visuais Ativos & Auras</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.poderes_magias_auras.efeitos_visuais_ativos || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        poderes_magias_auras: { ...formData.poderes_magias_auras, efeitos_visuais_ativos: e.target.value }
                      })}
                      placeholder="Ex: Chamas de luz dourada crepitando ao longo da lâmina da espada"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Cor Primária (Hex ou nome)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                        value={formData.paleta_de_cores.primaria}
                        onChange={(e) => setFormData({
                          ...formData,
                          paleta_de_cores: { ...formData.paleta_de_cores, primaria: e.target.value }
                        })}
                      />
                      <input
                        type="color"
                        className="w-10 h-10 rounded cursor-pointer bg-transparent border-0"
                        value={formData.paleta_de_cores.primaria.startsWith('#') ? formData.paleta_de_cores.primaria : '#3B82F6'}
                        onChange={(e) => setFormData({
                          ...formData,
                          paleta_de_cores: { ...formData.paleta_de_cores, primaria: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Cor Secundária (Hex ou nome)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                        value={formData.paleta_de_cores.secundaria}
                        onChange={(e) => setFormData({
                          ...formData,
                          paleta_de_cores: { ...formData.paleta_de_cores, secundaria: e.target.value }
                        })}
                      />
                      <input
                        type="color"
                        className="w-10 h-10 rounded cursor-pointer bg-transparent border-0"
                        value={formData.paleta_de_cores.secundaria.startsWith('#') ? formData.paleta_de_cores.secundaria : '#D97706'}
                        onChange={(e) => setFormData({
                          ...formData,
                          paleta_de_cores: { ...formData.paleta_de_cores, secundaria: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. ATRIBUTOS RPG & LORE */}
              <div className="bg-gray-950/60 p-4 rounded-xl border border-gray-800 space-y-3">
                <h4 className="font-bold text-red-400 flex items-center gap-2">
                  <span>📊</span> 5. Atributos RPG & Lore (Notion)
                </h4>
                <div className="grid grid-cols-6 gap-2">
                  {(['forca', 'constituicao', 'destreza', 'inteligencia', 'sabedoria', 'carisma'] as const).map((attr) => (
                    <div key={attr} className="text-center">
                      <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1">
                        {attr.substring(0, 3)}
                      </label>
                      <input
                        type="number"
                        min="3"
                        max="30"
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-center text-white focus:border-red-500 font-bold"
                        value={formData.atributos[attr]}
                        onChange={(e) => setFormData({
                          ...formData,
                          atributos: { ...formData.atributos, [attr]: parseInt(e.target.value, 10) || 10 }
                        })}
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">Cenário de Fundo (Backdrop)</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.ambientacao_e_estilo.cenario_de_fundo || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        ambientacao_e_estilo: { ...formData.ambientacao_e_estilo, cenario_de_fundo: e.target.value }
                      })}
                      placeholder="Ex: Passo de montanha ao entardecer com ruínas antigas e névoa"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">História / Resumo de Lore</label>
                    <input
                      type="text"
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-white focus:border-red-500"
                      value={formData.lore_e_personalidade.historia_origem || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        lore_e_personalidade: { ...formData.lore_e_personalidade, historia_origem: e.target.value }
                      })}
                      placeholder="Ex: Herdeira de cavaleiros antigos em busca de vingança sagrada"
                    />
                  </div>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-[#24242e]">
                <button
                  onClick={() => downloadJson(formData, `${(formData.identidade.nome || 'personagem').toLowerCase().replace(/\s+/g, '_')}_ficha.json`)}
                  className="px-4 py-2 bg-[#202028] hover:bg-[#2a2a34] text-gray-200 font-semibold rounded-xl border border-[#32323e] transition-colors flex items-center gap-1.5"
                >
                  <span>💾</span>
                  <span>Baixar este JSON</span>
                </button>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(formData, null, 2), 'custom')}
                  className="px-4 py-2 bg-[#1c1416] hover:bg-[#281618] text-red-300 font-semibold rounded-xl border border-red-800/40 transition-colors flex items-center gap-1.5"
                >
                  <span>{copiedState === 'custom' ? '✅' : '📋'}</span>
                  <span>{copiedState === 'custom' ? 'Copiado!' : 'Copiar JSON'}</span>
                </button>
                <button
                  onClick={() => handleApplyToGenerator(formData)}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/30 flex items-center gap-2"
                >
                  <span>⚡</span>
                  <span>Aplicar Direto no Gerador</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-gray-400">
                <span>Representação em código JSON compatível com Notion AI e o Forjador de Imagens:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(formData, null, 2), 'custom')}
                    className="text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <span>{copiedState === 'custom' ? '✅ Copiado' : '📋 Copiar'}</span>
                  </button>
                  <button
                    onClick={() => downloadJson(formData, 'ficha_personagem.json')}
                    className="text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <span>📥 Baixar</span>
                  </button>
                </div>
              </div>
              <pre className="p-4 bg-[#0e0e12] rounded-xl border border-[#24242e] overflow-x-auto text-xs text-red-200 font-mono max-h-[500px]">
                {JSON.stringify(formData, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-[#0e0e12] border-t border-[#22222a] flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="text-red-500">●</span> Pronto para integração de dados com Notion AI
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#202028] hover:bg-[#2a2a34] text-gray-300 font-medium transition-colors border border-[#32323e]"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
