import React from 'react';
import { Container } from '@mui/material';

/**
 * Reusable PageLayout component for consistent page structure
 * Provides consistent spacing and max-width constraints
 */
const PageLayout = ({ 
  children, 
  maxWidth = 'lg', 
  sx = {},
  containerProps = {},
  ...props 
}) => {
  return (
    <Container 
      maxWidth={maxWidth} 
      sx={{ 
        py: { xs: 2, md: 3 },
        px: { xs: 2, sm: 3, md: 4 },
        ...sx,
      }}
      {...containerProps}
      {...props}
    >
      {children}
    </Container>
  );
};

export default PageLayout;

