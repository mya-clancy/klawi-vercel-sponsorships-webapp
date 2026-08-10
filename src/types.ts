export type SponsorshipStatus = 'In progress' | 'Confirmed' | 'Declined' | 'Prospecting';

export interface Event {
  id: string;
  name: string;
  createdAt?: any;
}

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
  eventId?: string;
  createdAt?: any; // Firestore Timestamp
}
