import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { entitlementEngine, type SchoolEntitlementProfile } from '../../src/lib/billing/entitlements';
import { hasTeacherLifetime } from '../../src/lib/billing/teacherLifetime';

const caller = (rpc: ReturnType<typeof vi.fn>) => ({ rpc } as unknown as SupabaseClient);
const expired = () => vi.spyOn(entitlementEngine, 'getSchoolEntitlements')
  .mockResolvedValue({ subscriptionStatus: 'EXPIRED' } as SchoolEntitlementProfile);

describe('Individual lifetime teacher access', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it('grants teaching tools for the verified caller only, independent of school billing', async () => {
    const school = expired();
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    for (const key of ['diagnostic_analytics', 'ai_remediation', 'EXPORTS', 'SMARTBOARD']) {
      expect(await entitlementEngine.canUseFeature('school', key, caller(rpc))).toBe(true);
    }
    expect(rpc).toHaveBeenCalledWith('has_teacher_lifetime');
    expect(school).not.toHaveBeenCalled();
    expect(await entitlementEngine.canUseFeature('school', 'ADMIN', caller(rpc))).toBe(false);
    expect(await entitlementEngine.canUseFeature('school', 'EXPORTS')).toBe(false);
    expect(await entitlementEngine.canUseFeature('school', 'EXPORTS', caller(vi.fn().mockResolvedValue({ data: false })))).toBe(false);
  });

  it('treats errors, absent grants and non-boolean values as no personal grant', async () => {
    for (const response of [{ data: 'true' }, { data: true, error: {} }, { data: null }]) {
      expect(await hasTeacherLifetime(caller(vi.fn().mockResolvedValue(response)))).toBe(false);
    }
    expect(await hasTeacherLifetime(caller(vi.fn().mockRejectedValue(new Error('offline'))))).toBe(false);
  });
});
