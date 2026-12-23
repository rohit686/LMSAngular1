import type { AuthUser, ServiceCall, Technician } from './api.models';

export function getTechnicianId(user: AuthUser | null, technicians: Technician[]): number | null {
  if (!user || user.role.toUpperCase() !== 'TECHNICIAN') {
    return null;
  }

  const email = user.email.trim().toLowerCase();
  const matches = technicians.filter(
    (technician) => technician.email?.trim().toLowerCase() === email,
  );
  return matches.length === 1 ? matches[0].id : null;
}

export function isAssignedToTechnician(call: ServiceCall, technicianId: number | null): boolean {
  return technicianId !== null && call.assignedTechnicianId === technicianId;
}
