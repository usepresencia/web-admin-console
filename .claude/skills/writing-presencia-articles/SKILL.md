---
name: writing-presencia-articles
description: Use when writing or drafting an article for the Presencia News editorial (news-presencia blog) that will be pasted into or saved via web-admin-console's article editor, and needs the exact title/slug/category/excerpt/content schema the module expects
---

# Writing Presencia Articles

## Overview

Produces article content in the exact shape `saveArticle()` expects in
web-admin-console's Módulo Artigos: title, slug, category, excerpt, cover
alt text, and a `ContentBlock[]` body. The output is a contract, not prose
about an article, every field below is required and must match the types
verbatim.

## Output Contract

Return exactly these fields (this is `ArticleFormInput` minus `status`,
which the human picks in the editor, and minus `coverImageUrl`, which
requires an actual uploaded image and is out of scope for this skill):

```typescript
{
    title: string;
    slug: string;
    category: string;        // one of ARTICLE_CATEGORIES, verbatim
    excerpt: string;          // 1-2 sentences, used as card/SEO summary
    coverImageAlt: string;    // describes the cover image that will be uploaded later
    content: ContentBlock[];
}
```

`readingTimeMinutes` is never part of the output, the app computes it from
`content` automatically.

## The ContentBlock union (verbatim, never invent a field or type)

```typescript
export type ContentBlock =
    | { type: 'paragraph'; text: string }
    | { type: 'heading'; text: string; level: 2 | 3 }
    | { type: 'quote'; text: string; author?: string }
    | { type: 'definition'; icon: string; title: string; text: string }
    | { type: 'image'; url: string; alt: string; caption?: string }
    | {
          type: 'video';
          youtubeId: string;
          title: string;
          source: string;
          publishedAt?: string;
          caption?: string;
      };
```

Only these six block types exist. There is no "list" block, no "bold
text" block, no generic "section" block. Fit the content into these:

- **paragraph**: normal body text. Do not use markdown bullets or numbered
  lists inside `text`, if the source material is a list, either write it
  as flowing prose across paragraphs or use a short run of `paragraph`
  blocks, one idea per block.
- **heading**: section break. Use `level: 2` for main sections, `level: 3`
  for a sub-section inside one. Never use `level: 1`, the article's own
  title is the H1.
- **quote**: a highlighted quote or testimonial. `author` is optional,
  omit it entirely (do not set it to `''`) when there is no attribution.
- **definition**: a callout box for defining a term or highlighting a key
  takeaway. `icon` is a single emoji (e.g. `'💡'`, `'📌'`), not an icon
  library name. `title` is short (a few words).
- **image**: `url` is left as an empty string `''`, since this skill never
  has a real uploaded image URL. `alt` is still required and descriptive.
  `caption` is optional.
- **video**: an inline YouTube embed. Only use it when the user gives a
  real YouTube link: `youtubeId` is the 11-character id from that link
  (e.g. `aqz-KE-bpKQ` from `https://www.youtube.com/watch?v=aqz-KE-bpKQ`).
  Never invent an id, the import rejects anything that is not a valid id.
  `title` describes the video (used for accessibility). `source` is
  required and must not be empty: it is the credit shown under the video
  ("Fonte: ..."), e.g. the channel or organization that published it. Ask
  the user for it if they did not give one, never invent it. `publishedAt`
  is the video's publish date as `'YYYY-MM-DD'`, optional, omit it when
  unknown. `caption` is optional. In the editor, pasting the link fills
  `title`, `source` and `publishedAt` automatically from the YouTube API.

A typical article body is 6-12 blocks: an opening paragraph or two, 2-4
`heading`(H2) sections each with a few paragraphs, and one `definition` or
`quote` block used sparingly for emphasis, not on every article.

## Categories (fixed enum, verbatim)

```typescript
export const ARTICLE_CATEGORIES = [
    'Atendimento',
    'Vendas',
    'Marketing',
    'Posicionamento',
    'Inteligência de Presença',
] as const;
```

