'use client';

import Produits from '@/views/Produits';
import LayoutWrapper from '@/Layout';

export default function ProduitsPage() {
  return (
    <LayoutWrapper currentPageName="Produits">
      <Produits />
    </LayoutWrapper>
  );
}
