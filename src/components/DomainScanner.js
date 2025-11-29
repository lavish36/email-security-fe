import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Paper,
  FormControlLabel,
  Checkbox,
  Chip,
  Card,
  CardContent,
  Fade,
  Zoom,
  Tooltip,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Search as SearchIcon,
  VerifiedUser as VerifiedUserIcon,
  Lock as LockIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';
import { useDomainScanner } from '../hooks/useDomainScanner';
import FastScanButton from './FastScanButton';
import ScanResults from './ScanResults';
import PageLayout from './ui/PageLayout';

const DomainScanner = () => {
  const {
    domain,
    isLoading,
    error,
    recentDomains,
    setDomain,
    handleScan,
    handleKeyPress,
    loadRecentDomains,
  } = useDomainScanner();

  const [results, setResults] = useState(null);
  const [scanType, setScanType] = useState('full');
  const [fullScanLoading] = useState(false);
  const [scanOptions, setScanOptions] = useState({
    include_whois: false,
    include_geolocation: false,
    include_threat_intel: false,
  });

  // Load recent domains on component mount
  useEffect(() => {
    loadRecentDomains();
  }, [loadRecentDomains]);

  const handleFullScan = async () => {
    if (!domain.trim()) return;
    handleScan(domain);
  };

  const handleScanComplete = (scanResults, type) => {
    setResults(scanResults);
    setScanType(type);
  };

  const hasScanOptions = scanOptions.include_whois || scanOptions.include_geolocation || scanOptions.include_threat_intel;

  const protocolCards = [
    { name: 'SPF', description: 'Sender Policy Framework', icon: <SecurityIcon />, color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
    { name: 'DKIM', description: 'DomainKeys Identified Mail', icon: <VerifiedUserIcon />, color: '#10b981', gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
    { name: 'DMARC', description: 'Domain-based Message Authentication', icon: <LockIcon />, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
    { name: 'BIMI', description: 'Brand Indicators', icon: <CheckCircleIcon />, color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)' },
    { name: 'MTA-STS', description: 'Mail Transfer Agent Security', icon: <SecurityIcon />, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' },
    { name: 'TLS-RPT', description: 'TLS Reporting', icon: <InfoIcon />, color: '#06b6d4', gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
  ];

  return (
    <PageLayout maxWidth="lg">
      {/* Hero Section with Gradient */}
      <Box
        className="fade-in"
        sx={{
          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)',
          borderRadius: 3,
          p: { xs: 2, md: 3 },
          mb: 3,
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid rgba(37, 99, 235, 0.1)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-50%',
            right: '-10%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.15) 0%, transparent 70%)',
            borderRadius: '50%',
            animation: 'float 6s ease-in-out infinite',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: '-30%',
            left: '-5%',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(124, 58, 237, 0.12) 0%, transparent 70%)',
            borderRadius: '50%',
            animation: 'float 8s ease-in-out infinite reverse',
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography
            variant="h2"
            className="slide-up"
            sx={{
              fontWeight: 800,
              fontSize: { xs: '1rem', md: '2rem' },
              mb: 2,
              background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.02em',
            }}
          >
            Email Security Scanner
          </Typography>
          <Typography
            variant="h5"
            className="slide-up"
            sx={{
              color: 'text.secondary',
              fontSize: { xs: '1rem', md: '1rem' },
              mb: 2,
              maxWidth: 700,
              mx: 'auto',
              fontWeight: 500,
              animationDelay: '0.1s',
            }}
          >
            Comprehensive security analysis for your domain
          </Typography>
          <Typography
            variant="body1"
            className="slide-up"
            sx={{
              color: 'text.secondary',
              maxWidth: 800,
              mx: 'auto',
              fontSize: '1rem',
              lineHeight: 1.2,
              animationDelay: '0.2s',
            }}
          >
            Check SPF, DKIM, DMARC, and more with detailed insights and actionable recommendations
          </Typography>
        </Box>
      </Box>

      {/* Main Scanner Card */}
      <Card
        className="scale-in glass"
        elevation={2}
        sx={{
          mb: 6,
          overflow: 'hidden',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.5)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          {/* Search Input Section */}
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 600,
                mb: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <SearchIcon color="primary" />
              Scan Your Domain
            </Typography>

            <Box
              sx={{
                display: 'flex',
                gap: 2,
                mb: 3,
                flexDirection: { xs: 'column', sm: 'row' },
              }}
            >
              <TextField
                fullWidth
                placeholder="example.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading || fullScanLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0,
                    fontSize: '1.1rem',
                    height: { xs: '48px', sm: '56px' },
                    '&:hover fieldset': {
                      borderColor: 'primary.main',
                    },
                    '&.Mui-focused fieldset': {
                      borderWidth: 2,
                    },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <Box sx={{ mr: 1, display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                      <SecurityIcon />
                    </Box>
                  ),
                }}
              />
            </Box>

            {/* Scan Options */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 0,
                bgcolor: 'grey.50',
              }}
            >
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon fontSize="small" />
                Additional Scan Options
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={scanOptions.include_whois}
                        onChange={(e) => setScanOptions(prev => ({ ...prev, include_whois: e.target.checked }))}
                        disabled={isLoading || fullScanLoading}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          WHOIS
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Domain registration info
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={scanOptions.include_geolocation}
                        onChange={(e) => setScanOptions(prev => ({ ...prev, include_geolocation: e.target.checked }))}
                        disabled={isLoading || fullScanLoading}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Geolocation
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Server location data
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={scanOptions.include_threat_intel}
                        onChange={(e) => setScanOptions(prev => ({ ...prev, include_threat_intel: e.target.checked }))}
                        disabled={isLoading || fullScanLoading}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Threat Intel
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Security reputation
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Action Buttons */}
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                flexWrap: 'wrap',
                justifyContent: 'center',
                mb: 3,
              }}
            >
              <FastScanButton
                domain={domain}
                onScanComplete={handleScanComplete}
                disabled={isLoading || fullScanLoading || hasScanOptions}
              />
              <Tooltip 
                title={!hasScanOptions ? "Please select at least one scan option" : "Comprehensive security scan with AI-powered analysis"}
                arrow
              >
                <span>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    startIcon={
                      isLoading ? (
                        <CircularProgress size={20} color="inherit" sx={{ mr: 0.5 }} />
                      ) : (
                        <SecurityIcon />
                      )
                    }
                    onClick={handleFullScan}
                    disabled={!domain.trim() || isLoading || !hasScanOptions}
                    sx={{
                      position: 'relative',
                      minWidth: 220,
                      px: 4,
                      py: 1.75,
                      fontSize: '1rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      background: isLoading 
                        ? 'linear-gradient(135deg, #64748b 0%, #475569 100%)'
                        : 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
                      boxShadow: isLoading
                        ? '0 2px 8px rgba(0, 0, 0, 0.2)'
                        : '0 4px 16px rgba(37, 99, 235, 0.4)',
                      borderRadius: 0,
                      overflow: 'visible',
                      '&:hover:not(:disabled)': {
                        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
                        boxShadow: '0 8px 28px rgba(37, 99, 235, 0.5)',
                        transform: 'translateY(-2px)',
                      },
                      '&:active:not(:disabled)': {
                        transform: 'translateY(0)',
                        boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
                      },
                      '&:disabled': {
                        background: 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
                        color: 'rgba(255, 255, 255, 0.6)',
                        cursor: 'not-allowed',
                      },
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography component="span" sx={{ fontWeight: 600 }}>
                        {isLoading ? 'Scanning...' : 'Full Scan'}
                      </Typography>
                      {!isLoading && (
                        <Chip
                          icon={<AutoAwesomeIcon sx={{ fontSize: '14px !important' }} />}
                          label="AI"
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            bgcolor: 'rgba(255, 255, 255, 0.25)',
                            color: 'white',
                            border: '1px solid rgba(255, 255, 255, 0.3)',
                            '& .MuiChip-icon': {
                              color: 'white',
                              fontSize: '14px',
                            },
                            '& .MuiChip-label': {
                              px: 0.75,
                            },
                          }}
                        />
                      )}
                      {!isLoading && (
                        <Typography 
                          component="span" 
                          sx={{ 
                            fontSize: '0.75rem', 
                            opacity: 0.9,
                            fontWeight: 400,
                            ml: 0.5,
                          }}
                        >
                        </Typography>
                      )}
                    </Box>
                  </Button>
                </span>
              </Tooltip>
            </Box>

            {/* Loading States */}
            {(isLoading || fullScanLoading) && (
              <Alert
                severity="info"
                sx={{
                  mt: 2,
                  borderRadius: 0,
                  '& .MuiAlert-icon': {
                    alignItems: 'center',
                  },
                }}
              >
                <Typography variant="body2">
                  {fullScanLoading
                    ? 'Comprehensive domain security scanning in progress. This may take up to 1 minute to complete all protocol checks.'
                    : 'Fast scanning in progress. This will complete in 2-5 seconds.'}
                </Typography>
              </Alert>
            )}

            {/* Recent Domains */}
            {recentDomains.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Recently scanned:
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => {
                      localStorage.removeItem('recentDomains');
                      window.location.reload();
                    }}
                    sx={{ fontSize: '0.75rem', minWidth: 'auto' }}
                  >
                    Clear
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {recentDomains.map((recentDomain, index) => (
                    <Chip
                      key={index}
                      label={recentDomain}
                      onClick={() => handleScan(recentDomain)}
                      variant="outlined"
                      size="small"
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                          borderColor: 'primary.main',
                        },
                        transition: 'all 0.2s ease-in-out',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {error && (
              <Alert severity="error" sx={{ mt: 2, borderRadius: 0 }}>
                {error}
              </Alert>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Scan Type Indicator */}
      {results && (
        <Zoom in timeout={400}>
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Chip
              icon={scanType === 'fast' ? <SpeedIcon /> : <SecurityIcon />}
              label={`${scanType === 'fast' ? 'Fast' : 'Full'} Scan Results`}
              color={scanType === 'fast' ? 'success' : 'primary'}
              variant="outlined"
              sx={{
                fontSize: '1rem',
                padding: '12px 24px',
                height: 'auto',
                fontWeight: 600,
                borderWidth: 2,
              }}
            />
          </Box>
        </Zoom>
      )}

      {/* Security Protocols Cards */}
      <Box sx={{ mb: 5 }}>
        <Typography
          variant="h4"
          sx={{
            textAlign: 'center',
            mb: 4,
            fontWeight: 700,
            color: 'text.primary',
          }}
        >
          Security Protocols We Analyze
        </Typography>

        <Grid container spacing={3}>
          {protocolCards.map((protocol, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Zoom in timeout={600 + index * 100}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    border: '2px solid',
                    borderColor: 'divider',
                    borderRadius: 0,
                    backgroundColor: 'background.paper',
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: protocol.gradient || `linear-gradient(90deg, ${protocol.color}, ${protocol.color}dd)`,
                      transform: 'scaleX(0)',
                      transition: 'transform 0.3s ease-in-out',
                    },
                    '&:hover': {
                      borderColor: protocol.color,
                      transform: 'translateY(-8px)',
                      boxShadow: `0 12px 24px ${protocol.color}33`,
                      '&::before': {
                        transform: 'scaleX(1)',
                      },
                    },
                  }}
                >
                  <Box
                    sx={{
                      color: protocol.color,
                      mb: 2,
                      '& svg': {
                        fontSize: 40,
                      },
                    }}
                  >
                    {protocol.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {protocol.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {protocol.description}
                  </Typography>
                </Paper>
              </Zoom>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Results */}
      {results && (
        <Fade in timeout={600}>
          <Box>
            <ScanResults results={results} scanType={scanType} />
          </Box>
        </Fade>
      )}
    </PageLayout>
  );
};

export default DomainScanner;