Pick exactly one, copied character-for-character (including the accents).
Never invent a category (e.g. "Gestão de Atendimento" is wrong, it must be
`'Atendimento'`). If the topic spans more than one, pick the closest single
match, `category` is not a list.

- **Atendimento**: how to serve/treat clients well, reduce no-shows,
  communication with clients.
- **Vendas**: converting, pricing, upselling, closing.
- **Marketing**: attracting new clients, social media, promotions.
- **Posicionamento**: brand, differentiation, professional image.
- **Inteligência de Presença**: using data/organization/the Presencia
  platform itself to run the business better.

## Slug algorithm (must match `slugify()` exactly)

```typescript
export function slugify(input: string): string {
    return input
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
```

In practice: take the title, strip accents, lowercase, replace every run of
non-alphanumeric characters with a single hyphen, trim leading/trailing
hyphens. `"Atendimento ao Cliente: 5 Dicas!"` becomes
`"atendimento-ao-cliente-5-dicas"`.

## Editorial voice

- Portuguese (PT-BR).
- Never use the em dash "—" anywhere, in a heading, a paragraph, a quote.
  Use a comma, a period, or "ou" instead.
- Direct, practical, second-person-adjacent tone speaking to a service
  professional (salon owner, clinic, autonomous provider), not a generic
  corporate reader. Concrete advice over abstract theory.
- No filler sign-offs ("em resumo, ", "concluindo, "), end on a concrete
  point instead.

## Worked Example

Input ask: "artigo sobre como confirmar agendamentos reduz faltas"

```json
{
    "title": "Como confirmar agendamentos reduz faltas de clientes",
    "slug": "como-confirmar-agendamentos-reduz-faltas-de-clientes",
    "category": "Atendimento",
    "excerpt": "Uma mensagem simples de confirmação, enviada no momento certo, corta boa parte das faltas sem exigir nenhuma ferramenta nova.",
    "coverImageAlt": "Profissional consultando o celular com uma agenda de atendimentos aberta na tela",
    "content": [
        {
            "type": "paragraph",
            "text": "Falta de cliente custa caro. Um horário vazio na agenda não é só uma venda perdida, é um horário que outro cliente poderia ter ocupado."
        },
        { "type": "heading", "text": "Por que o cliente esquece", "level": 2 },
        {
            "type": "paragraph",
            "text": "A maioria das faltas não é falta de interesse, é falta de lembrete. Entre o momento do agendamento e o dia do atendimento, o compromisso simplesmente sai da cabeça do cliente."
        },
        {
            "type": "definition",
            "icon": "📌",
            "title": "Regra prática",
            "text": "Envie a confirmação entre 24 e 48 horas antes do horário marcado, tempo suficiente para o cliente reorganizar a agenda se precisar remarcar."
        },
        { "type": "heading", "text": "O que colocar na mensagem", "level": 2 },
        {
            "type": "paragraph",
            "text": "Data, horário e o serviço marcado, em uma frase curta. Peça uma confirmação simples, um \"sim\" ou \"ok\" já resolve."
        },
        {
            "type": "quote",
            "text": "Desde que comecei a confirmar por mensagem, as faltas caíram quase pela metade.",
            "author": "Relato de cliente Presencia"
        },
        {
            "type": "paragraph",
            "text": "O ganho não é só na agenda, é na confiança. O cliente sente que existe organização por trás do atendimento, e isso pesa na hora de voltar."
        }
    ]
}
```

## Common Mistakes

- Inventing a category outside the five listed, or writing a category name
  with different spelling/accents than the enum.
- Adding fields the union doesn't have (`subtitle`, `bold`, `list`, `id`).
- Setting `image.url` to a placeholder link instead of `''`.
- Using the em dash for pauses or attribution.
- Writing `content` as markdown or HTML instead of the `ContentBlock[]`
  array.
