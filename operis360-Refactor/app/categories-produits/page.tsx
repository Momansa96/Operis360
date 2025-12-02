'use client';

import CategoriesProduits from '@/views/CategoriesProduits';
import LayoutWrapper from '@/Layout';

export default function CategoriesProduitsPage() {
  return (
    <LayoutWrapper currentPageName="CategoriesProduits">
      <CategoriesProduits />
    </LayoutWrapper>
  );
}