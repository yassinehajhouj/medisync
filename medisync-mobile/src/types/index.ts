export type Role = 'patient' | 'doctor' | 'secretary' | 'admin';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: Role;
  enabled: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
  requiresTwoFactor?: boolean;
}

export interface DoctorProfile {
  id: number;
  fullName: string;
  email: string;
  specialty: string;
  location: string;
  spokenLanguages?: string;
  consultationFee: number;
}

export type AppointmentStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'NO_SHOW';

export interface Appointment {
  id: number;
  doctorId: number;
  patientEmail: string;
  patientName: string;
  doctorName: string;
  specialty: string;
  startsAt: string;
  durationMinutes: number;
  reason: string;
  bookedForName?: string;
  status: AppointmentStatus;
}

export interface CreateAppointmentRequest {
  doctorId: number;
  startsAt: string;
  durationMinutes: number;
  reason: string;
  bookedForName?: string;
}

export interface MedicalRecord {
  id: number;
  doctorName: string;
  patientName: string;
  report: string;
  prescription?: string;
  createdAt: string;
}
