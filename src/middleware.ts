import {publicRedirect} from './lib/publicRedirects';
import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';
import {adminRole, updateSession} from './lib/supabase/middleware';
import {NextResponse, type NextRequest} from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  // Refresh before next-intl snapshots the request headers for the rewrite.
  const {user, finish} = await updateSession(request);
  const path = request.nextUrl.pathname.replace(/^\/(en|hi)(?=\/|$)/, '');
  if (/^\/api\/admin\/operations(?:\/|$)/.test(path)) {
    if (!user) return finish(NextResponse.json({error: 'Unauthorized'}, {status: 401}));
    if (!adminRole(user)) return finish(NextResponse.json({error: 'Forbidden'}, {status: 403}));
    return finish(NextResponse.next({request: {headers: request.headers}}));
  }

  // Decide before rendering so returning teachers never see the public hero.
  if (user && (path === '' || path === '/')) {
    const prefix = /^\/hi(?:\/|$)/.test(request.nextUrl.pathname) ? '/hi' : '';
    const response = NextResponse.redirect(new URL(prefix + '/dashboard', request.url));
    response.headers.set('Cache-Control', 'private, no-store');
    return finish(response);
  }

  const alias = publicRedirect(request, path);
  if (alias) return finish(alias);

  // File URLs must bypass locale rewrites and must never be shared by a CDN.
  const file = /^\/(qa|teaching|quizzes)\//.test(path);
  const api = /^\/api\/(teaching|curriculum|library)(?:\/|$)/.test(path);
  const library = /^\/(?:content(?:\/|$)|ncert-class-|classroom(?:\/|$)|resources$)/i.test(path);
  if (file || api || library) {
    let response: NextResponse;
    if (!user && (file || api)) {
      response = NextResponse.json({error: 'Unauthorized'}, {status: 401});
    } else if (!user) {
      const hi = request.nextUrl.pathname.startsWith('/hi/');
      const login = new URL(hi ? '/hi/login' : '/login', request.url);
      login.searchParams.set('redirectTo', (hi ? '/hi' : '') + path);
      response = NextResponse.redirect(login);
    } else if (file) {
      const url = request.nextUrl.clone();
      url.pathname = '/api/library' + path;
      response = NextResponse.rewrite(url, {request: {headers: request.headers}});
    } else {
      response = api ? NextResponse.next({request: {headers: request.headers}}) : intlMiddleware(request);
    }
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'private, no-store');
    return finish(response);
  }

  const admin = /^\/(?:dashboard\/)?admin(?:\/|$)/.test(path);
  const protectedPath = admin || /^\/dashboard(?:\/|$)/.test(path);

  if (protectedPath && !user) {
    const login = new URL('/login', request.url);
    login.searchParams.set('redirectTo', path);
    return finish(NextResponse.redirect(login));
  }
  if (admin && !adminRole(user)) {
    return finish(NextResponse.redirect(new URL('/dashboard', request.url)));
  }
  return finish(intlMiddleware(request));
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|.*\\..*).*)',
    '/api/admin/operations/:path*',
    '/api/teaching/:path*',
    '/api/curriculum/:path*',
    '/api/library/:path*',
    '/qa/:path*',
    '/quizzes/:path*',
    '/teaching/:path*',
    '/content/:path*',
    '/:locale(en|hi)/content/:path*',
    '/admin/:path*',
    '/dashboard/:path*',
    '/:locale(en|hi)/admin/:path*',
    '/:locale(en|hi)/dashboard/:path*',
  ],
};
