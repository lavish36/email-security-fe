import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { apiUtils } from '../services/api';

const SecurityCheckCard = ({ check, isExpanded, onToggle, scanData }) => {
  // Fetch detailed data for this check
  const {
    data: detailedData,
    isLoading: isDetailedLoading,
    error: detailedError,
  } = useQuery({
    queryKey: check.queryKey,
    queryFn: check.endpoint,
    enabled: isExpanded && !scanData,
    retry: 1,
  });

  const data = scanData || detailedData?.data;
  const status = data?.status || 'unknown';
  const score = data?.score || 0;
  const exists = data?.exists;

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass':
      case 'success':
        return <CheckCircleIcon color="success" />;
      case 'warning':
      case 'partial':
        return <WarningIcon color="warning" />;
      case 'fail':
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <InfoIcon color="info" />;
    }
  };

  const getStatusColor = (status) => {
    return apiUtils.getStatusColor(status);
  };

  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass':
      case 'success':
        return 'Pass';
      case 'warning':
      case 'partial':
        return 'Warning';
      case 'fail':
      case 'error':
        return 'Fail';
      default:
        return 'Unknown';
    }
  };

  const renderDetails = () => {
    if (isDetailedLoading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={24} />
        </Box>
      );
    }

    if (detailedError) {
      return (
        <Alert severity="error" sx={{ mt: 2 }}>
          Failed to load detailed information: {detailedError.message}
        </Alert>
      );
    }

    if (!data) {
      return (
        <Alert severity="info" sx={{ mt: 2 }}>
          No detailed information available
        </Alert>
      );
    }

    return (
      <Box sx={{ mt: 2 }}>
        {/* Basic Information */}
        <List dense>
          <ListItem>
            <ListItemIcon>
              <SecurityIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Status"
              secondary={
                <Chip
                  label={getStatusLabel(status)}
                  color={getStatusColor(status)}
                  size="small"
                />
              }
            />
          </ListItem>
          
          {exists !== undefined && (
            <ListItem>
              <ListItemIcon>
                <InfoIcon color="info" />
              </ListItemIcon>
              <ListItemText
                primary="Record Exists"
                secondary={exists ? 'Yes' : 'No'}
              />
            </ListItem>
          )}

          {score !== undefined && (
            <ListItem>
              <ListItemIcon>
                <InfoIcon color="info" />
              </ListItemIcon>
              <ListItemText
                primary="Score"
                secondary={`${apiUtils.formatScore(score)}/100`}
              />
            </ListItem>
          )}
        </List>

        {/* Record Content */}
        {data.record && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Record Content
            </Typography>
            <Box
              sx={{
                p: 2,
                backgroundColor: 'grey.50',
                borderRadius: 0,
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                wordBreak: 'break-all',
              }}
            >
              {data.record}
            </Box>
          </>
        )}

        {/* DKIM Selectors */}
        {Array.isArray(data) && data.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              DKIM Selectors
            </Typography>
            <List dense>
              {data.map((selector, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    {getStatusIcon(selector.status)}
                  </ListItemIcon>
                  <ListItemText
                    primary={`Selector: ${selector.selector}`}
                    secondary={`Status: ${getStatusLabel(selector.status)}`}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}

        {/* Policy Information */}
        {data.policy && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Policy Settings
            </Typography>
            <List dense>
              <ListItem>
                <ListItemText
                  primary="Policy"
                  secondary={data.policy}
                />
              </ListItem>
              {data.pct && (
                <ListItem>
                  <ListItemText
                    primary="Percentage"
                    secondary={`${data.pct}%`}
                  />
                </ListItem>
              )}
            </List>
          </>
        )}

        {/* Recommendations */}
        {data.recommendations && data.recommendations.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Recommendations
            </Typography>
            <List dense>
              {data.recommendations.map((rec, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <InfoIcon color="info" />
                  </ListItemIcon>
                  <ListItemText
                    primary={rec.title || `Recommendation ${index + 1}`}
                    secondary={rec.description || rec}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}

        {/* Issues */}
        {data.issues && data.issues.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Issues Found
            </Typography>
            <List dense>
              {data.issues.map((issue, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <ErrorIcon color="error" />
                  </ListItemIcon>
                  <ListItemText
                    primary={issue.title || `Issue ${index + 1}`}
                    secondary={issue.description || issue}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}
      </Box>
    );
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 2, flexGrow: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              {check.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {check.description}
            </Typography>
          </Box>
          <IconButton
            onClick={onToggle}
            sx={{
              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s',
            }}
          >
            <ExpandMoreIcon />
          </IconButton>
        </Box>

        {/* Status Summary */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          {getStatusIcon(status)}
          <Chip
            label={getStatusLabel(status)}
            color={getStatusColor(status)}
            size="small"
          />
          {score !== undefined && (
            <Chip
              label={`${apiUtils.formatScore(score)}/100`}
              variant="outlined"
              size="small"
            />
          )}
        </Box>

        {/* Expandable Details */}
        <Collapse in={isExpanded}>
          {renderDetails()}
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default SecurityCheckCard; 