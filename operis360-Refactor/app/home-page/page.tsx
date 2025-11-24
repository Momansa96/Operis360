'use client';

import HomePage from '@/views/HomePage';
import LayoutWrapper from '@/Layout';

export default function HomePagePage() {
  return (
    <LayoutWrapper currentPageName="HomePage">
      <HomePage />
    </LayoutWrapper>
  );
}
