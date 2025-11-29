import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Security as SecurityIcon,
  Email as EmailIcon,
  Verified as VerifiedIcon,
  Image as ImageIcon,
  Router as RouterIcon,
  Shield as ShieldIcon,
  Report as ReportIcon,
  Dns as DnsIcon,
  LocationOn as LocationOnIcon,
  Business as BusinessIcon,
  Warning as WarningIcon,
  AutoAwesome,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { domainSecurityAPI } from '../services/api';
import ScoreDisplay from './ScoreDisplay';
import StatusIndicator from './StatusIndicator';
import ProtocolCard from './ProtocolCard';
import PageLayout from './ui/PageLayout';
import LoadingState from './ui/LoadingState';
import ErrorState from './ui/ErrorState';
import { getSummaryText } from '../utils/summaryUtils';
import MarkdownText from './MarkdownText';

const SecurityDashboard = () => {
  const { domain } = useParams();
  const navigate = useNavigate();

  // Fetch overall security scan with enhanced options
  const {
    data: scanData,
    isLoading: isScanLoading,
    error: scanError,
    refetch: refetchScan,
  } = useQuery({
    queryKey: ['domainScan', domain],
    queryFn: () => domainSecurityAPI.scanDomain(domain, {
      include_whois: true,
      include_geolocation: true,
      include_threat_intel: true,
    }),
    enabled: !!domain,
    retry: 1,
  });

  const handleBack = () => {
    navigate('/');
  };

  const handleRefresh = () => {
    refetchScan();
  };

  const handleExport = () => {
    if (scanData?.data) {
      const dataStr = JSON.stringify(scanData.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${domain}-security-report.json`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  if (isScanLoading) {
    return (
      <PageLayout>
        <LoadingState 
          message={`Scanning ${domain}... This may take up to 2 minutes`}
          size={60}
        />
      </PageLayout>
    );
  }

  if (scanError) {
    return (
      <PageLayout>
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            variant="outlined"
          >
            Back to Scanner
          </Button>
        </Box>
        <ErrorState
          title="Failed to scan domain"
          message={scanError.message || 'An error occurred while scanning the domain'}
          action={handleRefresh}
          actionLabel="Retry"
        />
      </PageLayout>
    );
  }

  const data = scanData?.data;
  if (!data) {
    return (
      <PageLayout>
        <Alert severity="info">
          No data available for {domain}
        </Alert>
      </PageLayout>
    );
  }

  const protocolConfigs = [
    {
      key: 'spf',
      title: 'SPF (Sender Policy Framework)',
      description: 'Prevents email spoofing by defining authorized sending servers',
      icon: SecurityIcon,
      data: data.protocol_status?.spf,
    },
    {
      key: 'dkim',
      title: 'DKIM (DomainKeys Identified Mail)',
      description: 'Provides email authentication using cryptographic signatures',
      icon: VerifiedIcon,
      data: Array.isArray(data.protocol_status?.dkim) ? data.protocol_status.dkim[0] : data.protocol_status?.dkim,
    },
    {
      key: 'dmarc',
      title: 'DMARC (Domain-based Message Authentication)',
      description: 'Policy framework for email authentication and reporting',
      icon: EmailIcon,
      data: data.protocol_status?.dmarc,
    },
    {
      key: 'bimi',
      title: 'BIMI (Brand Indicators for Message Identification)',
      description: 'Displays brand logos in email clients for authenticated emails',
      icon: ImageIcon,
      data: data.protocol_status?.bimi,
    },
    {
      key: 'mx',
      title: 'MX Records',
      description: 'Mail exchange records for email routing',
      icon: RouterIcon,
      data: data.protocol_status?.mx,
    },
    {
      key: 'mtasts',
      title: 'MTA-STS',
      description: 'Mail Transfer Agent Strict Transport Security',
      icon: ShieldIcon,
      data: data.protocol_status?.mtasts,
    },
    {
      key: 'tlsrpt',
      title: 'TLS-RPT',
      description: 'TLS Reporting for monitoring email security',
      icon: ReportIcon,
      data: data.protocol_status?.tlsrpt,
    },
    {
      key: 'dnssec',
      title: 'DNSSEC',
      description: 'DNS Security Extensions for domain authentication',
      icon: DnsIcon,
      data: data.protocol_status?.dnssec,
    },
  ];

  return (
    <PageLayout maxWidth="lg">
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            variant="outlined"
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Typography variant="h4" sx={{ flexGrow: 1 }}>
            Security Analysis: {domain}
          </Typography>
          <Button
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            variant="outlined"
            sx={{ mr: 1 }}
          >
            Refresh
          </Button>
          <Button
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            variant="outlined"
          >
            Export
          </Button>
        </Box>
        
        <Typography variant="body2" color="text.secondary">
          Scanned on {new Date(data.scan_timestamp).toLocaleString()}
        </Typography>
      </Box>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Overall Score */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <ScoreDisplay 
                score={data.overall_score || data.score} 
                riskLevel={data.risk_level}
                size="large"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Risk Assessment */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <WarningIcon sx={{ mr: 1 }} />
                Risk Assessment
              </Typography>
              
              {data.risk_assessment && (
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <StatusIndicator status={data.risk_assessment.level} />
                    <Typography variant="h6" sx={{ ml: 2 }}>
                      {data.risk_assessment.severity} Risk
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {data.risk_assessment.description}
                  </Typography>
                  
                  <Typography variant="body2" color="primary" fontWeight="medium">
                    Action Required: {data.risk_assessment.action_required}
                  </Typography>

                  {data.risk_assessment.critical_vulnerabilities && 
                   data.risk_assessment.critical_vulnerabilities.length > 0 && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Critical Vulnerabilities:
                      </Typography>
                      <List dense>
                        {data.risk_assessment.critical_vulnerabilities.map((vuln, index) => (
                          <ListItem key={index} sx={{ py: 0 }}>
                            <ListItemText primary={vuln} />
                          </ListItem>
                        ))}
                      </List>
                    </Alert>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Summary and Recommendations */}
      {(() => {
        const summaryData = getSummaryText(data);
        const hasArraySummary = Array.isArray(data.summary) && data.summary.length > 0;
        const hasSummary = summaryData.text || hasArraySummary;
        
        return (hasSummary || data.recommendations || data.warnings) && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {hasSummary && (
              <Grid item xs={12} md={summaryData.text ? 12 : 4}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <Typography variant="h6">
                        Summary
                      </Typography>
                      {summaryData.isAI && (
                        <Chip
                          icon={<AutoAwesome fontSize="small" />}
                          label="AI Analysis"
                          color="primary"
                          size="small"
                          sx={{ height: 24 }}
                        />
                      )}
                    </Box>
                    
                    {summaryData.text ? (
                      <Paper 
                        elevation={0} 
                        sx={{ 
                          p: 3, 
                          bgcolor: summaryData.isAI ? 'primary.50' : 'grey.50',
                          border: summaryData.isAI ? '1px solid' : 'none',
                          borderColor: summaryData.isAI ? 'primary.200' : 'transparent',
                        }}
                      >
                        <MarkdownText text={summaryData.text} variant="body2" />
                      </Paper>
                    ) : (
                      <List dense>
                        {data.summary.map((item, index) => (
                          <ListItem key={index} sx={{ py: 0.5 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <SecurityIcon fontSize="small" color="success" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={item}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}

          {data.recommendations && data.recommendations.length > 0 && (
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Recommendations
                  </Typography>
                  <List dense>
                    {data.recommendations.map((rec, index) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <SecurityIcon fontSize="small" color="info" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={rec}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          )}

          {data.warnings && data.warnings.length > 0 && (
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Warnings
                  </Typography>
                  <List dense>
                    {data.warnings.map((warning, index) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <WarningIcon fontSize="small" color="warning" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={warning}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
        );
      })()}

      {/* Protocol Status Cards */}
      <Typography variant="h5" sx={{ mb: 3 }}>
        Protocol Analysis
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {protocolConfigs.map((config) => (
          <Grid item xs={12} md={6} key={config.key}>
            <ProtocolCard
              title={config.title}
              description={config.description}
              data={config.data}
              icon={config.icon}
            />
          </Grid>
        ))}
      </Grid>

      {/* Additional Information */}
      <Grid container spacing={3}>
        {/* WHOIS Information */}
        {data.whois_info && (
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <BusinessIcon sx={{ mr: 1 }} />
                  Domain Information
                </Typography>
                
                <Box sx={{ '& > *': { mb: 1 } }}>
                  <Typography variant="body2">
                    <strong>Registrar:</strong> {data.whois_info.registrar}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Created:</strong> {new Date(data.whois_info.creation_date).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Expires:</strong> {new Date(data.whois_info.expiration_date).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2">
                    <strong>DNSSEC:</strong> {data.whois_info.dnssec ? 'Enabled' : 'Disabled'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Geolocation Information */}
        {data.geolocation_info && (
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <LocationOnIcon sx={{ mr: 1 }} />
                  Server Location
                </Typography>
                
                <Box sx={{ '& > *': { mb: 1 } }}>
                  <Typography variant="body2">
                    <strong>IP:</strong> {data.geolocation_info.ip}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Location:</strong> {data.geolocation_info.city}, {data.geolocation_info.region}, {data.geolocation_info.country}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Organization:</strong> {data.geolocation_info.org}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Timezone:</strong> {data.geolocation_info.timezone}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Threat Intelligence */}
        {data.threat_intelligence && (
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <ShieldIcon sx={{ mr: 1 }} />
                  Threat Intelligence
                </Typography>
                
                <Box sx={{ '& > *': { mb: 1 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <StatusIndicator 
                      status={data.threat_intelligence.blacklisted ? 'fail' : 'pass'} 
                      size="small"
                    />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {data.threat_intelligence.blacklisted ? 'Blacklisted' : 'Clean'}
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2">
                    <strong>Blacklists Checked:</strong> {data.threat_intelligence.blacklists_checked}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Risk Score:</strong> {data.threat_intelligence.risk_score}/100
                  </Typography>
                  <Typography variant="body2">
                    <strong>Malware Detections:</strong> {data.threat_intelligence.malware_detections}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Phishing Reports:</strong> {data.threat_intelligence.phishing_reports}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Scoring Breakdown */}
      {data.scoring_breakdown && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Scoring Breakdown
            </Typography>
            
            <Grid container spacing={2}>
              {Object.entries(data.scoring_breakdown).map(([category, scores]) => {
                if (category === 'penalties') return null;
                
                const percentage = scores.total_points > 0 
                  ? (scores.earned_points / scores.total_points) * 100 
                  : 0;
                
                return (
                  <Grid item xs={12} sm={6} md={4} key={category}>
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                          {category.replace('_', ' ')}
                        </Typography>
                        <Typography variant="body2">
                          {scores.earned_points}/{scores.total_points}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          width: '100%',
                          height: 8,
                          backgroundColor: 'grey.200',
                          borderRadius: 0,
                          overflow: 'hidden',
                        }}
                      >
                        <Box
                          sx={{
                            width: `${percentage}%`,
                            height: '100%',
                            backgroundColor: percentage >= 80 ? 'success.main' : 
                                           percentage >= 60 ? 'warning.main' : 'error.main',
                          }}
                        />
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </CardContent>
        </Card>
      )}
    </PageLayout>
  );
};

export default SecurityDashboard; 