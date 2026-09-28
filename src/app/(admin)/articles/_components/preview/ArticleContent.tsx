import type { ContentBlock } from '../../_utils/types';
import { DefinitionBlock } from './blocks/DefinitionBlock';
import { HeadingBlock } from './blocks/HeadingBlock';
import { ImageBlock } from './blocks/ImageBlock';
import { ParagraphBlock } from './blocks/ParagraphBlock';
import { QuoteBlock } from './blocks/QuoteBlock';
import { VideoBlock } from './blocks/VideoBlock';

export function ArticleContent({ blocks }: { blocks: ContentBlock[] }) {
    return (
        <div className="flex flex-col gap-6">
            {blocks.map((block, index) => {
                const key = `${block.type}-${index}`;
                switch (block.type) {
                    case 'paragraph':
                        return <ParagraphBlock key={key} text={block.text} />;
                    case 'heading':
                        return <HeadingBlock key={key} text={block.text} level={block.level} />;
                    case 'quote':
                        return <QuoteBlock key={key} text={block.text} author={block.author} />;
                    case 'definition':
                        return (
                            <DefinitionBlock
                                key={key}
                                icon={block.icon}
                                title={block.title}
                                text={block.text}
                            />
                        );
                    case 'image':
                        return (
                            <ImageBlock
                                key={key}
                                url={block.url}
                                alt={block.alt}
                                caption={block.caption}
                            />
                        );
                    case 'video':
                        return (
                            <VideoBlock
                                key={key}
                                youtubeId={block.youtubeId}
                                title={block.title}
                                source={block.source}
                                publishedAt={block.publishedAt}
                                caption={block.caption}
                            />
                        );
                    default:
                        return null;
                }
            })}
        </div>
    );
}
