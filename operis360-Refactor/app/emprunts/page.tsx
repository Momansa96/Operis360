'use client';

import Emprunts from '@/views/Emprunts';
import LayoutWrapper from '@/Layout';

export default function EmpruntsPage() {
  return (
    <LayoutWrapper currentPageName="Emprunts">
      <Emprunts />
    </LayoutWrapper>
  );
}
