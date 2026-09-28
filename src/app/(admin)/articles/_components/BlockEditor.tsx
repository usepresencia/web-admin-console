'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ContentBlock } from '../_utils/types';
import { ImageUploadField } from './ImageUploadField';
import { VideoBlockField } from './VideoBlockField';

const BLOCK_LABELS: Record<ContentBlock['type'], string> = {
    paragraph: 'Parágrafo',
    heading: 'Título',
    quote: 'Citação',
    definition: 'Definição',
    image: 'Imagem',
    video: 'Vídeo',
};

function emptyBlock(type: ContentBlock['type']): ContentBlock {
    switch (type) {
        case 'paragraph':
            return { type: 'paragraph', text: '' };
        case 'heading':
            return { type: 'heading', text: '', level: 2 };
        case 'quote':
            return { type: 'quote', text: '', author: '' };
        case 'definition':
            return { type: 'definition', icon: '', title: '', text: '' };
        case 'image':
            return { type: 'image', url: '', alt: '', caption: '' };
        case 'video':
            return { type: 'video', youtubeId: '', title: '', source: '', caption: '' };
    }
}

function BlockControls({
    onMoveUp,
    onMoveDown,
    onRemove,
    disableUp,
    disableDown,
}: {
    onMoveUp: () => void;
    onMoveDown: () => void;
    onRemove: () => void;
    disableUp: boolean;
    disableDown: boolean;
}) {
    return (
        <div className="bg-card border-border absolute top-0 right-0 flex items-center gap-1 rounded-md border p-1 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
            <button
                type="button"
                onClick={onMoveUp}
                disabled={disableUp}
                className="text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
                <ArrowUp className="size-3.5" />
            </button>
            <button
                type="button"
                onClick={onMoveDown}
                disabled={disableDown}
                className="text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
                <ArrowDown className="size-3.5" />
            </button>
            <button type="button" onClick={onRemove} className="text-destructive hover:opacity-80">
                <Trash2 className="size-3.5" />
            </button>
        </div>
    );
}

