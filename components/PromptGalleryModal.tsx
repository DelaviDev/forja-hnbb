import React, { useState, useRef, useEffect } from 'react';
import { SavedPrompt } from '../types';

interface PromptGalleryModalProps {
    isOpen: boolean;
    prompts: SavedPrompt[];
    onClose: () => void;
    onSelect: (prompt: string) => void;
    onSave: (newPromptData: { title: string; prompt: string }) => void;
    onUpdate: (prompt: SavedPrompt) => void;
    onDelete: (id: number) => void;
}

const PromptActionButton: React.FC<{ onClick: (e: React.MouseEvent) => void; children: React.ReactNode; title: string; disabled?: boolean; isPrimary?: boolean }> = ({ onClick, children, title, disabled = false, isPrimary = false }) => (
    <button
        onClick={onClick}
        title={title}
        disabled={disabled}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            isPrimary 
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-600/30' 
                : 'text-gray-300 bg-[#22222a] hover:bg-[#2c2c36] hover:text-white border border-[#32323e]'
        }`}
    >
        {children}
    </button>
);

const PromptGalleryModal: React.FC<PromptGalleryModalProps> = ({ isOpen, prompts, onClose, onSelect, onSave, onUpdate, onDelete }) => {
    const [newTitle, setNewTitle] = useState('');
    const [newPrompt, setNewPrompt] = useState('');
    const [expandedId, setExpandedId] = useState<number | null>(null);
    
    const [editingTitleId, setEditingTitleId] = useState<number | null>(null);
    const [editingTitleText, setEditingTitleText] = useState('');

    const [editingPromptId, setEditingPromptId] = useState<number | null>(null);
    const [editingPromptText, setEditingPromptText] = useState('');
    const promptTextareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (editingPromptId !== null && promptTextareaRef.current) {
            promptTextareaRef.current.focus();
            promptTextareaRef.current.select();
        }
    }, [editingPromptId]);

    if (!isOpen) return null;

    const handleSaveClick = () => {
        if (newPrompt.trim() && newTitle.trim()) {
            onSave({ title: newTitle.trim(), prompt: newPrompt.trim() });
            setNewTitle('');
            setNewPrompt('');
        }
    };

    const handleEditTitleClick = (prompt: SavedPrompt, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingTitleId(prompt.id);
        setEditingTitleText(prompt.title);
        setExpandedId(prompt.id);
    };
    
    const handleEditPromptClick = (prompt: SavedPrompt, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingPromptId(prompt.id);
        setEditingPromptText(prompt.prompt);
        setExpandedId(prompt.id);
    };

    const handleTitleSave = (prompt: SavedPrompt) => {
        if (editingTitleText.trim()) {
            onUpdate({ ...prompt, title: editingTitleText.trim() });
        }
        setEditingTitleId(null);
        setEditingTitleText('');
    };
    
    const handlePromptContentSave = (prompt: SavedPrompt) => {
        if (editingPromptText.trim()) {
            onUpdate({ ...prompt, prompt: editingPromptText.trim() });
        }
        setEditingPromptId(null);
        setEditingPromptText('');
    };

    const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, prompt: SavedPrompt) => {
        if (e.key === 'Enter') {
            handleTitleSave(prompt);
        } else if (e.key === 'Escape') {
            setEditingTitleId(null);
            setEditingTitleText('');
        }
    };

    const toggleExpand = (id: number) => {
        if (editingTitleId === id || editingPromptId === id) return;
        setExpandedId(prev => (prev === id ? null : id));
    };

    const getSummary = (text: string) => {
        if (text.length <= 120) return text;
        return text.substring(0, 120) + '...';
    };

    const sortedPrompts = [...prompts].sort((a, b) => b.id - a.id);

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="bg-[#141418] border border-[#2a2a34] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden text-gray-200"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 sm:p-5 border-b border-[#22222a] bg-[#101014] flex justify-between items-center flex-shrink-0">
                    <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                        <span className="p-1.5 bg-red-950/60 border border-red-500/30 rounded-lg text-red-400">📚</span>
                        <span>Galeria de Prompts</span>
                    </h2>
                    <button onClick={onClose} className="text-xl text-gray-400 hover:text-white p-1 rounded-lg hover:bg-[#202028]">&times;</button>
                </div>

                <div className="p-4 overflow-y-auto flex-1">
                    <ul className="space-y-2.5">
                        {sortedPrompts.length > 0 ? sortedPrompts.map((prompt) => (
                            <li key={prompt.id} className="bg-[#1b1b22] border border-[#262630] rounded-xl text-gray-300 text-sm transition-all duration-200 overflow-hidden hover:border-[#383848]">
                                <div className="p-3.5 cursor-pointer hover:bg-[#22222a]/50" onClick={() => toggleExpand(prompt.id)}>
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <span className="font-mono text-[10px] text-red-400 font-bold bg-red-950/50 px-1.5 py-0.5 rounded border border-red-900/40">
                                                #{String(prompt.id).padStart(3, '0')}
                                            </span>
                                            {editingTitleId === prompt.id ? (
                                                <input
                                                    type="text"
                                                    value={editingTitleText}
                                                    onChange={(e) => setEditingTitleText(e.target.value)}
                                                    onBlur={() => handleTitleSave(prompt)}
                                                    onKeyDown={(e) => handleTitleKeyDown(e, prompt)}
                                                    className="bg-[#101014] text-white p-1.5 rounded-lg border border-red-500 font-semibold w-full text-xs"
                                                    onClick={(e) => e.stopPropagation()}
                                                    autoFocus
                                                />
                                            ) : (
                                                <h3 className="font-semibold text-white truncate text-xs sm:text-sm">{prompt.title}</h3>
                                            )}
                                        </div>
                                        <svg className={`w-4 h-4 transform transition-transform duration-300 ease-out text-gray-400 ml-2 ${expandedId === prompt.id ? 'rotate-180' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                    {expandedId !== prompt.id && (
                                        <p className="text-gray-400 text-xs mt-1.5 pl-9 line-clamp-1">{getSummary(prompt.prompt)}</p>
                                    )}
                                </div>
                                {expandedId === prompt.id && (
                                    <div className="px-4 pb-4 bg-[#141418] border-t border-[#22222a] animate-fade-in pt-3">
                                        <div className="pl-9 space-y-3">
                                            {editingPromptId === prompt.id ? (
                                                <div className="space-y-2">
                                                    <textarea
                                                        ref={promptTextareaRef}
                                                        value={editingPromptText}
                                                        onChange={(e) => setEditingPromptText(e.target.value)}
                                                        className="w-full p-2.5 bg-[#101014] text-white rounded-lg text-xs resize-y border border-red-500 focus:outline-none"
                                                        rows={4}
                                                    />
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handlePromptContentSave(prompt)} className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">Salvar</button>
                                                        <button onClick={() => setEditingPromptId(null)} className="px-3 py-1.5 text-xs font-semibold text-gray-300 bg-[#22222a] rounded-lg hover:bg-[#2c2c36]">Cancelar</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-gray-300 whitespace-pre-wrap text-xs leading-relaxed bg-[#101014] p-3 rounded-lg border border-[#24242e]">{prompt.prompt}</p>
                                                    <div className="flex flex-wrap gap-2 items-center pt-1">
                                                        <PromptActionButton isPrimary onClick={(e) => { e.stopPropagation(); onSelect(prompt.prompt); }} title="Usar este prompt">
                                                            <span>🚀 Usar</span>
                                                        </PromptActionButton>
                                                        <PromptActionButton onClick={(e) => handleEditPromptClick(prompt, e)} title="Editar Prompt" disabled={editingTitleId === prompt.id}>
                                                            <span>✏️ Editar</span>
                                                        </PromptActionButton>
                                                        <PromptActionButton onClick={(e) => handleEditTitleClick(prompt, e)} title="Renomear" disabled={editingPromptId === prompt.id}>
                                                            <span>🏷️ Renomear</span>
                                                        </PromptActionButton>
                                                        <PromptActionButton onClick={(e) => { e.stopPropagation(); onDelete(prompt.id); }} title="Excluir prompt">
                                                            <span className="text-red-400">🗑️ Excluir</span>
                                                        </PromptActionButton>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </li>
                        )) : (
                            <div className="text-center text-gray-500 py-8">
                                <p>Sua galeria de prompts está vazia.</p>
                                <p className="text-xs mt-1">Salve novos prompts usando o formulário abaixo.</p>
                            </div>
                        )}
                    </ul>
                </div>

                <div className="p-4 sm:p-5 border-t border-[#22222a] bg-[#101014] flex-shrink-0 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Adicionar novo prompt à galeria</p>
                    <div className="flex flex-col gap-2">
                         <input 
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="Título para o novo prompt"
                            className="w-full p-2.5 bg-[#18181e] border border-[#2e2e38] rounded-lg focus:ring-2 focus:ring-red-600 focus:border-red-500 text-white text-xs"
                        />
                        <textarea 
                            value={newPrompt}
                            onChange={(e) => setNewPrompt(e.target.value)}
                            placeholder="Digite o conteúdo do prompt aqui..."
                            rows={2}
                            className="w-full p-2.5 bg-[#18181e] border border-[#2e2e38] rounded-lg focus:ring-2 focus:ring-red-600 focus:border-red-500 text-white text-xs resize-y"
                        />
                        <button 
                            onClick={handleSaveClick}
                            disabled={!newTitle.trim() || !newPrompt.trim()}
                            className="bg-red-600 text-white font-bold px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors disabled:bg-red-600/50 disabled:cursor-not-allowed text-xs shadow-md shadow-red-600/30"
                        >
                            Salvar Novo Prompt
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PromptGalleryModal;