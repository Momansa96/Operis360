'use client';

import HistoriquePaiements from '@/views/HistoriquePaiements';
import LayoutWrapper from '@/Layout';

export default function HistoriquePaiementsPage() {
  return (
    <LayoutWrapper currentPageName="Historique des paiements">
      <HistoriquePaiements />
    </LayoutWrapper>
  );
}
