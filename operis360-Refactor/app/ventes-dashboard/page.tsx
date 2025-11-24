'use client';

import VentesDashboard from '@/views/VentesDashboard';
import LayoutWrapper from '@/Layout';

export default function VentesDashboardPage() {
  return (
    <LayoutWrapper currentPageName="VentesDashboard">
      <VentesDashboard />
    </LayoutWrapper>
  );
}
