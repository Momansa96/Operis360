'use client';

import GestionUtilisateurs from '@/views/GestionUtilisateurs';
import LayoutWrapper from '@/Layout';

export default function GestionUtilisateursPage() {
  return (
    <LayoutWrapper currentPageName="GestionUtilisateurs">
      <GestionUtilisateurs />
    </LayoutWrapper>
  );
}
