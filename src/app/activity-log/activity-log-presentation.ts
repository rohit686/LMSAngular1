import type { ActivityLog } from '../api.models';

const actionLabels: Record<string, string> = {
  ASSIGN_TECHNICIAN: 'Assigned a technician',
  CUSTOMER_COMPLAINT_ASSIGNED: 'Assigned a technician to a complaint',
  CUSTOMER_COMPLAINT_CREATED: 'Raised a customer complaint',
  CONTRACTOR_DAILY_REPORT_SUBMITTED: 'Submitted a project update',
  CREATE_COMPLAINT: 'Raised a customer complaint',
  CREATE_DAILY_REPORT: 'Submitted a project update',
  LOGIN: 'Signed in',
  SERVICE_CALL_STATUS_UPDATED: 'Updated service call status',
  SERVICE_CALL_UPDATED: 'Updated a service call',
  UPDATE_SERVICE_CALL: 'Updated service call status',
};

const notificationActions = new Set([
  'CONTRACTOR_DAILY_REPORT_SUBMITTED',
  'CREATE_COMPLAINT',
  'CREATE_DAILY_REPORT',
  'CUSTOMER_COMPLAINT_ASSIGNED',
  'CUSTOMER_COMPLAINT_CREATED',
  'SERVICE_CALL_STATUS_UPDATED',
  'SERVICE_CALL_UPDATED',
  'UPDATE_SERVICE_CALL',
]);

export function isNotificationActivity(entry: ActivityLog): boolean {
  const action = entry.action
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');
  return entry.statusCode < 400 && notificationActions.has(action);
}

export function activityActionLabel(entry: ActivityLog): string {
  if (entry.summary?.trim()) return entry.summary.trim();

  const action = entry.action.trim();
  const normalized = action.toUpperCase().replace(/[\s-]+/g, '_');
  const knownLabel = actionLabels[normalized];
  if (knownLabel) return knownLabel;

  const method = action.match(/^(GET|POST|PUT|PATCH|DELETE)\b/i)?.[1]?.toUpperCase();
  if (method) return methodActionLabel(method, entry.resource);

  const words = action.replace(/[_-]+/g, ' ').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 'Activity recorded';

  const verbLabels: Record<string, string> = {
    ADD: 'Added',
    ASSIGN: 'Assigned',
    COMPLETE: 'Completed',
    CREATE: 'Created',
    DELETE: 'Deleted',
    RESOLVE: 'Resolved',
    SUBMIT: 'Submitted',
    UPDATE: 'Updated',
  };
  const verb = verbLabels[words[0].toUpperCase()] ?? capitalize(words[0]);
  return [verb, ...words.slice(1)].join(' ');
}

export function activityDetails(entry: ActivityLog): string | null {
  const context = [
    entry.details?.trim(),
    entry.entityName?.trim(),
    entry.projectName?.trim() ? `Project: ${entry.projectName.trim()}` : '',
    entry.elevatorName?.trim() ? `Lift: ${entry.elevatorName.trim()}` : '',
  ].filter(Boolean);

  return context.length ? context.join(' · ') : null;
}

export function activityStatusLabel(entry: ActivityLog): string {
  if (entry.statusCode >= 400) return 'Action failed';

  if (entry.newStatus?.trim()) {
    const newStatus = formatStatus(entry.newStatus);
    return entry.previousStatus?.trim()
      ? `Status updated: ${formatStatus(entry.previousStatus)} → ${newStatus}`
      : `Status: ${newStatus}`;
  }

  if (entry.currentStatus?.trim()) {
    return `Current status: ${formatStatus(entry.currentStatus)}`;
  }

  if (
    /status|assign|resolve|complete|daily.?report|complaint/i.test(
      `${entry.action} ${entry.resource}`,
    )
  ) {
    return 'Status details not provided';
  }

  return 'Action completed';
}

function methodActionLabel(method: string, resource: string): string {
  const path = resource.toLowerCase();

  if (method === 'POST' && path.includes('/contractor/') && path.includes('daily-reports')) {
    return 'Submitted a project update';
  }
  if (method === 'PATCH' && path.includes('/service-calls/') && path.includes('status')) {
    return 'Updated a service call';
  }
  if (method === 'POST' && path.includes('customer-portal') && path.includes('complaints')) {
    return 'Raised a customer complaint';
  }
  if (method === 'PATCH' && path.includes('customer-complaints') && path.includes('assign')) {
    return 'Assigned a technician';
  }

  const methodLabels: Record<string, string> = {
    DELETE: 'Deleted a record',
    GET: 'Viewed a record',
    PATCH: 'Updated a record',
    POST: 'Created a record',
    PUT: 'Updated a record',
  };
  return methodLabels[method] ?? 'Activity recorded';
}

function formatStatus(status: string): string {
  return status
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
