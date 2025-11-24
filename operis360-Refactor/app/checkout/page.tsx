'use client';

import Checkout from '@/views/Checkout';
import LayoutWrapper from '@/Layout';

export default function CheckoutPage() {
  return (
    <LayoutWrapper currentPageName="Checkout">
      <Checkout />
    </LayoutWrapper>
  );
}
