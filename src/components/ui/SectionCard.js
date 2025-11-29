import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

/**
 * Reusable SectionCard component for consistent card styling
 */
const SectionCard = ({ 
  title,
  subtitle,
  icon,
  children, 
  actions,
  sx = {},
  cardContentProps = {},
  ...props 
}) => {
  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...sx,
      }}
      {...props}
    >
      <CardContent 
        sx={{ 
          p: 3,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
        {...cardContentProps}
      >
        {(title || icon) && (
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            {icon && (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {icon}
              </Box>
            )}
            <Box sx={{ flexGrow: 1 }}>
              {title && (
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>
        )}
        
        <Box sx={{ flexGrow: 1 }}>
          {children}
        </Box>
        
        {actions && (
          <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            {actions}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default SectionCard;

