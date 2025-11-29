import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Paper,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Security,
  Search,
  CheckCircle,
  Warning,
  Error,
  ExpandMore,
  Info,
  Dns,
  Lock,
  Verified,
  Public,
  Code,
} from '@mui/icons-material';
import { domainSecurityAPI } from '../services/api';

const IndividualSecurityChecks = () => {
  const [domain, setDomain] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState({});
  const [recentDomains, setRecentDomains] = useState([]);
  const [runAllMode, setRunAllMode] = useState(false);

  // Load recent domains from localStorage
  const loadRecentDomains = () => {
    try {
      const stored = localStorage.getItem('recentDomains');
      if (stored) {
        setRecentDomains(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Failed to load recent domains:', err);
    }
  };

  // Save domain to recent domains
  const saveToRecentDomains = (domainName) => {
    try {
      const cleanDomain = domainName.trim().toLowerCase();
      const updated = [cleanDomain, ...recentDomains.filter(d => d !== cleanDomain)].slice(0, 5);
      setRecentDomains(updated);
      localStorage.setItem('recentDomains', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save recent domain:', err);
    }
  };

  // Load recent domains on component mount
  React.useEffect(() => {
    loadRecentDomains();
  }, []);

  const securityChecks = [
    { name: 'spf', label: 'SPF', fullName: 'Sender Policy Framework', description: 'Prevents email spoofing by defining authorized sending servers', icon: <Security />, color: 'primary' },
    { name: 'dkim', label: 'DKIM', fullName: 'DomainKeys Identified Mail', description: 'Provides email authentication using cryptographic signatures', icon: <Verified />, color: 'success' },
    { name: 'dmarc', label: 'DMARC', fullName: 'Domain-based Message Authentication', description: 'Policy framework for email authentication and reporting', icon: <Lock />, color: 'warning' },
    { name: 'bimi', label: 'BIMI', fullName: 'Brand Indicators', description: 'Displays brand logos in email clients for authenticated emails', icon: <Public />, color: 'info' },
    { name: 'tls', label: 'TLS', fullName: 'Transport Layer Security', description: 'Encrypts email communication between servers', icon: <Lock />, color: 'secondary' },
    { name: 'mx', label: 'MX', fullName: 'Mail Exchange', description: 'Mail exchange records for email routing', icon: <Dns />, color: 'primary' },
    { name: 'mtasts', label: 'MTA-STS', fullName: 'MTA Strict Transport Security', description: 'Enforces secure SMTP connections between mail servers', icon: <Security />, color: 'success' },
    { name: 'tlsrpt', label: 'TLS-RPT', fullName: 'TLS Reporting', description: 'Provides reporting on TLS connection failures', icon: <Code />, color: 'warning' },
    { name: 'dnssec', label: 'DNSSEC', fullName: 'DNS Security Extensions', description: 'DNS Security Extensions for DNS authentication', icon: <Verified />, color: 'info' },
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setError(null);
    setRunAllMode(false);
  };

  const checkSecurity = async (checkType) => {
    if (!domain.trim()) {
      setError('Please enter a domain name');
      return;
    }

    setLoading(true);
    setError(null);
    setRunAllMode(false);

    saveToRecentDomains(domain.trim());

    try {
      const response = await performCheck(checkType, domain.trim());
      if (response.success) {
        setResults(prev => ({ ...prev, [checkType]: response.data }));
      } else {
        setError(response.message || `Failed to check ${checkType.toUpperCase()}`);
      }
    } catch (err) {
      setError(err.message || `Failed to check ${checkType.toUpperCase()}`);
    } finally {
      setLoading(false);
    }
  };

  const runAllChecks = async () => {
    if (!domain.trim()) {
      setError('Please enter a domain name');
      return;
    }

    setLoading(true);
    setError(null);
    setRunAllMode(true);
    setResults({});

    saveToRecentDomains(domain.trim());

    const promises = securityChecks.map(async (check) => {
      try {
        const response = await performCheck(check.name, domain.trim());
        if (response.success) {
          setResults(prev => ({ ...prev, [check.name]: response.data }));
        }
      } catch (err) {
        console.error(`Failed check for ${check.name}:`, err);
      }
    });

    await Promise.all(promises);
    setLoading(false);
  };

  const performCheck = async (checkType, domainName) => {
    switch (checkType) {
      case 'spf': return await domainSecurityAPI.getSPF(domainName);
      case 'dkim': return await domainSecurityAPI.getDKIM(domainName);
      case 'dmarc': return await domainSecurityAPI.getDMARC(domainName);
      case 'bimi': return await domainSecurityAPI.getBIMI(domainName);
      case 'tls': return await domainSecurityAPI.getTLS(domainName);
      case 'mx': return await domainSecurityAPI.getMX(domainName);
      case 'mtasts': return await domainSecurityAPI.getMTASTS(domainName);
      case 'tlsrpt': return await domainSecurityAPI.getTLSRPT(domainName);
      case 'dnssec': return await domainSecurityAPI.getDNSSEC(domainName);
      default: throw new Error('Invalid security check type');
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass': case 'secure': case 'success': case 'valid': return <CheckCircle color="success" />;
      case 'warning': case 'partial': return <Warning color="warning" />;
      case 'fail': case 'insecure': case 'error': case 'invalid': return <Error color="error" />;
      default: return <Info color="info" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass': case 'secure': case 'success': case 'valid': return 'success';
      case 'warning': case 'partial': return 'warning';
      case 'fail': case 'insecure': case 'error': case 'invalid': return 'error';
      default: return 'info';
    }
  };

  const renderSPFResults = (data) => (
    <Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.secondary">Status</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {getStatusIcon(data.status)}
              <Chip label={data.status} color={getStatusColor(data.status)} size="small" />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.secondary">Record</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
              {data.record || 'No record found'}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      {data.warnings?.length > 0 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {data.warnings.map((w, i) => <div key={i}>{w}</div>)}
        </Alert>
      )}
    </Box>
  );

  const renderGenericResults = (data) => (
    <Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.secondary">Status</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {getStatusIcon(data.status)}
              <Chip label={data.status} color={getStatusColor(data.status)} size="small" />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.secondary">Record</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
              {data.record || 'No record found'}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      {data.warnings?.length > 0 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {data.warnings.map((w, i) => <div key={i}>{w}</div>)}
        </Alert>
      )}
    </Box>
  );

  const renderResults = (checkType, data) => {
    if (!data) return null;
    switch (checkType) {
      case 'spf': return renderSPFResults(data);
      default: return renderGenericResults(data);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 5, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Security Checkpoint
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Deep dive into specific email security protocols. Run individual checks or a comprehensive sweep.
        </Typography>
      </Box>

      <Paper elevation={0} variant="outlined" sx={{ p: 3, mb: 4, bgcolor: 'grey.50' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="Enter Domain"
              placeholder="example.com"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && checkSecurity(securityChecks[activeTab].name)}
              bg="white"
              sx={{ bgcolor: 'white' }}
            />
          </Grid>
          <Grid item xs={12} md={4} sx={{ display: 'flex', gap: 1 }}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={() => checkSecurity(securityChecks[activeTab].name)}
              disabled={loading || !domain.trim()}
              startIcon={!loading && <Search />}
            >
              Check {securityChecks[activeTab].label}
            </Button>
            <Button
              fullWidth
              variant="outlined"
              size="large"
              onClick={runAllChecks}
              disabled={loading || !domain.trim()}
              color="secondary"
            >
              Run All
            </Button>
          </Grid>
        </Grid>

        {recentDomains.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="caption" color="text.secondary">Recent:</Typography>
            {recentDomains.map((d, i) => (
              <Chip
                key={i}
                label={d}
                size="small"
                onClick={() => setDomain(d)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Box>
        )}
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {loading && <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>}

      {!runAllMode ? (
        <Box>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
          >
            {securityChecks.map((check) => (
              <Tab
                key={check.name}
                label={check.label}
                icon={check.icon}
                iconPosition="start"
                sx={{ minHeight: 60 }}
              />
            ))}
          </Tabs>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>{securityChecks[activeTab].fullName}</Typography>
            <Typography variant="body2" color="text.secondary">{securityChecks[activeTab].description}</Typography>
          </Box>

          {results[securityChecks[activeTab].name] && (
            <Paper elevation={0} variant="outlined" sx={{ p: 3 }}>
              {renderResults(securityChecks[activeTab].name, results[securityChecks[activeTab].name])}
            </Paper>
          )}
        </Box>
      ) : (
        <Box>
          <Typography variant="h5" sx={{ mb: 3 }}>Comprehensive Scan Results</Typography>
          {securityChecks.map((check) => {
            const result = results[check.name];
            if (!result) return null;
            return (
              <Accordion key={check.name} defaultExpanded variant="outlined" sx={{ mb: 2 }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2 }}>
                    {check.icon}
                    <Typography sx={{ width: '15%', flexShrink: 0, fontWeight: 600 }}>{check.label}</Typography>
                    <Typography sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>
                      {check.fullName}
                    </Typography>
                    <Box sx={{ ml: 'auto', mr: 2 }}>
                      {getStatusIcon(result.status)}
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  {renderResults(check.name, result)}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      )}
    </Container>
  );
};

export default IndividualSecurityChecks; 