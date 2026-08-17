'use client';

import { Button } from '@/lib/_components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/lib/_components/ui/dropdown-menu';
import { Input } from '@/lib/_components/ui/input';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { ContentBlock } from '../_utils/types';
import { ImageUploadField } from './ImageUploadField';

const BLOCK_LABELS: Record<ContentBlock['type'], string> = {
    paragraph: 'Parágrafo',
    heading: 'Título',
    quote: 'Citação',
    definition: 'Definição',
    image: 'Imagem',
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
    }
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
        <div className="space-y-3">
            {blocks.map((block, index) => (
                <div key={index} className="border-border space-y-2 rounded-lg border p-3">
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground text-xs font-semibold uppercase">
                            {BLOCK_LABELS[block.type]}
                        </span>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => moveBlock(index, -1)}
                                disabled={index === 0}
                                className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                            >
                                <ArrowUp className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => moveBlock(index, 1)}
                                disabled={index === blocks.length - 1}
                                className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                            >
                                <ArrowDown className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => removeBlock(index)}
                                className="text-destructive hover:opacity-80"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    </div>

                    {block.type === 'paragraph' && (
                        <textarea
                            className="border-input bg-background w-full rounded-md border p-2 text-sm"
                            rows={3}
                            value={block.text}
                            onChange={e => updateBlock(index, { ...block, text: e.target.value })}
                            placeholder="Texto do parágrafo..."
                        />
                    )}

                    {block.type === 'heading' && (
                        <div className="flex gap-2">
                            <select
                                className="border-input bg-background rounded-md border px-2 text-sm"
                                value={block.level}
                                onChange={e =>
                                    updateBlock(index, {
                                        ...block,
                                        level: Number(e.target.value) as 2 | 3,
                                    })
                                }
                            >
                                <option value={2}>H2</option>
                                <option value={3}>H3</option>
                            </select>
                            <Input
                                value={block.text}
                                onChange={e =>
                                    updateBlock(index, { ...block, text: e.target.value })
                                }
                                placeholder="Texto do título..."
                            />
                        </div>
                    )}

                    {block.type === 'quote' && (
                        <div className="space-y-2">
                            <textarea
                                className="border-input bg-background w-full rounded-md border p-2 text-sm"
                                rows={2}
                                value={block.text}
                                onChange={e =>
                                    updateBlock(index, { ...block, text: e.target.value })
                                }
                                placeholder="Texto da citação..."
                            />
                            <Input
                                value={block.author ?? ''}
                                onChange={e =>
                                    updateBlock(index, { ...block, author: e.target.value })
                                }
                                placeholder="Autor da citação (opcional)"
                            />
                        </div>
                    )}

                    {block.type === 'definition' && (
                        <div className="space-y-2">
                            <div className="flex gap-2">
                                <Input
                                    className="w-16"
                                    value={block.icon}
                                    onChange={e =>
                                        updateBlock(index, { ...block, icon: e.target.value })
                                    }
                                    placeholder="🏠"
                                    maxLength={4}
                                />
                                <Input
                                    value={block.title}
                                    onChange={e =>
                                        updateBlock(index, { ...block, title: e.target.value })
                                    }
                                    placeholder="Título da definição"
                                />
                            </div>
                            <textarea
                                className="border-input bg-background w-full rounded-md border p-2 text-sm"
                                rows={2}
                                value={block.text}
                                onChange={e =>
                                    updateBlock(index, { ...block, text: e.target.value })
                                }
                                placeholder="Texto da definição..."
                            />
                        </div>
                    )}

                    {block.type === 'image' && (
                        <div className="space-y-2">
                            <ImageUploadField
                                value={block.url}
                                onChange={url => updateBlock(index, { ...block, url })}
                                folder="presencia/news/content"
                                label="imagem do bloco"
                            />
                            <Input
                                value={block.alt}
                                onChange={e =>
                                    updateBlock(index, { ...block, alt: e.target.value })
                                }
                                placeholder="Texto alternativo (obrigatório)"
                            />
                            <Input
                                value={block.caption ?? ''}
                                onChange={e =>
                                    updateBlock(index, { ...block, caption: e.target.value })
                                }
                                placeholder="Legenda (opcional)"
                            />
                        </div>
                    )}
                </div>
            ))}

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                        <Plus className="mr-1.5 size-4" /> Adicionar bloco
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    {(Object.keys(BLOCK_LABELS) as ContentBlock['type'][]).map(type => (
                        <DropdownMenuItem
                            key={type}
                            onSelect={() => onChange([...blocks, emptyBlock(type)])}
                        >
                            {BLOCK_LABELS[type]}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
