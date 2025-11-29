import axios from 'axios';

// Create axios instance with base configuration
// Use environment variable `REACT_APP_BACKEND_URL` if provided (CRA exposes REACT_APP_* vars).
// Falls back to localhost for local development.
const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000',
  timeout: 120000, // 120 seconds timeout for comprehensive domain scanning
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);

    // Handle timeout errors specifically
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return Promise.reject(new Error('Request timed out. Domain security scanning can take up to 2 minutes. Please try again.'));
    }

    // Prefer structured backend error shapes: { detail } or { message, error_code, details }
    const data = error.response?.data || {};
    const detail = data.detail || data.message || data.error || error.message || 'An error occurred';
    return Promise.reject(new Error(detail));
  }
);

// Domain Security API endpoints
export const domainSecurityAPI = {
  // Health and status
  getHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  getApiInfo: async () => {
    const response = await api.get('/');
    return response.data;
  },

  // Overall security scan (full scan)
  /**
   * Scans a domain for security analysis
   * @param {string} domain - The domain to scan
   * @param {Object} options - Scan options
   * @param {boolean} [options.include_whois] - Include WHOIS information
   * @param {boolean} [options.include_geolocation] - Include geolocation information
   * @param {boolean} [options.include_threat_intel] - Include threat intelligence
   * @param {string} [options.dkim_selectors] - DKIM selectors to check
   * @returns {Promise<Object>} Response with scan data
   * @returns {Object} response.data - Scan result data
   * @returns {string} [response.data.ai_summary] - AI-generated comprehensive summary (optional, may be null)
   * @returns {string} [response.data.summary_text] - Fallback summary text
   * @returns {string} [response.data.quick_summary] - Quick summary fallback
   */
  scanDomain: async (domain, options = {}) => {
    const params = new URLSearchParams();
    if (options.include_whois !== undefined) params.append('include_whois', options.include_whois);
    if (options.include_geolocation !== undefined) params.append('include_geolocation', options.include_geolocation);
    if (options.include_threat_intel !== undefined) params.append('include_threat_intel', options.include_threat_intel);
    if (options.dkim_selectors) params.append('dkim_selectors', options.dkim_selectors);

    const url = `/api/v1/security/scan/${domain}${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await api.get(url);
    return response.data;
  },

  // Header analysis
  analyzeHeadersRaw: async (rawText) => {
    // Send raw headers as text/plain to avoid JSON escaping issues
    const response = await api.post(
      '/api/v1/intelligence/analyze-headers',
      rawText,
      { headers: { 'Content-Type': 'text/plain' } }
    );
    return response.data;
  },

  analyzeHeadersIMAP: async (params) => {
    // params: { host, username, password, port?, mailbox?, use_ssl?, uid?, message_id?, search?, latest? }
    const response = await api.post('/api/v1/intelligence/analyze-headers-imap', params);
    return response.data;
  },

  // Analyze latest email header from server-side inbox (no credentials sent from FE)
  analyzeLatestEmailHeader: async () => {
    const response = await api.post('/api/v1/intelligence/analyze-latest-email');
    return response.data;
  },

  // Analyze latest unread email header from server-side inbox (IMAP)
  analyzeLatestUnreadIMAP: async () => {
    const response = await api.post('/api/v1/intelligence/analyze-latest-unread-imap');
    return response.data;
  },

  // Individual security checks
  getSPF: async (domain) => {
    const response = await api.get(`/api/v1/security/spf/${domain}`);
    return response.data;
  },

  getDKIM: async (domain) => {
    const response = await api.get(`/api/v1/security/dkim/${domain}`);
    return response.data;
  },

  getDMARC: async (domain) => {
    const response = await api.get(`/api/v1/security/dmarc/${domain}`);
    return response.data;
  },

  getBIMI: async (domain) => {
    const response = await api.get(`/api/v1/security/bimi/${domain}`);
    return response.data;
  },

  getTLS: async (domain) => {
    const response = await api.get(`/api/v1/security/tls/${domain}`);
    return response.data;
  },

  getMX: async (domain) => {
    const response = await api.get(`/api/v1/security/mx/${domain}`);
    return response.data;
  },

  getMTASTS: async (domain) => {
    const response = await api.get(`/api/v1/security/mtasts/${domain}`);
    return response.data;
  },

  getTLSRPT: async (domain) => {
    const response = await api.get(`/api/v1/security/tlsrpt/${domain}`);
    return response.data;
  },

  getDNSSEC: async (domain) => {
    const response = await api.get(`/api/v1/security/dnssec/${domain}`);
    return response.data;
  },

  getDNSHealth: async () => {
    const response = await api.get('/api/v1/security/dns/health');
    return response.data;
  },

  // Record generators
  generateSPF: async (data) => {
    const response = await api.post('/api/v1/generate/spf', data);
    return response.data;
  },

  generateDKIM: async (data) => {
    const response = await api.post('/api/v1/generate/dkim', data);
    return response.data;
  },

  generateDMARC: async (data) => {
    const response = await api.post('/api/v1/generate/dmarc', data);
    return response.data;
  },

  generateMTASTS: async (data) => {
    const response = await api.post('/api/v1/generate/mtasts', data);
    return response.data;
  },

  generateTLSRPT: async (data) => {
    const response = await api.post('/api/v1/generate/tlsrpt', data);
    return response.data;
  },

  getSPFProviders: async () => {
    const response = await api.get('/api/v1/generate/spf/providers');
    return response.data;
  },

  getDMARCPolicies: async () => {
    const response = await api.get('/api/v1/generate/dmarc/policies');
    return response.data;
  },

  // Intelligence and lookups
  getWHOIS: async (domain) => {
    const response = await api.get(`/api/v1/intelligence/whois/${domain}`);
    return response.data;
  },

  getGeolocation: async (domain) => {
    const response = await api.get(`/api/v1/intelligence/geolocation/${domain}`);
    return response.data;
  },

  getThreatIntelligence: async (domain) => {
    const response = await api.get(`/api/v1/intelligence/threat/${domain}`);
    return response.data;
  },

  getDetailedThreatIntelligence: async (domain, options = {}) => {
    const params = new URLSearchParams();
    if (options.include_false_positives !== undefined) {
      params.append('include_false_positives', options.include_false_positives);
    }
    const response = await api.get(`/api/v1/intelligence/threat/${domain}/detailed?${params.toString()}`);
    return response.data;
  },

  getBlacklistInfo: async () => {
    const response = await api.get('/api/v1/intelligence/blacklists/info');
    return response.data;
  },

  getDNSAnalysis: async (domain) => {
    const response = await api.get(`/api/v1/intelligence/dns/${domain}`);
    return response.data;
  },

  // DNS Provider Guides
  getDNSProviders: async () => {
    const response = await api.get('/api/v1/guides/providers');
    return response.data;
  },

  getProviderGuide: async (provider) => {
    const response = await api.get(`/api/v1/guides/${provider}`);
    return response.data;
  },
};

// Utility functions for API responses
export const apiUtils = {
  // Validate domain format
  validateDomain: (domain) => {
    const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return domainRegex.test(domain);
  },

  // Map status to icon name used by StatusIndicator
  getStatusIcon: (status) => {
    const s = String(status || '').toLowerCase();
    switch (s) {
      case 'pass':
      case 'secure':
      case 'success':
      case 'valid':
        return 'CheckCircle';
      case 'warning':
      case 'partial':
        return 'Warning';
      case 'fail':
      case 'insecure':
      case 'error':
      case 'invalid':
        return 'Error';
      case 'info':
        return 'Info';
      default:
        return 'Info';
    }
  },

  // Get status color based on status
  getStatusColor: (status) => {
    switch (status?.toLowerCase()) {
      case 'pass':
      case 'success':
        return 'success';
      case 'warning':
      case 'partial':
        return 'warning';
      case 'fail':
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  },

  // Get risk level color
  getRiskLevelColor: (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low_risk':
        return 'success';
      case 'medium_risk':
        return 'warning';
      case 'high_risk':
        return 'error';
      default:
        return 'info';
    }
  },

  // Format score for display
  formatScore: (score) => {
    if (typeof score !== 'number') return 0;
    return Math.round(score);
  },
};

export default api; 