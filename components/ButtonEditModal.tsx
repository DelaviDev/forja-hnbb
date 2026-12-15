import React, { useState, useEffect } from 'react';

interface ButtonEditModalProps {
    isOpen: boolean;
    buttonKey: string;
    defaultName: string;
    defaultDesc: string;
    defaultPrompt: string;
    currentName: string;
    currentDesc: string;
    currentPrompt: string;
    onClose: () => void;
    onSave: (key: string, name: string, description: string, prompt: string) => void;
}

const ButtonEditModal: React.FC<ButtonEditModalProps> = ({
    isOpen,
    buttonKey,
    defaultName,
    defaultDesc,
    defaultPrompt,
    currentName,
    currentDesc,
    currentPrompt,
    onClose,
    onSave,
}) => {
    const [name, setName] = useState('');
    const [desc, setDesc] = useState('');
    const [prompt, setPrompt] = useState('');

    useEffect(() => {
        if (isOpen) {
            setName(currentName || defaultName);
            setDesc(currentDesc || defaultDesc);
            setPrompt(currentPrompt || defaultPrompt);
        }
    }, [isOpen, buttonKey, defaultName, defaultDesc, defaultPrompt, currentName, currentDesc, currentPrompt]);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(buttonKey, name.trim(), desc.trim(), prompt.trim());
        onClose();
    };

    const handleReset = () => {
        setName(defaultName);
        setDesc(defaultDesc);
        setPrompt(defaultPrompt);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in"
            onClick={onClose}
        >
            <div 
                id="button-edit-modal-container"
                className="bg-[#141418] border border-[#2a2a34] rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col p-5 text-gray-200"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center pb-3 border-b border-[#24242e]">
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <span>✏️</span> Editar Botão: <span className="text-red-400">{defaultName}</span>
                    </h3>
                    <button onClick={onClose} className="text-xl text-gray-400 hover:text-white leading-none p-1 rounded-lg hover:bg-[#202028]">&times;</button>
                </div>

                <div className="flex-1 py-4 space-y-4 overflow-y-auto">
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-semibold text-gray-300">Nome do Botão</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Novo Adesivo"
                            className="p-2.5 bg-[#18181e] border border-[#2e2e38] rounded-lg text-white text-xs focus:ring-2 focus:ring-red-600 focus:border-red-500 outline-none"
                        />
                    </div>

                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-semibold text-gray-300">Explicação / Tema do Botão (Dica de Tela)</label>
                        <textarea
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            placeholder="Explique o que este botão faz..."
                            rows={2}
                            className="p-2.5 bg-[#18181e] border border-[#2e2e38] rounded-lg text-white text-xs focus:ring-2 focus:ring-red-600 focus:border-red-500 outline-none resize-none"
                        />
                    </div>

                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-semibold text-gray-300">Prompt do Estilo (Prompt em Inglês)</label>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Defina o prompt que será injetado..."
                            rows={4}
                            className="p-2.5 bg-[#18181e] border border-[#2e2e38] rounded-lg text-white text-xs focus:ring-2 focus:ring-red-600 focus:border-red-500 outline-none resize-y"
                        />
                    </div>
                </div>

                <div className="pt-3 border-t border-[#24242e] flex justify-between gap-3">
                    <button
                        onClick={handleReset}
                        className="px-3.5 py-2 bg-[#22222a] hover:bg-[#2c2c36] text-gray-300 hover:text-white rounded-lg text-xs font-semibold border border-[#30303c] transition"
                    >
                        Restaurar Padrão
                    </button>
                    <div className="flex gap-2">
                        <button
                            onClick={onClose}
                            className="px-3.5 py-2 bg-[#18181e] hover:bg-[#22222a] text-gray-400 hover:text-gray-200 rounded-lg text-xs font-semibold transition"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!name.trim()}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-md shadow-red-600/30 transition"
                        >
                            Salvar Alterações
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ButtonEditModal;
