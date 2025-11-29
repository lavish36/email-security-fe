import React, { useState, useEffect } from 'react';
import {
  Chip,
  Box,
  Typography,
  CircularProgress,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Refresh,
  Info,
} from '@mui/icons-material';
import { domainSecurityAPI } from '../services/api';

const HealthIndicator = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await domainSecurityAPI.getHealth();
      setHealth(response);
    } catch (err) {
      setError(err.message || 'Failed to fetch health status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
      case 'operational':
        return 'success';
      case 'warning':
      case 'degraded':
        return 'warning';
      case 'unhealthy':
      case 'down':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
      case 'operational':
        return <CheckCircle />;
      case 'warning':
      case 'degraded':
        return <Info />;
      case 'unhealthy':
      case 'down':
        return <Error />;
      default:
        return <Info />;
    }
  };

  const formatUptime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  if (loading && !health) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <CircularProgress size={16} sx={{ mr: 1 }} />
        <Typography variant="caption">Checking...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Chip
        icon={<Error />}
        label="API Unavailable"
        color="error"
        size="small"
        variant="outlined"
      />
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Tooltip
        title={
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              API Status: {health?.status || 'Unknown'}
            </Typography>
            {health?.version && (
              <Typography variant="caption">
                Version: {health.version}
              </Typography>
            )}
            {health?.uptime && (
              <Typography variant="caption">
                Uptime: {formatUptime(health.uptime)}
              </Typography>
            )}
            {health?.services && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                  Services:
                </Typography>
                {Object.entries(health.services).map(([service, status]) => (
                  <Typography key={service} variant="caption" display="block">
                    {service}: {status}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        }
        arrow
      >
        <Chip
          icon={getStatusIcon(health?.status)}
          label={health?.status || 'Unknown'}
          color={getStatusColor(health?.status)}
          size="small"
          variant="outlined"
        />
      </Tooltip>
      
      <IconButton
        size="small"
        onClick={fetchHealth}
        disabled={loading}
        sx={{ p: 0.5 }}
      >
        <Refresh fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default HealthIndicator; 