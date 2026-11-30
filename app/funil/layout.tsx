import type { ReactNode } from 'react';
import { OwnerShell } from '../admin/owner-ui';

export default function FunilLayout({ children }: { children: ReactNode }) {
  return <OwnerShell>{children}</OwnerShell>;
}
