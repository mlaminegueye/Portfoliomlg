import React, { createContext, useContext } from 'react';
import type { AdminSessionState } from '../../lib/queries/admin';

interface AdminAuthContextValue {
  session: AdminSessionState;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthGuard');
  }
  return ctx;
}
