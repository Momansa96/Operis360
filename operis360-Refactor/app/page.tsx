'use client';

import HomePage from '@/views/HomePage';
import LayoutWrapper from '@/Layout';

export default function HomePageRoot() {
  return (
    <LayoutWrapper currentPageName="HomePage">
      <HomePage />
    </LayoutWrapper>
  );
}
