import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Reusable LoadingState component for consistent loading indicators
 */
const LoadingState = ({ 
  message = 'Loading...', 
  size = 60,
  fullScreen = false,
  sx = {},
  ...props 
}) => {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        ...(fullScreen && {
          minHeight: '100vh',
        }),
        ...sx,
      }}
      {...props}
    >
      <CircularProgress size={size} />
      {message && (
        <Typography variant="body1" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );

  return content;
};

export default LoadingState;

