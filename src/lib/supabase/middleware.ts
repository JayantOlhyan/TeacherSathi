import {createServerClient, type CookieOptions} from '@supabase/ssr';
import type {User} from '@supabase/supabase-js';
import type {NextRequest, NextResponse} from 'next/server';

export function adminRole(user: User | null) {
  const role: unknown = user?.app_metadata?.role;
  return role === 'ADMIN' || role === 'SUPER_ADMIN' ? role : null;
}

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const writes: {name: string; value: string; options: CookieOptions}[] = [];
  const headers = new Headers();
  let user: User | null = null;

  if (url && key) {
    try {
      const supabase = createServerClient(url, key, {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(changes, cacheHeaders) {
            for (const change of changes) {
              request.cookies.set(change.name, change.value);
              writes.push(change);
            }
            for (const [name, value] of Object.entries(cacheHeaders ?? {})) {
              headers.set(name, value);
            }
          },
        },
      });
      const {data, error} = await supabase.auth.getUser();
      if (!error && data.user?.id) user = data.user;
    } catch {
      // An unavailable identity provider cannot establish a session.
      user = null;
    }
  }

  // Apply every refreshed cookie to the final rewrite or redirect.
  function finish(response: NextResponse) {
    for (const {name, value, options} of writes) {
      response.cookies.set(name, value, options);
    }
    headers.forEach((value, name) => response.headers.set(name, value));
    return response;
  }

  return {user, finish};
}
