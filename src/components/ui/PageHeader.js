import React from 'react';
import { Typography, Box } from '@mui/material';

/**
 * Reusable PageHeader component for consistent page titles
 */
const PageHeader = ({ 
  title, 
  subtitle, 
  description,
  actions,
  sx = {},
  ...props 
}) => {
  return (
    <Box 
      sx={{ 
        textAlign: 'center',
        mb: { xs: 2, md: 2 },
        ...sx,
      }}
      {...props}
    >
      <Typography
        variant="h1"
        sx={{
          fontSize: { xs: '1rem', md: '1.5rem' },
          fontWeight: 700,
          color: 'text.primary',
          mb: subtitle || description ? 1 : 0,
        }}
      >
        {title}
      </Typography>
      
      {subtitle && (
        <Typography
          variant="h5"
          sx={{
            color: 'text.secondary',
            mb: description ? 1 : 0,
            fontSize: { xs: '1.125rem', md: '1.25rem' },
          }}
        >
          {subtitle}
        </Typography>
      )}
      
      {description && (
        <Typography
          variant="body1"
          sx={{
            color: 'text.secondary',
            maxWidth: 800,
            mx: 'auto',
            lineHeight: 1.2,
            mb: actions ? 1 : 0,
          }}
        >
          {description}
        </Typography>
      )}
      
      {actions && (
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', gap: 2 }}>
          {actions}
        </Box>
      )}
    </Box>
  );
};

export default PageHeader;

