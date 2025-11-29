import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  CircularProgress,
  Chip,
  useTheme,
} from '@mui/material';
import { apiUtils } from '../services/api';

const SecurityScoreCard = ({ score = 0, riskLevel = 'unknown', riskAssessment }) => {
  const theme = useTheme();

  const getScoreColor = (score) => {
    if (score >= 80) return theme.palette.success.main;
    if (score >= 60) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Good';
    if (score >= 70) return 'Fair';
    if (score >= 60) return 'Poor';
    return 'Critical';
  };

  const getRiskLevelLabel = (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low_risk':
        return 'Low Risk';
      case 'medium_risk':
        return 'Medium Risk';
      case 'high_risk':
        return 'High Risk';
      default:
        return 'Unknown Risk';
    }
  };

  const scoreColor = getScoreColor(score);
  const scoreLabel = getScoreLabel(score);
  const riskLevelLabel = getRiskLevelLabel(riskLevel);

  return (
    <Card sx={{ height: '100%', position: 'relative' }}>
      <CardContent sx={{ p: 3, textAlign: 'center' }}>
        {/* Score Circle */}
        <Box sx={{ position: 'relative', display: 'inline-flex', mb: 3 }}>
          <CircularProgress
            variant="determinate"
            value={score}
            size={120}
            thickness={8}
            sx={{
              color: scoreColor,
              '& .MuiCircularProgress-circle': {
                strokeLinecap: 'round',
              },
            }}
          />
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography
              variant="h3"
              component="div"
              sx={{
                fontWeight: 700,
                color: scoreColor,
              }}
            >
              {score}
            </Typography>
          </Box>
        </Box>

        {/* Score Label */}
        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: scoreColor,
            mb: 1,
          }}
        >
          {scoreLabel}
        </Typography>

        {/* Risk Level */}
        <Box sx={{ mb: 2 }}>
          <Chip
            label={riskLevelLabel}
            color={apiUtils.getRiskLevelColor(riskLevel)}
            variant="outlined"
            sx={{ fontWeight: 500 }}
          />
        </Box>

        {/* Score Description */}
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            mb: 2,
          }}
        >
          Overall security score based on all protocol checks
        </Typography>

        {/* Quick Stats */}
        {riskAssessment && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Quick Assessment
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Severity:
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {riskAssessment.severity || 'Unknown'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Action:
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {riskAssessment.action_required || 'None'}
              </Typography>
            </Box>
          </Box>
        )}

        {/* Score Breakdown Hint */}
        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary">
            Click on individual protocols below for detailed analysis
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SecurityScoreCard; 