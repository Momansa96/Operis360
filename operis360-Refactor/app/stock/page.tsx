'use client';

import Stock from '@/views/Stock';
import LayoutWrapper from '@/Layout';

export default function StockPage() {
  return (
    <LayoutWrapper currentPageName="Stock">
      <Stock />
    </LayoutWrapper>
  );
}
