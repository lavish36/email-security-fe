import React from 'react';
import { Chip } from '@mui/material';
import {
  CheckCircle,
  Warning,
  Error,
  Info,
  Help,
} from '@mui/icons-material';
import { apiUtils } from '../services/api';

const StatusIndicator = ({ status, size = 'medium', variant = 'filled' }) => {
  const getStatusIcon = (status) => {
    const iconName = apiUtils.getStatusIcon(status);
    const iconProps = { fontSize: size === 'small' ? 'small' : 'medium' };
    
    switch (iconName) {
      case 'CheckCircle':
        return <CheckCircle {...iconProps} />;
      case 'Warning':
        return <Warning {...iconProps} />;
      case 'Error':
        return <Error {...iconProps} />;
      case 'Info':
        return <Info {...iconProps} />;
      default:
        return <Help {...iconProps} />;
    }
  };

  const formatStatusText = (status) => {
    if (!status) return 'UNKNOWN';
    return status.toUpperCase().replace('_', ' ');
  };

  return (
    <Chip
      icon={getStatusIcon(status)}
      label={formatStatusText(status)}
      color={apiUtils.getStatusColor(status)}
      size={size}
      variant={variant}
      sx={{
        fontWeight: 500,
        '& .MuiChip-icon': {
          marginLeft: '8px',
        },
      }}
    />
  );
};

export default StatusIndicator; 