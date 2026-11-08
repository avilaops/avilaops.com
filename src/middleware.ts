import { defineMiddleware } from 'astro:middleware';
import redirects from '../config/redirects.json';
export const onRequest = defineMiddleware((context, next) => {
  const pathname = context.url.pathname.replace(/\/$/, '') || '/';
  const target = (redirects as Record<string, string>)[pathname];
  if (target) return context.redirect(target.replace(/\/$/, '') + '/' + context.url.search, 301);
  if (pathname === '/guias') return context.redirect('/blog/' + context.url.search, 301);
  if (pathname.startsWith('/guias/') && !pathname.startsWith('/guias/ia')) {
    return context.redirect('/blog/' + pathname.slice('/guias/'.length) + '/' + context.url.search, 301);
  }
  return next();
});
