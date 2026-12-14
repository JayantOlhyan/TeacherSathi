import type {ReactNode} from 'react';
import {redirect} from 'next/navigation';
import {requireUser} from '@/components/dashboard/DashboardAuthGuard';
import {adminRole} from '@/lib/supabase/middleware';
import AdminSidebarLayout from './AdminSidebarLayout';

export default async function AdminRoleGuard({children}: {children: ReactNode}) {
  const role = adminRole(await requireUser('/admin'));
  if (!role) redirect('/dashboard');
  return <AdminSidebarLayout role={role}>{children}</AdminSidebarLayout>;
}
