import {cache, type ReactNode} from 'react';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';

// React cache is scoped to this server render, including nested admin layouts.
const verifiedUser = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }
  const supabase = createClient();
  try {
    const {data, error} = await supabase.auth.getUser();
    return !error && data.user?.id ? data.user : null;
  } catch {
    return null;
  }
});

export async function requireUser(destination: '/dashboard' | '/admin') {
  const user = await verifiedUser();
  if (!user) redirect('/login?redirectTo=' + encodeURIComponent(destination));
  return user;
}

export default async function DashboardAuthGuard({children}: {children: ReactNode}) {
  await requireUser('/dashboard');
  return <>{children}</>;
}