function AddBlockTrigger({ onAdd }: { onAdd: (type: ContentBlock['type']) => void }) {
    const [value, setValue] = useState('');
    const [open, setOpen] = useState(false);

    function handleChange(next: string) {
        setValue(next);
        setOpen(next === '/');
    }

    function handleSelect(type: ContentBlock['type']) {
        onAdd(type);
        setValue('');
        setOpen(false);
    }

    return (
        <div className="relative">
            <input
                type="text"
                value={value}
                onChange={e => handleChange(e.target.value)}
                onBlur={() => setOpen(false)}
                placeholder="Digite / para adicionar um bloco..."
                className="text-muted-foreground placeholder:text-muted-foreground w-full border-none bg-transparent text-base outline-none"
            />
            {open && (
                <div className="bg-card border-border absolute top-full left-0 z-10 mt-1 w-48 rounded-md border p-1 shadow-md">
                    {(Object.keys(BLOCK_LABELS) as ContentBlock['type'][]).map(type => (
                        <button
                            key={type}
                            type="button"
                            onMouseDown={e => e.preventDefault()}
                            onClick={() => handleSelect(type)}
                            className="hover:bg-muted w-full rounded px-2 py-1.5 text-left text-sm"
                        >
                            {BLOCK_LABELS[type]}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export function BlockEditor({
    blocks,
    onChange,
}: {
    blocks: ContentBlock[];
    onChange: (blocks: ContentBlock[]) => void;
}) {
    function updateBlock(index: number, block: ContentBlock) {
        onChange(blocks.map((b, i) => (i === index ? block : b)));
    }

    function removeBlock(index: number) {
        onChange(blocks.filter((_, i) => i !== index));
    }

    function moveBlock(index: number, direction: -1 | 1) {
        const target = index + direction;
        if (target < 0 || target >= blocks.length) return;
        const next = [...blocks];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    }

    return (
        <div className="flex flex-col gap-6">
            {blocks.map((block, index) => (
                <div key={index} className="group relative">
                    <BlockControls
                        onMoveUp={() => moveBlock(index, -1)}
                        onMoveDown={() => moveBlock(index, 1)}
                        onRemove={() => removeBlock(index)}
                        disableUp={index === 0}
                        disableDown={index === blocks.length - 1}
                    />

                    {block.type === 'paragraph' && (
                        <textarea
                            className="text-foreground/90 w-full resize-none border-none bg-transparent text-base leading-relaxed outline-none"
                            rows={3}
                            value={block.text}
                            onChange={e => updateBlock(index, { ...block, text: e.target.value })}
                            placeholder="Texto do parágrafo..."
                        />
                    )}

                    {block.type === 'heading' && (
                        <div className="flex items-center gap-2">
                            <div className="flex shrink-0 gap-0.5">
                                <button
                                    type="button"
                                    onClick={() => updateBlock(index, { ...block, level: 2 })}
                                    className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                                        block.level === 2
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-muted-foreground'
                                    }`}
                                >
                                    H2
                                </button>
                                <button
                                    type="button"
                                    onClick={() => updateBlock(index, { ...block, level: 3 })}
                                    className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                                        block.level === 3
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-muted-foreground'
                                    }`}
                                >
                                    H3
                                </button>
                            </div>
                            <input
                                value={block.text}
                                onChange={e =>
                                    updateBlock(index, { ...block, text: e.target.value })
                                }
                                placeholder="Texto do título..."
                                className={`w-full border-none bg-transparent outline-none ${
                                    block.level === 2 ? 'text-2xl font-bold' : 'text-xl font-bold'
                                }`}
                            />
                        </div>
                    )}

                    {block.type === 'quote' && (
                        <div className="border-primary space-y-2 border-l-4 bg-[#f6f2ee]/50 py-4 pr-4 pl-6">
                            <textarea
                                className="text-foreground w-full resize-none border-none bg-transparent text-lg italic outline-none"
                                rows={2}
                                value={block.text}
                                onChange={e =>
                                    updateBlock(index, { ...block, text: e.target.value })
                                }
                                placeholder="Texto da citação..."
                            />
                            <input
                                value={block.author ?? ''}
                                onChange={e =>
                                    updateBlock(index, { ...block, author: e.target.value })
                                }
                                placeholder="Autor da citação (opcional)"
                                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
                            />
                        </div>
                    )}

                    {block.type === 'definition' && (
                        <div className="flex items-center gap-4 rounded-lg bg-[#f6f2ee] p-6">
                            <input
                                value={block.icon}
                                onChange={e =>
                                    updateBlock(index, { ...block, icon: e.target.value })
                                }
                                placeholder="🏠"
                                maxLength={4}
                                className="bg-primary text-primary-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-none text-center outline-none"
                            />
                            <div className="flex-1 space-y-1">
                                <input
                                    value={block.title}
                                    onChange={e =>
                                        updateBlock(index, { ...block, title: e.target.value })
                                    }
                                    placeholder="Título da definição"
                                    className="w-full border-none bg-transparent font-semibold outline-none"
                                />
                                <textarea
                                    className="text-muted-foreground w-full resize-none border-none bg-transparent text-sm outline-none"
                                    rows={2}
                                    value={block.text}
                                    onChange={e =>
                                        updateBlock(index, { ...block, text: e.target.value })
                                    }
                                    placeholder="Texto da definição..."
                                />
                            </div>
                        </div>
                    )}

                    {block.type === 'image' && (
                        <figure className="space-y-2">
                            <ImageUploadField
                                value={block.url}
                                onChange={url => updateBlock(index, { ...block, url })}
                                folder="presencia/news/content"
                                label="imagem do bloco"
                            />
                            <input
                                value={block.alt}
                                onChange={e =>
                                    updateBlock(index, { ...block, alt: e.target.value })
                                }
                                placeholder="Texto alternativo (obrigatório)"
                                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
                            />
                            <input
                                value={block.caption ?? ''}
                                onChange={e =>
                                    updateBlock(index, { ...block, caption: e.target.value })
                                }
                                placeholder="Legenda (opcional)"
                                className="text-muted-foreground w-full border-none bg-transparent text-sm outline-none"
                            />
                        </figure>
                    )}

                    {block.type === 'video' && (
                        <VideoBlockField
                            block={block}
                            onChange={next => updateBlock(index, next)}
                        />
                    )}
                </div>
            ))}

            <AddBlockTrigger onAdd={type => onChange([...blocks, emptyBlock(type)])} />
        </div>
    );
}
