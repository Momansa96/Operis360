'use client';

import Clients from '@/views/Clients';
import LayoutWrapper from '@/Layout';

export default function ClientsPage() {
  return (
    <LayoutWrapper currentPageName="Clients">
      <Clients />
    </LayoutWrapper>
  );
}
