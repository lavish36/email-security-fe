import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  CircularProgress,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  InputAdornment,
  TextField,
} from '@mui/material';
import {
  CloudOutlined as CloudIcon,
  DnsOutlined as DnsIcon,
  SecurityOutlined as SecurityIcon,
  EmailOutlined as EmailIcon,
  ExpandMore as ExpandMoreIcon,
  LaunchOutlined as LaunchIcon,
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { domainSecurityAPI } from '../services/api';

const GuidesHub = () => {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [providerGuide, setProviderGuide] = useState(null);
  const [spfGuide, setSpfGuide] = useState(null);
  const [dmarcGuide, setDmarcGuide] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const response = await domainSecurityAPI.getDNSProviders();
      if (response.success) {
        setProviders(response.data.providers || []);
      }
    } catch (err) {
      setError('Failed to load DNS providers');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Normalize external URLs to ensure proper protocol
  const getSafeUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  const fetchProviderGuide = async (providerSlug) => {
    setLoading(true);
    setError(null);
    try {
      const [generalResponse, spfResponse, dmarcResponse] = await Promise.all([
        domainSecurityAPI.getProviderGuide(providerSlug),
        domainSecurityAPI.getProviderSPFGuide(providerSlug),
        domainSecurityAPI.getProviderDMARCGuide(providerSlug),
      ]);

      if (generalResponse.success) setProviderGuide(generalResponse.data);
      if (spfResponse.success) setSpfGuide(spfResponse.data);
      if (dmarcResponse.success) setDmarcGuide(dmarcResponse.data);

      setSelectedProvider(providerSlug);
    } catch (err) {
      setError(`Failed to load guide for ${providerSlug}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderSetupSteps = (steps) => (
    <Stepper orientation="vertical">
      {steps?.map((step, index) => (
        <Step key={index} active>
          <StepLabel>
            <Typography variant="h6">{step.title}</Typography>
          </StepLabel>
          <StepContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {step.description}
            </Typography>
            <List dense>
              {step.instructions?.map((instruction, idx) => (
                <ListItem key={idx} sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Typography variant="body2" color="primary">
                      {idx + 1}.
                    </Typography>
                  </ListItemIcon>
                  <ListItemText primary={instruction} />
                </ListItem>
              ))}
            </List>
          </StepContent>
        </Step>
      ))}
    </Stepper>
  );

  const renderProviderGuide = () => {
    if (!providerGuide) return null;

    return (
      <Box>
        <Box sx={{ mb: 4 }}>
          <Button
            onClick={() => {
              setSelectedProvider(null);
              setProviderGuide(null);
              setSpfGuide(null);
              setDmarcGuide(null);
            }}
            startIcon={<ArrowBackIcon />}
            sx={{ mb: 2 }}
          >
            Back to Providers
          </Button>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              {providerGuide.provider} Setup Guide
            </Typography>
            <Chip label="Step-by-Step" color="primary" size="small" variant="outlined" />
          </Box>
        </Box>

        <Grid container spacing={4}>
          {/* General Setup */}
          <Grid item xs={12}>
            <Paper elevation={0} variant="outlined" sx={{ p: 0, overflow: 'hidden' }}>
              <Box sx={{ p: 2, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                  <DnsIcon sx={{ mr: 1, color: 'primary.main' }} />
                  General DNS Setup
                </Typography>
              </Box>
              <Box sx={{ p: 3 }}>
                {renderSetupSteps(providerGuide.steps)}
              </Box>
            </Paper>
          </Grid>

          {/* SPF Setup */}
          {spfGuide && (
            <Grid item xs={12} md={6}>
              <Paper elevation={0} variant="outlined" sx={{ height: '100%' }}>
                <Box sx={{ p: 2, bgcolor: 'primary.50', borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', color: 'primary.900' }}>
                    <SecurityIcon sx={{ mr: 1 }} />
                    SPF Setup
                  </Typography>
                </Box>
                <CardContent>
                  <List>
                    {spfGuide.steps?.map((step, index) => (
                      <ListItem key={index} alignItems="flex-start">
                        <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            {index + 1}.
                          </Typography>
                        </ListItemIcon>
                        <ListItemText primary={step} />
                      </ListItem>
                    ))}
                  </List>

                  {spfGuide.tips && spfGuide.tips.length > 0 && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                        Pro Tips:
                      </Typography>
                      <List dense sx={{ p: 0 }}>
                        {spfGuide.tips.map((tip, index) => (
                          <ListItem key={index} sx={{ py: 0, px: 0 }}>
                            <ListItemText primary={`• ${tip}`} />
                          </ListItem>
                        ))}
                      </List>
                    </Alert>
                  )}
                </CardContent>
              </Paper>
            </Grid>
          )}

          {/* DMARC Setup */}
          {dmarcGuide && (
            <Grid item xs={12} md={6}>
              <Paper elevation={0} variant="outlined" sx={{ height: '100%' }}>
                <Box sx={{ p: 2, bgcolor: 'warning.50', borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', color: 'warning.900' }}>
                    <EmailIcon sx={{ mr: 1 }} />
                    DMARC Setup
                  </Typography>
                </Box>
                <CardContent>
                  <List>
                    {dmarcGuide.steps?.map((step, index) => (
                      <ListItem key={index} alignItems="flex-start">
                        <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                            {index + 1}.
                          </Typography>
                        </ListItemIcon>
                        <ListItemText primary={step} />
                      </ListItem>
                    ))}
                  </List>

                  {dmarcGuide.tips && dmarcGuide.tips.length > 0 && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                        Important:
                      </Typography>
                      <List dense sx={{ p: 0 }}>
                        {dmarcGuide.tips.map((tip, index) => (
                          <ListItem key={index} sx={{ py: 0, px: 0 }}>
                            <ListItemText primary={`• ${tip}`} />
                          </ListItem>
                        ))}
                      </List>
                    </Alert>
                  )}
                </CardContent>
              </Paper>
            </Grid>
          )}

          {/* Additional Information */}
          <Grid item xs={12}>
            <Accordion variant="outlined" sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>Tips & Common Issues</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={4}>
                  {providerGuide.tips && (
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600, color: 'success.main' }}>
                        Success Tips
                      </Typography>
                      <List dense>
                        {providerGuide.tips.map((tip, index) => (
                          <ListItem key={index} sx={{ py: 1 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <Typography>💡</Typography>
                            </ListItemIcon>
                            <ListItemText primary={tip} />
                          </ListItem>
                        ))}
                      </List>
                    </Grid>
                  )}

                  {providerGuide.common_issues && (
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600, color: 'error.main' }}>
                        Common Pitfalls
                      </Typography>
                      <List dense>
                        {providerGuide.common_issues.map((issue, index) => (
                          <ListItem key={index} sx={{ py: 1 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <Typography>⚠️</Typography>
                            </ListItemIcon>
                            <ListItemText primary={issue} />
                          </ListItem>
                        ))}
                      </List>
                    </Grid>
                  )}
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Helpful Resources */}
          <Grid item xs={12}>
            <Paper variant="outlined" sx={{ p: 3, bgcolor: 'grey.50' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Official Documentation
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <Button
                  variant="outlined"
                  href="https://dmarc.org/overview/"
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<LaunchIcon />}
                >
                  DMARC Overview
                </Button>
                <Button
                  variant="outlined"
                  href="https://www.openspf.org/Introduction"
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<LaunchIcon />}
                >
                  SPF Introduction
                </Button>
                <Button
                  variant="outlined"
                  href="https://datatracker.ietf.org/doc/html/rfc8461"
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<LaunchIcon />}
                >
                  MTA-STS (RFC 8461)
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  if (loading && providers.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }



  const filteredProviders = providers.filter(provider =>
    provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    provider.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isPopular = (slug) => {
    const popular = ['cloudflare', 'aws-route53', 'godaddy', 'namecheap', 'google-domains', 'bluehost'];
    return popular.includes(slug);
  };

  const renderProviderCard = (provider) => (
    <Card
      key={provider.slug}
      elevation={0}
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: 'primary.main',
          transform: 'translateY(-4px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }
      }}
    >
      <CardContent sx={{ flexGrow: 1, p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CloudIcon sx={{ mr: 1.5, color: 'primary.main', fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {provider.name}
            </Typography>
          </Box>
          {isPopular(provider.slug) && (
            <Chip
              label="Popular"
              size="small"
              color="primary"
              variant="soft"
              sx={{
                bgcolor: 'primary.50',
                color: 'primary.700',
                fontWeight: 600,
                height: 24
              }}
            />
          )}
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 3,
            minHeight: 40, // Enforce min-height for alignment
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {provider.description || `Step-by-step DNS configuration guide for ${provider.name}.`}
        </Typography>

        <Box>
          <Typography variant="caption" sx={{ display: 'block', mb: 1, fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Supported Records
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {provider.supported_records?.slice(0, 4).map((record) => (
              <Chip
                key={record}
                label={record}
                size="small"
                variant="outlined"
                sx={{ borderRadius: 1, height: 24, fontSize: '0.75rem' }}
              />
            ))}
            {provider.supported_records?.length > 4 && (
              <Chip
                label={`+${provider.supported_records.length - 4}`}
                size="small"
                sx={{ borderRadius: 1, height: 24, fontSize: '0.75rem', bgcolor: 'grey.100' }}
              />
            )}
          </Box>
        </Box>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0, justifyContent: 'space-between' }}>
        <Button
          onClick={() => fetchProviderGuide(provider.slug)}
          disabled={loading}
          variant="contained"
          disableElevation
          fullWidth
          startIcon={<DnsIcon />}
        >
          View Guide
        </Button>
      </CardActions>
    </Card>
  );

  // ... (renderSetupSteps and renderProviderGuide remain mostly the same, maybe minor tweaks)

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {!selectedProvider ? (
        <Box>
          <Box sx={{ mb: 5, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
              DNS Provider Setup Guides
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mb: 4 }}>
              Select your DNS provider below to access comprehensive, step-by-step configuration guides for SPF, DKIM, and DMARC.
            </Typography>

            <TextField
              fullWidth
              placeholder="Search providers (e.g., Cloudflare, GoDaddy)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: 500, bgcolor: 'white' }}
            />
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={3} alignItems="stretch">
            {filteredProviders.map((provider) => (
              <Grid item xs={12} md={6} lg={4} key={provider.slug} sx={{ display: 'flex' }}>
                {renderProviderCard(provider)}
              </Grid>
            ))}
          </Grid>

          {filteredProviders.length === 0 && !loading && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography color="text.secondary">
                No providers found matching "{searchTerm}".
              </Typography>
            </Box>
          )}
        </Box>
      ) : (
        renderProviderGuide()
      )}
    </Container>
  );
};

export default GuidesHub; 