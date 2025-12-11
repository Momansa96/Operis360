'use client';

import TableauBordGeneral from '@/views/TableauBordGeneral';
import TableauBordGeneralFuturistic from '@/views/TableauBordGeneralFuturistic';
import DashboardWrapper from '@/components/dashboard/DashboardWrapper';
import LayoutWrapper from '@/Layout';

export default function TableauBordGeneralPage() {
  return (
    <LayoutWrapper currentPageName="TableauBordGeneral">
      <DashboardWrapper 
        ClassicComponent={TableauBordGeneral}
        FuturisticComponent={TableauBordGeneralFuturistic}
      />
    </LayoutWrapper>
  );
}
