'use client';

import AdminTransactions from '@/views/AdminTransactions';
import LayoutWrapper from '@/Layout';

export default function AdminTransactionsPage() {
  return (
    <LayoutWrapper currentPageName="AdminTransactions">
      <AdminTransactions />
    </LayoutWrapper>
  );
}
