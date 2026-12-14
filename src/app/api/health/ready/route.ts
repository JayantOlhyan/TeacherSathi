export const dynamic = "force-dynamic";
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

export async function GET() {
  const missingConfig = !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder");

  if (missingConfig) {
    return NextResponse.json(
      {
        status: 'NOT_READY',
        timestamp: new Date().toISOString(),
        database: 'NOT_CONFIGURED',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  try {
    const { error } = await supabase.from('schools').select('id').limit(1);

    if (error) {
      return NextResponse.json(
        {
          status: 'NOT_READY',
          reason: 'Database connectivity degraded',
          
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        status: 'NOT_READY',
        timestamp: new Date().toISOString(),
        database: 'CONNECTED',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        status: 'NOT_READY',
        reason: 'Database exception occurred',
        
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
