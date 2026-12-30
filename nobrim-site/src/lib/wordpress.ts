// Cliente WordPress headless (REST API pública).
// Configure WORDPRESS_API_URL com a URL base do WordPress da empresa,
// por exemplo https://blog.exemplo.com.br (sem /wp-json no final).
// Sem a variável, ou com ela inválida, o blog mostra o estado
// "Insights em breve" e o build continua funcionando normalmente.
// Veja docs/wordpress-blog.md para conectar e publicar artigos.
export interface BlogPost {
  title: string; slug: string; excerpt: string; contentHtml: string;
  date: string; image?: string; imageAlt?: string;
  categories: string[]; author?: string;
}

function normalizeBase(raw: string): string {
  const value = raw.trim().replace(/\/+$/, '').replace(/\/wp-json$/i, '');
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    return url.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

const base = normalizeBase(
  import.meta.env.WORDPRESS_API_URL || process.env.WORDPRESS_API_URL || '',
);
export const wordpressConfigured = Boolean(base);

function stripTags(html = '') {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

// Sanitização conservadora do HTML vindo do WordPress: remove scripts,
// iframes, objetos, formulários, handlers on* e URLs perigosas.
export function sanitizeHtml(html = '') {
  return html
    .replace(/<(script|iframe|object|embed|form|style|link|meta|base)[\s\S]*?(?:<\/\1>|\/>)/gi, '')
    .replace(/<(script|iframe|object|embed|form)[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(formaction|action|xlink:href)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|srcset)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html):[^"']*\2/gi, '$1="#"');
}

function safeUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function mapPost(p: any): BlogPost {
  const media = p?._embedded?.['wp:featuredmedia']?.[0];
  const terms = p?._embedded?.['wp:term']?.flat?.() || [];
  const contentHtml = sanitizeHtml(p?.content?.rendered || '');
  const excerpt = stripTags(p?.excerpt?.rendered || '')
    || stripTags(contentHtml).slice(0, 180).trim();
  return {
    title: stripTags(p?.title?.rendered || ''),
    slug: String(p?.slug || ''),
    excerpt,
    contentHtml,
    date: String(p?.date || ''),
    image: safeUrl(media?.source_url),
    imageAlt: media?.alt_text ? stripTags(media.alt_text) : undefined,
    categories: terms
      .filter((t: any) => t?.taxonomy === 'category')
      .map((t: any) => stripTags(t.name))
      .filter(Boolean),
    author: p?._embedded?.author?.[0]?.name
      ? stripTags(p._embedded.author[0].name)
      : undefined,
  };
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (!base) return [];
  const posts: BlogPost[] = [];
  const seen = new Set<string>();
  try {
    // Busca paginada com teto de segurança. Qualquer erro de rede,
    // timeout ou resposta inesperada devolve o que já foi lido, ou
    // lista vazia, sem quebrar o build.
    for (let page = 1; page <= 10; page += 1) {
      const url = `${base}/wp-json/wp/v2/posts?per_page=50&page=${page}&status=publish&_embed=1`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) break;
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) break;
      for (const post of data.map(mapPost)) {
        if (post.slug && post.title && !seen.has(post.slug)) {
          seen.add(post.slug);
          posts.push(post);
        }
      }
      const totalPages = Number(res.headers.get('x-wp-totalpages') || '1');
      if (!Number.isFinite(totalPages) || page >= totalPages) break;
    }
  } catch {
    // Mantém os posts já lidos. Sem nenhum, o blog fica em "Insights em breve".
  }
  return posts;
}
