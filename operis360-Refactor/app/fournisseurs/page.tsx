'use client';

import Fournisseurs from '@/views/Fournisseurs';
import LayoutWrapper from '@/Layout';

export default function FournisseursPage() {
  return (
    <LayoutWrapper currentPageName="Fournisseurs">
      <Fournisseurs />
    </LayoutWrapper>
  );
}
