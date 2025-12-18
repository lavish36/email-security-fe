import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Fade,
  Tabs,
  Tab,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControlLabel,
  Switch,
  Tooltip,
  Zoom,
} from '@mui/material';
import PageLayout from './ui/PageLayout';
import {
  Search as SearchIcon,
  LocationOn as LocationOnIcon,
  Security as SecurityIcon,
  Info as InfoIcon,
  Public as PublicIcon,
  Business as BusinessIcon,
  Shield as ShieldIcon,
  Dns as DnsIcon,
  RocketLaunch as RocketLaunchIcon,
} from '@mui/icons-material';
import { domainSecurityAPI } from '../services/api';
import StatusIndicator from './StatusIndicator';

const IntelligenceHub = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState({});
  const [recentDomains, setRecentDomains] = useState([]);
  const [blacklistInfo, setBlacklistInfo] = useState(null);
  const [includeFalsePositives, setIncludeFalsePositives] = useState(false);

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

  // Load recent domains and blacklist info on component mount
  useEffect(() => {
    loadRecentDomains();
    fetchBlacklistInfo();
  }, []);

  const fetchBlacklistInfo = async () => {
    try {
      const response = await domainSecurityAPI.getBlacklistInfo();
      if (response.success) {
        setBlacklistInfo(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch blacklist info:', err);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setError(null);
  };

  const fetchData = async (type) => {
    if (!domain.trim()) {
      setError('Please enter a domain name');
      return;
    }

    setLoading(true);
    setError(null);

    // Save domain to recent domains
    saveToRecentDomains(domain.trim());

    try {
      let response;
      switch (type) {
        case 'whois':
          response = await domainSecurityAPI.getWHOIS(domain.trim());
          break;
        case 'geolocation':
          response = await domainSecurityAPI.getGeolocation(domain.trim());
          break;
        case 'threat':
          response = await domainSecurityAPI.getThreatIntelligence(domain.trim());
          break;
        case 'threat_detailed':
          response = await domainSecurityAPI.getDetailedThreatIntelligence(
            domain.trim(),
            { include_false_positives: includeFalsePositives }
          );
          break;
        case 'dns':
          response = await domainSecurityAPI.getDNSAnalysis(domain.trim());
          break;
        default:
          throw new Error('Invalid lookup type');
      }

      if (response.success) {
        setResults(prev => ({
          ...prev,
          [type]: response.data
        }));
      } else {
        setError(response.message || `Failed to fetch ${type} data`);
      }
    } catch (err) {
      setError(err.message || `Failed to fetch ${type} data`);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { label: 'WHOIS', icon: <BusinessIcon />, type: 'whois', description: 'Domain registration and ownership details' },
    { label: 'Geolocation', icon: <LocationOnIcon />, type: 'geolocation', description: 'Physical location of mail servers' },
    { label: 'Threat Intel', icon: <SecurityIcon />, type: 'threat', description: 'Reputation and blacklist status' },
    { label: 'Detailed Threats', icon: <ShieldIcon />, type: 'threat_detailed', description: 'Deep analysis of security threats' },
    { label: 'DNS Analysis', icon: <DnsIcon />, type: 'dns', description: 'Comprehensive DNS record inspection' },
  ];

  const renderWHOISResults = () => {
    const data = results.whois;
    if (!data) return null;

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
            <BusinessIcon sx={{ mr: 1 }} />
            Domain Information
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Box sx={{ '& > *': { mb: 2 } }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Domain
                  </Typography>
                  <Typography variant="body1">{data.domain}</Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Registrar
                  </Typography>
                  <Typography variant="body1">{data.registrar}</Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Creation Date
                  </Typography>
                  <Typography variant="body1">
                    {new Date(data.creation_date).toLocaleDateString()}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Expiration Date
                  </Typography>
                  <Typography variant="body1">
                    {new Date(data.expiration_date).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ '& > *': { mb: 2 } }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Last Updated
                  </Typography>
                  <Typography variant="body1">
                    {new Date(data.updated_date).toLocaleDateString()}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    DNSSEC
                  </Typography>
                  <StatusIndicator status={data.dnssec ? 'pass' : 'fail'} size="small" />
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Status
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {data.status?.map((status, index) => (
                      <Chip key={index} label={status} size="small" />
                    ))}
                  </Box>
                </Box>

                {data.name_servers && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Name Servers
                    </Typography>
                    <List dense>
                      {data.name_servers.map((ns, index) => (
                        <ListItem key={index} sx={{ py: 0 }}>
                          <ListItemText primary={ns} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  };

  const renderGeolocationResults = () => {
    const data = results.geolocation;
    if (!data) return null;

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
            <LocationOnIcon sx={{ mr: 1 }} />
            Mail Server Geolocation
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Domain:</strong> {data.domain} • <strong>Servers:</strong> {data.count ?? (data.mail_servers?.length || 0)}
            </Typography>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>MX Server</TableCell>
                  <TableCell>IP</TableCell>
                  <TableCell>Country</TableCell>
                  <TableCell>Region</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Timezone</TableCell>
                  <TableCell>ISP/Org</TableCell>
                  <TableCell>Coordinates</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data.mail_servers || []).map((srv, idx) => (
                  <TableRow key={`${srv.mx_server || srv.ip || idx}-${idx}`}>
                    <TableCell>{srv.mx_server || '-'}</TableCell>
                    <TableCell>{srv.ip_address || srv.ip || '-'}</TableCell>
                    <TableCell>{srv.country || '-'}</TableCell>
                    <TableCell>{srv.region || '-'}</TableCell>
                    <TableCell>{srv.city || '-'}</TableCell>
                    <TableCell>{srv.timezone || '-'}</TableCell>
                    <TableCell>{[srv.isp, srv.org].filter(Boolean).join(' / ') || '-'}</TableCell>
                    <TableCell>
                      {(srv.latitude !== undefined && srv.longitude !== undefined)
                        ? `${srv.latitude}, ${srv.longitude}`
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    );
  };

  const renderThreatResults = () => {
    const data = results.threat || results.threat_detailed;
    if (!data) return null;

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
            <SecurityIcon sx={{ mr: 1 }} />
            Threat Intelligence
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <StatusIndicator
                  status={data.blacklisted ? 'fail' : 'pass'}
                  size="medium"
                />
                <Typography variant="h6" sx={{ mt: 1 }}>
                  {data.blacklisted ? 'Blacklisted' : 'Clean'}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={9}>
              <Box sx={{ '& > *': { mb: 1 } }}>
                <Typography variant="body2">
                  <strong>Risk Score:</strong> {data.risk_score || data.reputation_score}/100
                </Typography>
                <Typography variant="body2">
                  <strong>Blacklists Checked:</strong> {data.blacklist_count || data.blacklists_checked}
                </Typography>
                {data.malware_detections !== undefined && (
                  <Typography variant="body2">
                    <strong>Malware Detections:</strong> {data.malware_detections}
                  </Typography>
                )}
                {data.phishing_reports !== undefined && (
                  <Typography variant="body2">
                    <strong>Phishing Reports:</strong> {data.phishing_reports}
                  </Typography>
                )}
                {data.spam_reports !== undefined && (
                  <Typography variant="body2">
                    <strong>Spam Reports:</strong> {data.spam_reports}
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                  <strong>Last Checked:</strong> {new Date(data.timestamp).toLocaleString()}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {data.blacklists && data.blacklists.length > 0 && (
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 2 }}>
                Blacklist Details
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Blacklist</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Severity</TableCell>
                      <TableCell>Description</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.blacklists.map((blacklist, index) => (
                      <TableRow key={index}>
                        <TableCell>{blacklist.name}</TableCell>
                        <TableCell>
                          <StatusIndicator
                            status={blacklist.listed ? 'fail' : 'pass'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={blacklist.severity}
                            size="small"
                            color={
                              blacklist.severity === 'high' ? 'error' :
                                blacklist.severity === 'medium' ? 'warning' : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>{blacklist.description}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {data.details && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Analysis Details:</strong> Checked {data.details.total_blacklists_checked} blacklists
                with {data.details.successful_checks} successful checks.
                {data.details.false_positives_ignored && ' False positives have been filtered out.'}
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderDNSResults = () => {
    const data = results.dns;
    if (!data) return null;

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
            <DnsIcon sx={{ mr: 1 }} />
            DNS Records Analysis
          </Typography>

          <Grid container spacing={3}>
            {data.a_records && data.a_records.length > 0 && (
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    A Records
                  </Typography>
                  <List dense>
                    {data.a_records.map((record, index) => (
                      <ListItem key={index} sx={{ py: 0 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <PublicIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={record} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}

            {data.aaaa_records && data.aaaa_records.length > 0 && (
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    AAAA Records (IPv6)
                  </Typography>
                  <List dense>
                    {data.aaaa_records.map((record, index) => (
                      <ListItem key={index} sx={{ py: 0 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <PublicIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={record} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}

            {data.mx_records && data.mx_records.length > 0 && (
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    MX Records
                  </Typography>
                  <List dense>
                    {data.mx_records.map((record, index) => (
                      <ListItem key={index} sx={{ py: 0 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <PublicIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${record.preference} ${record.exchange}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}

            {data.ns_records && data.ns_records.length > 0 && (
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    NS Records
                  </Typography>
                  <List dense>
                    {data.ns_records.map((record, index) => (
                      <ListItem key={index} sx={{ py: 0 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <DnsIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={record} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}

            {data.txt_records && data.txt_records.length > 0 && (
              <Grid item xs={12}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    TXT Records
                  </Typography>
                  <List dense>
                    {data.txt_records.map((record, index) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <InfoIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={record}
                          primaryTypographyProps={{
                            fontFamily: 'monospace',
                            fontSize: '0.875rem',
                            wordBreak: 'break-all'
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}
          </Grid>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Analysis completed on {new Date(data.timestamp).toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
    );
  };

  const renderResults = () => {
    const currentTab = tabs[activeTab];

    switch (currentTab.type) {
      case 'whois':
        return renderWHOISResults();
      case 'geolocation':
        return renderGeolocationResults();
      case 'threat':
      case 'threat_detailed':
        return renderThreatResults();
      case 'dns':
        return renderDNSResults();
      default:
        return null;
    }
  };

  return (
    <PageLayout maxWidth="lg">
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Fade in timeout={800}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 0,
                overflow: 'hidden',
                mb: 3,
              }}
            >
              <CardContent sx={{
                py: { xs: 8, md: 12 },
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 400
              }}>
                <Fade in timeout={1000}>
                  <Box>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 4,
                        mb: 4,
                        borderRadius: '50%',
                        bgcolor: 'rgba(255, 152, 0, 0.1)',
                        color: 'warning.main',
                        position: 'relative',
                      }}
                    >
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          borderRadius: '50%',
                          border: '2px solid',
                          borderColor: 'warning.main',
                          opacity: 0.3,
                          animation: 'pulse 2s infinite',
                          '@keyframes pulse': {
                            '0%': { transform: 'scale(1)', opacity: 0.3 },
                            '50%': { transform: 'scale(1.1)', opacity: 0.1 },
                            '100%': { transform: 'scale(1)', opacity: 0.3 },
                          },
                        }}
                      />
                      <RocketLaunchIcon sx={{ fontSize: 64 }} />
                    </Box>

                    <Typography variant="h3" gutterBottom sx={{ fontWeight: 800, mb: 2 }}>
                      Intelligence Hub
                      <Box component="span" sx={{ color: 'warning.main', display: 'block' }}>Coming Soon</Box>
                    </Typography>

                    <Typography
                      variant="h6"
                      color="text.secondary"
                      sx={{
                        maxWidth: 600,
                        mx: 'auto',
                        mb: 5,
                        fontWeight: 400,
                        lineHeight: 1.6
                      }}
                    >
                      Get comprehensive insights into domain reputation, geolocation, and security threats in one place.
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        disabled
                        startIcon={<SecurityIcon />}
                        sx={{ borderRadius: 2 }}
                      >
                        Threat Analysis
                      </Button>
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        disabled
                        startIcon={<LocationOnIcon />}
                        sx={{ borderRadius: 2 }}
                      >
                        Geolocation
                      </Button>
                    </Box>
                  </Box>
                </Fade>
              </CardContent>
            </Card>
          </Fade>
        </Grid>
      </Grid>

      {false && (
        <div>
          <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
            Domain Intelligence Hub
          </Typography>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
                <TextField
                  label="Domain Name"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="example.com"
                  size="small"
                  sx={{ minWidth: 200, flexGrow: 1 }}
                />

                {activeTab === 3 && ( // Detailed Threats tab
                  <FormControlLabel
                    control={
                      <Switch
                        checked={includeFalsePositives}
                        onChange={(e) => setIncludeFalsePositives(e.target.checked)}
                      />
                    }
                    label="Include False Positives"
                  />
                )}
              </Box>

              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ mb: 3 }}
              >
                {tabs.map((tab, index) => (
                  <Tab
                    key={index}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {tab.label}
                        <Tooltip title={tab.description} arrow placement="top">
                          <InfoIcon sx={{ fontSize: 16, color: 'action.active', opacity: 0.7, '&:hover': { opacity: 1 } }} />
                        </Tooltip>
                      </Box>
                    }
                    icon={tab.icon}
                    iconPosition="start"
                  />
                ))}
              </Tabs>

              <Box sx={{ mb: 3 }}>
                <Button
                  variant="contained"
                  onClick={() => fetchData(tabs[activeTab].type)}
                  disabled={loading || !domain.trim()}
                  startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                  sx={{ mr: 2 }}
                >
                  {loading ? 'Analyzing...' : `Analyze ${tabs[activeTab].label}`}
                </Button>

                {recentDomains.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Recent domains:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {recentDomains.map((recentDomain) => (
                        <Chip
                          key={recentDomain}
                          label={recentDomain}
                          size="small"
                          onClick={() => setDomain(recentDomain)}
                          clickable
                        />
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              {renderResults()}
            </CardContent>
          </Card>

          {/* Blacklist Information */}
          {blacklistInfo && activeTab >= 2 && activeTab <= 3 && (
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Available Blacklists ({blacklistInfo.total_blacklists})
                </Typography>

                <Grid container spacing={2}>
                  {blacklistInfo.categories?.map((category) => (
                    <Grid item key={category} xs={6} sm={3}>
                      <Chip label={category} variant="outlined" />
                    </Grid>
                  ))}
                </Grid>

                {blacklistInfo.blacklists && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      Blacklist Details
                    </Typography>
                    <List dense>
                      {blacklistInfo.blacklists.slice(0, 5).map((blacklist, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <Chip
                              label={blacklist.severity}
                              size="small"
                              color={
                                blacklist.severity === 'high' ? 'error' :
                                  blacklist.severity === 'medium' ? 'warning' : 'default'
                              }
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={blacklist.name}
                            secondary={blacklist.description}
                          />
                        </ListItem>
                      ))}
                    </List>
                    {blacklistInfo.blacklists.length > 5 && (
                      <Typography variant="body2" color="text.secondary">
                        And {blacklistInfo.blacklists.length - 5} more...
                      </Typography>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </PageLayout>
  );
};

export default IntelligenceHub; 