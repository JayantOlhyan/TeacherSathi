import type { SupabaseClient } from '@supabase/supabase-js';

// Only a database grant belonging to the authenticated caller counts.
// Never infer an entitlement from user-editable profile data or a local flag.
export async function hasTeacherLifetime(client: SupabaseClient): Promise<boolean> {
  try {
    const { data, error } = await client.rpc('has_teacher_lifetime');
    return !error && data === true;
  } catch {
    return false;
  }
}

// School capacity, storage, administrative rights and billing are separate.
export const teacherFeatures = new Set([
  'AI_GENERATION', 'SMARTBOARD', 'ASSESSMENTS', 'ANALYTICS', 'EXPORTS',
  'ADVANCED_REPORTS', 'diagnostic_analytics', 'ai_remediation',
]);
