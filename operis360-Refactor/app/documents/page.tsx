'use client';

import Documents from '@/views/Documents';
import LayoutWrapper from '@/Layout';

export default function DocumentsPage() {
  return (
    <LayoutWrapper currentPageName="Documents">
      <Documents />
    </LayoutWrapper>
  );
}
