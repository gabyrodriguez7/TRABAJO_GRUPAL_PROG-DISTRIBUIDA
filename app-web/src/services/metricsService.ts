import axios from 'axios';


export const METRICS_ENDPOINTS = {
  'app-authors': '/metrics/app-authors',
  'app-books': '/metrics/app-books',
  'app-customers': '/metrics/app-customers',
  'traefik': '/metrics/traefik'
};

export type ServiceName = keyof typeof METRICS_ENDPOINTS;

export const metricsService = {
  getMetrics: async (serviceName: ServiceName): Promise<Record<string, string>> => {
    try {
      const url = METRICS_ENDPOINTS[serviceName];
      
      const response = await axios.get(url, { responseType: 'text' });
      return parsePrometheusMetrics(response.data);
    } catch (error) {
      console.error(`Error fetching metrics for ${serviceName}:`, error);
      throw error;
    }
  }
};


export function parsePrometheusMetrics(text: string): Record<string, string> {
  const lines = text.split('\n');
  const metrics: Record<string, string> = {};
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    
    
    const lastSpaceIndex = trimmed.lastIndexOf(' ');
    if (lastSpaceIndex !== -1) {
      const key = trimmed.substring(0, lastSpaceIndex).trim();
      metrics[key] = trimmed.substring(lastSpaceIndex + 1).trim();
    }
  }
  
  return metrics;
}
