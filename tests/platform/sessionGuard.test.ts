import {teacherDestination} from '@/lib/teacherAuthDestination';
import {beforeEach, afterEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';
import middleware, {config} from '@/middleware';

vi.mock('@/i18n/routing', () => ({routing: {}}));
vi.mock('next-intl/middleware', async () => {
  const {NextResponse} = await import('next/server');
  return {default: () => (request: NextRequest) => NextResponse.rewrite(
    new URL('/en' + request.nextUrl.pathname, request.url),
    {request: {headers: request.headers}},
  )};
});

const {getUser} = vi.hoisted(() => ({getUser: vi.fn()}));
vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, options: {cookies: unknown}) => ({
    auth: {getUser: () => getUser(options.cookies)},
  }),
}));

function request(path: string) {
  return new NextRequest('https://example.test' + path, {
    headers: {cookie: 'ts_auth=true; mock_authenticated=true; ts_dev_auth=true'},
  });
}
function verified(role: unknown) {
  return {data: {user: {id: 'educator', app_metadata: {role}, user_metadata: {role: 'SUPER_ADMIN'}}}, error: null};
}

describe('server route access', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.test');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-only');
    getUser.mockReset().mockResolvedValue({data: {user: null}, error: null});
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it.each(['/admin', '/hi/dashboard/admin/billing', '/dashboard', '/en/admin/users'])(
    'requires a verified user at %s regardless of browser flags', async path => {
      const response = await middleware(request(path));
      expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
    });
  it.each([['/', '/dashboard'], ['/hi', '/hi/dashboard'], ['/hi/', '/hi/dashboard'], ['/en', '/dashboard']])(
    'opens the teacher workspace at %s for a verified session', async (path, dashboard) => {
      getUser.mockResolvedValueOnce(verified('TEACHER'));
      const res = await middleware(request(path));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('https://example.test' + dashboard);
      expect(res.headers.get('cache-control')).toContain('no-store');
    });
  it.each(['/', '/hi', '/assistant', '/resources/lesson-plans', '/best-teaching-platform', '/pricing'])(
    'keeps guest access to %s', async path => {
      expect((await middleware(request(path))).headers.has('location')).toBe(false);
    });
  it.each(['/content', '/hi/content/class-6/mathematics/chapter-1/practice', '/ncert-class-8-science', '/classroom', '/resources'])(
    'requires login and returns to %s', async path => {
      const res = await middleware(request(path));
      const target = new URL(res.headers.get('location')!);
      expect(target.pathname).toMatch(/^\/(hi\/)?login$/);
      expect(target.searchParams.get('redirectTo')).toBe(path);
      expect(teacherDestination(path)).toBe(path);
      expect(res.headers.get('cache-control')).toContain('no-store');
    });
  it.each(['/api/teaching/science/chapter-1', '/api/library/qa/test.json', '/quizzes/test.json', '/teaching/test.svg', '/qa/test.json'])(
    'protects direct lesson downloads at %s', async path => {
      expect((await middleware(request(path))).status).toBe(401);
      getUser.mockResolvedValueOnce(verified('TEACHER'));
      const res = await middleware(request(path));
      expect(res.status).toBe(200);
      expect(res.headers.get('cache-control')).toContain('no-store');
      if (!path.startsWith('/api/')) expect(res.headers.get('x-middleware-rewrite')).toContain('/api/library'+path);
    });
  it('keeps a signed-in teacher on a library deep link', async () => {
    getUser.mockResolvedValueOnce(verified('TEACHER'));
    expect((await middleware(request('/content/class-6'))).headers.has('location')).toBe(false);
  });
  it('fails closed on missing configuration or provider failure', async () => {
    getUser.mockRejectedValueOnce(new Error('offline'));
    expect((await middleware(request('/api/admin/operations/jobs'))).status).toBe(401);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect((await middleware(request('/api/admin/operations/jobs'))).status).toBe(401);
    expect(getUser).toHaveBeenCalledTimes(1);
  });
  it('ignores user data returned alongside an error', async () => {
    getUser.mockResolvedValue({...verified('ADMIN'), error: {message: 'invalid'}});
    expect((await middleware(request('/api/admin/operations/health'))).status).toBe(401);
  });
  it.each(['TEACHER', 'admin', undefined, ['ADMIN']])('rejects untrusted roles %j', async role => {
    getUser.mockResolvedValue(verified(role));
    const denied = await middleware(request('/api/admin/operations/feature-flags'));
    expect(denied.status).toBe(403);
    expect(await denied.json()).toEqual({error: 'Forbidden'});
    for (const path of ['/admin/users', '/dashboard/admin/billing']) {
      const response = await middleware(request(path));
      expect(response.headers.get('location')).toBe('https://example.test/dashboard');
    }
  });
  it.each(['ADMIN', 'SUPER_ADMIN'])('admits %s to operations without a locale rewrite', async role => {
    getUser.mockResolvedValue(verified(role));
    expect(config.matcher).toContain('/api/admin/operations/:path*');
    const response = await middleware(request('/api/admin/operations/jobs'));
    expect(response.headers.get('x-middleware-next')).toBe('1');
    expect(response.headers.has('x-middleware-rewrite')).toBe(false);
    expect(response.headers.has('location')).toBe(false);
  });
  it.each([true, false])('preserves all refresh cookies on allowed=%s', async allowed => {
    getUser.mockImplementation(({setAll}) => {
      setAll([{name: 'first', value: 'one', options: {path: '/'}}], {'Cache-Control': 'private, no-store'});
      setAll([{name: 'second', value: 'two', options: {path: '/'}}], {});
      return verified(allowed ? 'ADMIN' : 'TEACHER');
    });
    const req = request('/admin/users');
    const response = await middleware(req);
    expect(response.cookies.get('first')?.value).toBe('one');
    expect(response.cookies.get('second')?.value).toBe('two');
    expect(response.headers.get('cache-control')).toContain('no-store');
    if (allowed) {
      expect(response.headers.get('x-middleware-rewrite')).toContain('/en/admin/users');
      expect(response.headers.get('x-middleware-request-cookie')).toContain('second=two');
    } else {
      expect(response.headers.get('location')).toContain('/dashboard');
    }
  });
});
