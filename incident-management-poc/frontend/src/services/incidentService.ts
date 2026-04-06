import api from './api';
import { JiraIncident, DashboardMetrics, IncidentFilterParams } from '../types/incident.types';

export const incidentService = {
  searchIncidents: async (params: IncidentFilterParams): Promise<JiraIncident[]> => {
    const response = await api.get<JiraIncident[]>('/incidents/search', { params });
    return response.data;
  },

  getRecentIncidents: async (limit: number = 7): Promise<JiraIncident[]> => {
    const response = await api.get<JiraIncident[]>('/incidents/recent', {
      params: { limit },
    });
    return response.data;
  },

  getDashboardMetrics: async (params?: {
    product?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<DashboardMetrics> => {
    const response = await api.get<DashboardMetrics>('/dashboard/metrics', { params });
    return response.data;
  },

  getProductBreakdown: async (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{ [key: string]: number }> => {
    const response = await api.get<{ [key: string]: number }>('/dashboard/product-breakdown', {
      params,
    });
    return response.data;
  },
};
