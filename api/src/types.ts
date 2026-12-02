export type Role = "STUDENT" | "PARTNER" | "ADMIN";
export type JobStatus = "PENDING_REVIEW" | "PUBLISHED" | "REJECTED" | "CLOSED";
export type PayType = "HOURLY" | "DAILY" | "FIXED";
export type ApplicationStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";
export type LeadType = "STUDENT_INTEREST" | "PARTNER_JOB";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  role: Role;
  campus?: string;
  companyName?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  isRemote: boolean;
  startAt?: string;
  endAt?: string;
  payAmount?: number;
  payType: PayType;
  requirements?: string;
  status: JobStatus;
  rejectionReason?: string;
  partnerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  studentId: string;
  message?: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  id: string;
  type: LeadType;
  name: string;
  contact: string;
  campus?: string;
  companyName?: string;
  availability?: string;
  category?: string;
  jobTitle?: string;
  jobDescription?: string;
  message?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;