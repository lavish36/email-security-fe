import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUtils } from '../services/api';

export const useDomainScanner = () => {
  const [domain, setDomain] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentDomains, setRecentDomains] = useState([]);
  const navigate = useNavigate();

  // Load recent domains from localStorage
  const loadRecentDomains = useCallback(() => {
    try {
      const stored = localStorage.getItem('recentDomains');
      if (stored) {
        setRecentDomains(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Failed to load recent domains:', err);
    }
  }, []);

  // Save domain to recent domains
  const saveToRecentDomains = useCallback((domainName) => {
    try {
      const cleanDomain = domainName.trim().toLowerCase();
      const updated = [cleanDomain, ...recentDomains.filter(d => d !== cleanDomain)].slice(0, 5);
      setRecentDomains(updated);
      localStorage.setItem('recentDomains', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save recent domain:', err);
    }
  }, [recentDomains]);

  // Validate domain input
  const validateDomain = useCallback((domainName) => {
    if (!domainName.trim()) {
      return { isValid: false, error: 'Please enter a domain name' };
    }

    if (!apiUtils.validateDomain(domainName.trim())) {
      return { isValid: false, error: 'Please enter a valid domain name' };
    }

    return { isValid: true, error: '' };
  }, []);

  // Handle domain scan
  const handleScan = useCallback(async (domainName = domain) => {
    const validation = validateDomain(domainName);
    if (!validation.isValid) {
      setError(validation.error);
      return false;
    }

    setIsLoading(true);
    setError('');

    try {
      const cleanDomain = domainName.trim().toLowerCase();
      saveToRecentDomains(cleanDomain);
      navigate(`/dashboard/${cleanDomain}`);
      return true;
    } catch (err) {
      setError(err.message || 'Failed to scan domain');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [domain, validateDomain, saveToRecentDomains, navigate]);

  // Handle domain input change
  const handleDomainChange = useCallback((value) => {
    setDomain(value);
    if (error) {
      setError('');
    }
  }, [error]);

  // Handle key press (Enter key)
  const handleKeyPress = useCallback((event) => {
    if (event.key === 'Enter') {
      handleScan();
    }
  }, [handleScan]);

  // Clear recent domains
  const clearRecentDomains = useCallback(() => {
    setRecentDomains([]);
    localStorage.removeItem('recentDomains');
  }, []);

  // Get domain suggestions based on input
  const getDomainSuggestions = useCallback((input) => {
    if (!input.trim()) return recentDomains;
    
    return recentDomains.filter(domain => 
      domain.toLowerCase().includes(input.toLowerCase())
    );
  }, [recentDomains]);

  return {
    // State
    domain,
    isLoading,
    error,
    recentDomains,
    
    // Actions
    setDomain: handleDomainChange,
    handleScan,
    handleKeyPress,
    loadRecentDomains,
    clearRecentDomains,
    getDomainSuggestions,
    
    // Utilities
    validateDomain,
  };
}; 