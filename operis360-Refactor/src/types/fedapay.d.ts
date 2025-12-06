// Déclaration TypeScript pour le SDK FedaPay (CDN)
declare global {
  interface Window {
    FedaPay: {
      init(options: {
        public_key: string;
        transaction: {
          amount: number;
          description: string;
        };
        customer?: {
          firstname?: string;
          lastname?: string;
          email?: string;
          phone_number?: {
            number: string;
            country: string;
          };
        };
        onComplete?: (transaction: any) => void;
        onError?: (error: any) => void;
      }): void;
    };
  }
}

export {};
