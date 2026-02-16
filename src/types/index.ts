import { Client, Template, Agreement, AdminUser } from "@/lib/db/schema";

// Re-export database types
export type { Client, Template, Agreement, AdminUser };

// Extended types with relations
export interface AgreementWithRelations extends Agreement {
  client?: Client;
  template?: Template;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Form types
export interface ClientFormData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
}

export interface TemplateFormData {
  name: string;
  category?: string;
  content: string;
}

export interface SendAgreementFormData {
  clientId: number;
  templateId: number;
  emailSubject?: string;
  emailBody?: string;
  additionalNotes?: string;
}

export interface SignatureData {
  signatureData: string;
  signatureType: "drawn" | "typed" | "uploaded";
  signatureFont?: string;
  date: string;
  title?: string;
  notes?: string;
}

// Dashboard stats
export interface DashboardStats {
  totalClients: number;
  totalAgreements: number;
  pendingSignatures: number;
  completedSignatures: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: number;
  action: string;
  entityType: string;
  entityName?: string;
  details?: Record<string, unknown>;
  createdAt: Date | string;
}

// Email types
export interface EmailData {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

// File upload types
export interface UploadResult {
  url: string;
  key: string;
  size: number;
  contentType: string;
}

// Signature font options
export interface SignatureFont {
  id: string;
  name: string;
  family: string;
  preview: string;
}

// Filter and pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface FilterParams {
  search?: string;
  status?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Settings types
export interface AdminSettings {
  name?: string;
  email?: string;
  companyName?: string;
  companyLogo?: string;
  emailSignature?: string;
  defaultEmailSubject?: string;
  defaultEmailBody?: string;
  notificationPreferences?: {
    emailOnSignature?: boolean;
    emailOnSend?: boolean;
    dailyDigest?: boolean;
  };
}
