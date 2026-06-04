export interface Quote {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  tradeType: string;
  jobDescription: string;
  scope: string;
  exclusions: string;
  warranty: string;
  pricing: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  companyName?: string;
  companyLogo?: string;
  createdAt: string;
  updatedAt: string;
}

export type QuoteInput = Omit<Quote, '_id' | 'createdAt' | 'updatedAt' | 'status'>;
