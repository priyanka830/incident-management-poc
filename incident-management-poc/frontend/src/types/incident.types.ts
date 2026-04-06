export interface JiraIncident {
  key: string;
  summary: string;
  product: string;
  severity: string;
  created: string;
  status: string;
  assignee?: string;
  eventStart?: string;
  eventEnd?: string;
  description?: string;
}

export interface DashboardMetrics {
  totalIncidents: number;
  sev1Count: number;
  sev2Count: number;
  sev3Count: number;
  sev4Count: number;
  rcaCompleted: number;
  rcaPending: number;
  productBreakdown: { [key: string]: number };
}

export interface IncidentFilterParams {
  product?: string;
  severity?: string;
  startDate?: string;
  endDate?: string;
}
