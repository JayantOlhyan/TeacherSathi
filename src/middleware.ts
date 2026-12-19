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
  return finish(publicRedirect(request, path) ?? intlMiddleware(request));
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|.*\\..*).*)',
    '/api/admin/operations/:path*',
    '/admin/:path*',
    '/dashboard/:path*',
    '/:locale(en|hi)/admin/:path*',
    '/:locale(en|hi)/dashboard/:path*',
  ],
};
