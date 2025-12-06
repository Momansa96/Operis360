import '@/index.css';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { Toaster } from "@/components/ui/toaster";
import Providers from './providers';

export const metadata = {
  title: 'Operis360 - Gestion d\'entreprise',
  description: 'Système de gestion ERP complet',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* FedaPay CDN pour le paiement côté client */}
        <script src="https://cdn.fedapay.com/checkout.js?v=1.1.7" async></script>
      </head>
      <body>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
