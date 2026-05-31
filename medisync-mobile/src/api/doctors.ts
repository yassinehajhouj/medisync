import client from './client';
import { DoctorProfile } from '../types';

export const getDoctors = (query?: string) =>
  client.get<DoctorProfile[]>('/doctors', { params: query ? { q: query } : {} });
