import { ruleResponse } from '@/lib/ruleResponse';
import { profilesRepository } from '@/lib/repositories/profiles';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const GenerateRequestBodySchema = z.object({
  product_type: z.enum([
    'lesson-plan',
    'worksheet',
    'quiz',
    'test-paper',
    'presentation',
    'mind-map',
    'teaching-activity',
    'saathi-genie',
  ]),
  grade: z.string().optional(),
  grade_id: z.string().optional(),
  subject: z.string().optional(),
  subject_id: z.string().optional(),
  book_id: z.string().optional(),
  chapter: z.string().optional(),
  chapter_id: z.string().optional(),
  chapter_number: z.number().optional(),
  concept_id: z.string().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  language: z.enum(['en', 'hi', 'bilingual']).default('en'),
  teacher_instructions: z.string().max(1000).optional(),
  quantity: z.number().int().min(1).max(30).optional(),
  duration_mins: z.number().int().min(5).max(180).optional(),
  total_marks: z.number().int().min(5).max(100).optional(),
  slide_count: z.number().int().min(3).max(20).optional(),
  idempotency_key: z.string().max(128).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();

    // 1. Authentication Check
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: Authentication required to generate AI resources' },
        { status: 401 }
      );
    }

    // 2. Authorization / Role Check
    const profile = await profilesRepository.getProfileById(user.id, supabase);
    if (!profile?.is_active || profile.role === "STUDENT") {
      return NextResponse.json({error:"Forbidden: An active educator profile is required."}, {status:403});
    }

    // 3. Request Validation
    const rawBody = await request.json().catch(() => null);
    const parseResult = GenerateRequestBodySchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid generation request parameters',
          details: parseResult.error.flatten(),
        },
        { status: 400 }
      );
    }

    const body = parseResult.data;
    const prompt = body.product_type === "saathi-genie" ? body.teacher_instructions ?? ""
      : body.product_type === "teaching-activity" ? "activity" : body.product_type.replaceAll("-", " ");
    return NextResponse.json(ruleResponse({...body, prompt}));
  } catch {
    return NextResponse.json({error:"Unable to load classroom resources."}, {status:500});
  }
}
