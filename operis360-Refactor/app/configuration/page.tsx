'use client';

import Configuration from '@/views/Configuration';
import LayoutWrapper from '@/Layout';

export default function ConfigurationPage() {
  return (
    <LayoutWrapper currentPageName="Configuration">
      <Configuration />
    </LayoutWrapper>
  );
}
