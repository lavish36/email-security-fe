import React from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { Error as ErrorIcon, Refresh as RefreshIcon } from '@mui/icons-material';

/**
 * Reusable ErrorState component for consistent error displays
 */
const ErrorState = ({ 
  message = 'An error occurred',
  title,
  action,
  actionLabel = 'Retry',
  severity = 'error',
  sx = {},
  ...props 
}) => {
  return (
    <Alert 
      severity={severity}
      icon={<ErrorIcon />}
      sx={{ 
        mb: 2,
        ...sx,
      }}
      {...props}
    >
      {title && (
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
          {title}
        </Typography>
      )}
      <Typography variant="body2">
        {message}
      </Typography>
      {action && (
        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={action}
          >
            {actionLabel}
          </Button>
        </Box>
      )}
    </Alert>
  );
};

export default ErrorState;

