export type UserRole = 'patient' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export type ComplaintStatus = 'sent' | 'responding' | 'arrived' | 'resolved';
export type AdminState = 'ready' | 'requested' | 'blacklisted';

export interface Complaint {
  id: string;
  patientId: string;
  patientName: string;
  issue: string;
  formattedIssue?: string;
  factors: {
    heartRate: string;
    respiratoryRate: string;
    bloodPressure: string;
    consciousness: string;
    injuryType: string;
    location: string;
  };
  status: ComplaintStatus;
  adminState: AdminState;
  timestamp: number;
  aiResourceAllocation?: string;
  triage?: string; // ✅ ADD THIS

}
