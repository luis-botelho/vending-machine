import type { ReactNode } from 'react';
import { OwnerShell } from './owner-ui';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <OwnerShell>{children}</OwnerShell>;
}
