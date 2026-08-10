export type SponsorshipStatus = 'In progress' | 'Confirmed' | 'Declined' | 'Prospecting';

export interface Business {
  id?: string;
  businessName: string;
  contactPerson: string;
  businessEmail: string;
  personalEmail: string;
  businessPhone: string;
  personalPhone: string;
  facebookLink: string;
  classification: string;
  status: SponsorshipStatus;
  createdAt?: any; // Firestore Timestamp
}
