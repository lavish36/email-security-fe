import React from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { apiUtils } from '../services/api';

const ScoreDisplay = ({ 
  score, 
  maxScore = 100, 
  size = 'large',
  showLabel = true,
  riskLevel = null
}) => {
  const theme = useTheme();

  const getScoreColor = (score) => {
    if (score >= 80) return theme.palette.success.main;
    if (score >= 60) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const formattedScore = apiUtils.formatScore(score);
  const percentage = (formattedScore / maxScore) * 100;
  const circleSize = size === 'large' ? 120 : size === 'medium' ? 80 : 60;
  const thickness = size === 'large' ? 4 : 3;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={circleSize}
          thickness={thickness}
          sx={{
            color: getScoreColor(formattedScore),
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
            flexDirection: 'column',
          }}
        >
          <Typography
            variant={size === 'large' ? 'h3' : size === 'medium' ? 'h5' : 'h6'}
            component="div"
            color="textPrimary"
            fontWeight="bold"
          >
            {formattedScore}
          </Typography>
          {size === 'large' && (
            <Typography variant="body2" color="textSecondary">
              /{maxScore}
            </Typography>
          )}
        </Box>
      </Box>
      
      {showLabel && (
        <Box>
          <Typography variant={size === 'large' ? 'h5' : 'h6'} fontWeight="medium">
            Security Score
          </Typography>
          {riskLevel && (
            <Typography 
              variant="body2" 
              color={apiUtils.getRiskLevelColor(riskLevel)}
              fontWeight="medium"
            >
              {apiUtils.formatRiskLevel(riskLevel)}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};

export default ScoreDisplay; 