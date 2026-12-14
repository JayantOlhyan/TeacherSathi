import { ruleResponse } from '@/lib/ruleResponse';
import { profilesRepository } from '@/lib/repositories/profiles';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const GenieRequestBodySchema = z.object({
  prompt: z.string().min(2).max(1000),
  grade: z.string().optional(),
  subject: z.string().optional(),
  chapter: z.string().optional(),
  chapter_id: z.string().optional(),
  language: z.enum(['en', 'hi', 'bilingual']).default('en'),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();

    // 1. Auth check
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({error:"Authentication required"}, {status:401});
    const profile = await profilesRepository.getProfileById(user.id, supabase);
    if (!profile?.is_active || profile.role === "STUDENT") {
      return NextResponse.json({error:"Forbidden: An active educator profile is required."}, {status:403});
    }

    const rawBody = await request.json().catch(() => null);
    const parseResult = GenieRequestBodySchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid Genie query', details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const body = parseResult.data;
    return NextResponse.json(ruleResponse(body));
  } catch {
    return NextResponse.json({error:"Unable to load classroom resources."}, {status:500});
  }
}
