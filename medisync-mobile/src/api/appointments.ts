import client from './client';
import { Appointment, CreateAppointmentRequest, AppointmentStatus } from '../types';

export const getMyAppointments = () =>
  client.get<Appointment[]>('/appointments/me');

export const getDoctorAppointments = () =>
  client.get<Appointment[]>('/appointments/doctor/me');

export const getSecretaryAppointments = () =>
  client.get<Appointment[]>('/appointments/secretary');

export const getAvailability = (doctorId: number, date: string) =>
  client.get<string[]>('/appointments/availability', { params: { doctorId, date } });

export const createAppointment = (data: CreateAppointmentRequest) =>
  client.post<Appointment>('/appointments', data);

export const updateAppointmentStatus = (id: number, status: AppointmentStatus) =>
  client.patch<Appointment>(`/appointments/${id}/status`, { status });
