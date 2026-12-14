'use client';

import {createContext, useContext, type ReactNode} from 'react';

type AdminRole = 'ADMIN' | 'SUPER_ADMIN';
const RoleContext = createContext<AdminRole | null>(null);

// Presentation only. The parent server layout decides access.
export const useAdminRole = () => useContext(RoleContext);

export default function AdminSidebarLayout({children, role}: {children: ReactNode; role: AdminRole}) {
  return <RoleContext.Provider value={role}>{children}</RoleContext.Provider>;
}
