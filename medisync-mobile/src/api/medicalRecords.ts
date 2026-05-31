import client from './client';
import { MedicalRecord } from '../types';

export const getMyRecords = () =>
  client.get<MedicalRecord[]>('/medical-records/me');

export const getDoctorPatients = () =>
  client.get('/medical-records/doctor/patients');

export const getPatientRecords = (patientId: number) =>
  client.get<MedicalRecord[]>(`/medical-records/doctor/patients/${patientId}`);

export const createMedicalRecord = (data: {
  patientId: number;
  report: string;
  prescription?: string;
}) => client.post<MedicalRecord>('/medical-records', data);
