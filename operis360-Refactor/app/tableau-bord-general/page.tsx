'use client';

import TableauBordGeneralFuturisticLight from '@/views/TableauBordGeneralFuturisticLight';
import TableauBordGeneralFuturistic from '@/views/TableauBordGeneralFuturistic';
import DashboardWrapper from '@/components/dashboard/DashboardWrapper';
import LayoutWrapper from '@/Layout';

export default function TableauBordGeneralPage() {
  return (
    <LayoutWrapper currentPageName="TableauBordGeneral">
      <DashboardWrapper 
        LightComponent={TableauBordGeneralFuturisticLight}
        DarkComponent={TableauBordGeneralFuturistic}
      />
    </LayoutWrapper>
  );
}
