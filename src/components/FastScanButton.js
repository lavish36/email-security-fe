import React, { useState } from 'react';
import { Button, CircularProgress, Alert, Box, Typography } from '@mui/material';
import { FlashOn, Speed } from '@mui/icons-material';
import { domainSecurityAPI } from '../services/api';

const FastScanButton = ({ domain, onScanComplete, disabled = false }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFastScan = async () => {
    if (!domain.trim()) {
      setError('Please enter a domain name');
      return;
    }

    setLoading(true);
    setError(null);

    const scanOptions = {
      include_whois: false,
      include_geolocation: false,
      include_threat_intel: false,
    };
    
    try {
      const response = await domainSecurityAPI.scanDomain(domain.trim(), scanOptions);
      
      if (response.success) {
        onScanComplete(response.data, 'fast');
      } else {
        setError(response.message || 'Fast scan failed');
      }
    } catch (err) {
      setError(err.message || 'Network error during fast scan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Button
        variant="contained"
        color="success"
        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <FlashOn />}
        onClick={handleFastScan}
        disabled={disabled || loading || !domain.trim()}
        sx={{ 
          background: 'linear-gradient(45deg, #4CAF50, #45a049)',
          '&:hover': {
            background: 'linear-gradient(45deg, #45a049, #4CAF50)',
          },
          minWidth: 160,
          px: 3,
        }}
      >
        {loading ? 'Fast Scanning...' : 'Fast Scan (20-30s)'}
      </Button>
      
      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
        <Speed fontSize="small" sx={{ color: 'text.secondary', mr: 0.5 }} />
        <Typography variant="caption" color="text.secondary">
          Core protocols only: SPF, DKIM, DMARC, MX
        </Typography>
      </Box>
    </Box>
  );
};

export default FastScanButton; 