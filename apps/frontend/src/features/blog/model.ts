export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  author_name: string;
  /** Markdown or HTML written by staff; render only through components/Markdown. */
  body: string;
  publish_on?: string | null;
}

export interface BlogComment {
  id: number;
  author_name: string;
  body: string;
  time: string;
}

/** CSS of a blog page: the legacy inline <style> sat between card.css and theme.css. */
export const blogCss = (page: 'index' | 'detail') => [
  '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
  '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
  '/frontend/css/components/card.css', `/frontend/css/pages/blog-${page}.css`,
  '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
];

export const blogDate = (value?: string | null) => value ? new Date(value).toLocaleDateString('vi-VN') : '—';
/** Comments of a blog post live in the generic v2 comment list under this page key. */
export const commentPage = (post: BlogPost) => `b:${post.id}`;
