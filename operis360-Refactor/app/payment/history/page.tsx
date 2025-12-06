'use client';

import PaymentHistory from '@/views/PaymentHistory';
import LayoutWrapper from '@/Layout';

export default function PaymentHistoryPage() {
  return (
    <LayoutWrapper currentPageName="PaymentHistory">
      <PaymentHistory />
    </LayoutWrapper>
  );
}
