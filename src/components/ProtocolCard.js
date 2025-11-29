import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Alert,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';
import StatusIndicator from './StatusIndicator';

const ProtocolCard = ({ 
  title, 
  description,
  data, 
  icon: Icon,
  defaultExpanded = false 
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const handleExpandClick = () => {
    setExpanded(!expanded);
  };

  if (!data) {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            {Icon && <Icon sx={{ mr: 1, color: 'text.secondary' }} />}
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              {title}
            </Typography>
            <StatusIndicator status="not_found" size="small" />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
          <Alert severity="info" sx={{ mt: 2 }}>
            No data available for this protocol
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Normalize common fields across different API shapes
  const normalizedStatus = String(data.status || '').toLowerCase();
  const normalizedRecord = data.record || data.record_value || null;
  const inferredExists = data.exists !== undefined
    ? data.exists
    : Boolean(normalizedRecord) || (normalizedStatus && normalizedStatus !== 'not_found' && normalizedStatus !== 'missing');

  const mxList = Array.isArray(data.mx_records) ? data.mx_records : (Array.isArray(data.records) ? data.records : []);

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          {Icon && <Icon sx={{ mr: 1, color: 'primary.main' }} />}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {title}
          </Typography>
          <StatusIndicator status={data.status} size="small" />
          <IconButton
            onClick={handleExpandClick}
            sx={{ ml: 1 }}
            size="small"
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {description}
        </Typography>

        {inferredExists ? (
          <Box>
            {normalizedRecord && (
              <Typography 
                variant="body2" 
                sx={{ 
                  fontFamily: 'monospace',
                  backgroundColor: 'grey.100',
                  p: 1,
                  borderRadius: 0,
                  mb: 2,
                  wordBreak: 'break-all'
                }}
              >
                {normalizedRecord}
              </Typography>
            )}

            <Collapse in={expanded} timeout="auto" unmountOnExit>
              {data.warnings && data.warnings.length > 0 && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Warnings:
                  </Typography>
                  <List dense>
                    {data.warnings.map((warning, index) => (
                      <ListItem key={index} sx={{ py: 0 }}>
                        <ListItemText primary={warning} />
                      </ListItem>
                    ))}
                  </List>
                </Alert>
              )}

              {data.recommendations && data.recommendations.length > 0 && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Recommendations:
                  </Typography>
                  <List dense>
                    {data.recommendations.map((rec, index) => (
                      <ListItem key={index} sx={{ py: 0 }}>
                        <ListItemText primary={rec} />
                      </ListItem>
                    ))}
                  </List>
                </Alert>
              )}

              {/* Additional protocol-specific details */}
              {data.mechanisms && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    SPF Mechanisms:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {data.mechanisms.map((mechanism, index) => (
                      <Typography
                        key={index}
                        variant="caption"
                        sx={{
                          backgroundColor: 'primary.light',
                          color: 'primary.contrastText',
                          px: 1,
                          py: 0.5,
                          borderRadius: 0,
                        }}
                      >
                        {mechanism}
                      </Typography>
                    ))}
                  </Box>
                </Box>
              )}

              {data.key_type && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2">
                    Key Type: {data.key_type.toUpperCase()}
                  </Typography>
                  {data.key_strength && (
                    <Typography variant="body2" color="text.secondary">
                      Key Strength: {data.key_strength} bits
                    </Typography>
                  )}
                </Box>
              )}

              {data.policy && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2">
                    DMARC Policy: {data.policy.toUpperCase()}
                  </Typography>
                  {data.subdomain_policy && (
                    <Typography variant="body2" color="text.secondary">
                      Subdomain Policy: {data.subdomain_policy.toUpperCase()}
                    </Typography>
                  )}
                </Box>
              )}

              {mxList && mxList.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    MX Records:
                  </Typography>
                  {mxList.map((mx, index) => (
                    <Typography key={index} variant="body2">
                      Priority {mx.preference ?? mx.priority}: {mx.exchange}
                    </Typography>
                  ))}
                </Box>
              )}
            </Collapse>
          </Box>
        ) : (
          <Alert severity="error">
            <Typography variant="body2">
              {title} record not found for this domain
            </Typography>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default ProtocolCard; 