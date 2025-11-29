import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  Alert,
  Button,
  Fade,
  Zoom,
  Container,
} from '@mui/material';
import PageLayout from './ui/PageLayout';
import PageHeader from './ui/PageHeader';
import {
  Security,
  Speed,
  CheckCircle,
  Code,
  Book,
  Public,
  Business,
  GitHub,
  Email,
  Shield,
  Lock,
  VerifiedUser,
  Dns,
} from '@mui/icons-material';
import { domainSecurityAPI } from '../services/api';

const AboutPage = () => {
  const [apiInfo, setApiInfo] = useState(null);

  useEffect(() => {
    fetchApiInfo();
  }, []);

  const fetchApiInfo = async () => {
    try {
      const response = await domainSecurityAPI.getApiInfo();
      setApiInfo(response);
    } catch (err) {
      console.error('Failed to fetch API info:', err);
    }
  };

  const features = [
    {
      icon: <Security sx={{ fontSize: 40 }} color="primary" />,
      title: 'Comprehensive Security Analysis',
      description: 'Analyze SPF, DKIM, DMARC, BIMI, MTA-STS, TLS-RPT, MX records, and DNSSEC implementation.',
      color: '#1976d2',
    },
    {
      icon: <Speed sx={{ fontSize: 40 }} color="success" />,
      title: 'Fast & Efficient Scanning',
      description: 'Ultra-fast scanning with parallel execution and intelligent caching for quick results.',
      color: '#4caf50',
    },
    {
      icon: <Code sx={{ fontSize: 40 }} color="info" />,
      title: 'Record Generation',
      description: 'Generate SPF, DKIM, and DMARC records with proper configuration and best practices.',
      color: '#2196f3',
    },
    {
      icon: <Book sx={{ fontSize: 40 }} color="warning" />,
      title: 'Provider Guides',
      description: 'Step-by-step setup guides for popular DNS providers like Cloudflare, Route53, and more.',
      color: '#ff9800',
    },
    {
      icon: <Public sx={{ fontSize: 40 }} color="secondary" />,
      title: 'Intelligence & Lookups',
      description: 'WHOIS information, geolocation data, threat intelligence, and comprehensive DNS analysis.',
      color: '#9c27b0',
    },
    {
      icon: <Business sx={{ fontSize: 40 }} color="primary" />,
      title: 'Professional Interface',
      description: 'Modern, responsive design with real-time monitoring and detailed reporting capabilities.',
      color: '#1976d2',
    },
  ];

  const protocols = [
    {
      name: 'SPF',
      fullName: 'Sender Policy Framework',
      description: 'Prevents email spoofing by defining authorized sending servers',
      status: 'Essential',
      icon: <Security />,
    },
    {
      name: 'DKIM',
      fullName: 'DomainKeys Identified Mail',
      description: 'Provides email authentication using cryptographic signatures',
      status: 'Essential',
      icon: <VerifiedUser />,
    },
    {
      name: 'DMARC',
      fullName: 'Domain-based Message Authentication',
      description: 'Policy framework for email authentication and reporting',
      status: 'Recommended',
      icon: <Lock />,
    },
    {
      name: 'BIMI',
      fullName: 'Brand Indicators for Message Identification',
      description: 'Displays brand logos in email clients for authenticated emails',
      status: 'Optional',
      icon: <Shield />,
    },
    {
      name: 'MTA-STS',
      fullName: 'Mail Transfer Agent Strict Transport Security',
      description: 'Enforces secure SMTP connections between mail servers',
      status: 'Advanced',
      icon: <Security />,
    },
    {
      name: 'TLS-RPT',
      fullName: 'TLS Reporting',
      description: 'Provides reporting on TLS connection failures',
      status: 'Advanced',
      icon: <Dns />,
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Essential':
        return 'error';
      case 'Recommended':
        return 'warning';
      case 'Optional':
        return 'info';
      case 'Advanced':
        return 'success';
      default:
        return 'default';
    }
  };

  const steps = [
    {
      number: 1,
      title: 'Enter Domain',
      description: 'Simply enter your domain name and choose between fast scan or comprehensive analysis.',
      icon: <Security />,
    },
    {
      number: 2,
      title: 'Automated Analysis',
      description: 'Our system automatically checks all email security protocols and provides detailed analysis.',
      icon: <Speed />,
    },
    {
      number: 3,
      title: 'Get Results',
      description: 'Receive comprehensive reports with scores, recommendations, and actionable insights.',
      icon: <CheckCircle />,
    },
  ];

  return (
    <Box sx={{ width: '100%', backgroundColor: 'background.default' }}>
      <Container maxWidth="lg">
        <PageLayout maxWidth={false} sx={{ px: 0 }}>
          {/* Hero Section */}
          <Fade in timeout={600}>
            <Box
              sx={{
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(66, 165, 245, 0.05) 100%)',
                borderRadius: 0,
                p: { xs: 4, md: 6 },
                mb: 4,
                textAlign: 'center',
                mx: 'auto',
                maxWidth: '100%',
              }}
            >
              <PageHeader
                title="Email Security Scanner"
                subtitle="Protect Your Domain. Validate Email Security. Stay Off Blacklists."
                description="A comprehensive email security analysis platform that helps organizations protect their domains from email-based attacks, improve deliverability, and maintain a strong security posture."
              />
            </Box>
          </Fade>

          {/* API Information */}
          {apiInfo && (
            <Fade in timeout={800}>
              <Box sx={{ mb: 5, maxWidth: '100%', mx: 'auto' }}>
                <Alert
                  severity="info"
                  sx={{
                    borderRadius: 0,
                    '& .MuiAlert-icon': {
                      alignItems: 'center',
                    },
                  }}
                >
                  <Typography variant="body2">
                    <strong>API Version:</strong> {apiInfo.version} | <strong> Status:</strong> {apiInfo.message}
                  </Typography>
                </Alert>
              </Box>
            </Fade>
          )}

          {/* Why Email Security Matters */}
          <Box sx={{ mb: { xs: 5, md: 8 }, width: '100%' }}>
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    mb: 3,
                    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Why Email Security Matters
                </Typography>
                <Typography variant="body1" paragraph color="text.secondary" sx={{ lineHeight: 1.8 }}>
                  In today's digital landscape, email remains the primary vector for cyber attacks.
                  Without proper authentication protocols like SPF, DKIM, and DMARC, your domain is vulnerable to spoofing,
                  phishing, and business email compromise (BEC).
                </Typography>
                <Typography variant="body1" paragraph color="text.secondary" sx={{ lineHeight: 1.8 }}>
                  <strong>Email Security Scanner</strong> empowers you to take control of your domain's reputation.
                  By validating your configuration against industry standards, we help ensure your emails land in the inbox, not the spam folder.
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 4,
                    borderRadius: 0,
                    bgcolor: 'grey.50',
                    borderLeft: '4px solid',
                    borderColor: 'primary.main'
                  }}
                >
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Did you know?
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon><Shield color="error" /></ListItemIcon>
                      <ListItemText primary="91% of cyber attacks start with a phishing email" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon><Shield color="warning" /></ListItemIcon>
                      <ListItemText primary="Domains without DMARC are 4x more likely to be spoofed" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon><CheckCircle color="success" /></ListItemIcon>
                      <ListItemText primary="Proper authentication improves deliverability by up to 15%" />
                    </ListItem>
                  </List>
                </Paper>
              </Grid>
            </Grid>
          </Box>

          {/* Technology Stack */}
          <Box sx={{ mb: { xs: 5, md: 8 }, width: '100%' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, textAlign: 'center', mb: 3, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
              Powered By Modern Technology
            </Typography>
            <Grid container spacing={2} justifyContent="center">
              {['Python', 'FastAPI', 'React', 'Material UI', 'DNS Python', 'AsyncIO'].map((tech) => (
                <Grid item key={tech}>
                  <Chip label={tech} variant="outlined" sx={{ borderRadius: 1 }} />
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Features Section */}
          <Box sx={{ mb: { xs: 5, md: 8 }, width: '100%' }}>
            <Box sx={{ textAlign: 'center', mb: 5 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Key Features
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                Discover the powerful features that make email security management simple and effective
              </Typography>
            </Box>

            <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
              {features.map((feature, index) => (
                <Grid item xs={12} sm={6} lg={4} key={index} sx={{ display: 'flex' }}>
                  <Zoom in timeout={600 + index * 100}>
                    <Card
                      sx={{
                        width: '100%',
                        height: '100%',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 0,
                        transition: 'all 0.3s ease-in-out',
                        position: 'relative',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '4px',
                          background: `linear-gradient(90deg, ${feature.color}, ${feature.color}dd)`,
                          transform: 'scaleX(0)',
                          transition: 'transform 0.3s ease-in-out',
                        },
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: `0 12px 24px ${feature.color}33`,
                          borderColor: feature.color,
                          '&::before': {
                            transform: 'scaleX(1)',
                          },
                        },
                      }}
                    >
                      <CardContent sx={{ textAlign: 'center', p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>{feature.icon}</Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                          {feature.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, flexGrow: 1 }}>
                          {feature.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Zoom>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Email Security Protocols Section */}
          <Box sx={{ mb: { xs: 5, md: 8 }, width: '100%' }}>
            <Box sx={{ textAlign: 'center', mb: 5 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Email Security Protocols
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                Understanding the protocols that keep your email secure and compliant
              </Typography>
            </Box>

            <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
              {protocols.map((protocol, index) => (
                <Grid item xs={12} sm={6} key={index} sx={{ display: 'flex' }}>
                  <Zoom in timeout={600 + index * 100}>
                    <Paper
                      elevation={0}
                      sx={{
                        width: '100%',
                        p: 3,
                        border: '2px solid',
                        borderColor: 'divider',
                        borderRadius: 0,
                        transition: 'all 0.3s ease-in-out',
                        display: 'flex',
                        '&:hover': {
                          borderColor: 'primary.main',
                          transform: 'translateY(-4px)',
                          boxShadow: 4,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 0,
                          bgcolor: 'primary.main',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          minWidth: 48,
                          height: 48,
                          mr: 2,
                          flexShrink: 0,
                        }}
                      >
                        {protocol.icon}
                      </Box>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {protocol.name}
                          </Typography>
                          <Chip
                            label={protocol.status}
                            color={getStatusColor(protocol.status)}
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                          {protocol.fullName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                          {protocol.description}
                        </Typography>
                      </Box>
                    </Paper>
                  </Zoom>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* How It Works Section */}
          <Box sx={{ mb: { xs: 5, md: 8 }, width: '100%' }}>
            <Box sx={{ textAlign: 'center', mb: 5 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                How It Works
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                Get started in three simple steps
              </Typography>
            </Box>

            <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
              {steps.map((step, index) => (
                <Grid item xs={12} sm={6} md={4} key={index} sx={{ display: 'flex' }}>
                  <Zoom in timeout={600 + index * 150}>
                    <Card
                      sx={{
                        width: '100%',
                        height: '100%',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 0,
                        transition: 'all 0.3s ease-in-out',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: 6,
                          borderColor: 'primary.main',
                        },
                      }}
                    >
                      <CardContent sx={{ textAlign: 'center', p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 0,
                            bgcolor: 'primary.main',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mx: 'auto',
                            mb: 3,
                            fontSize: '2rem',
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {step.number}
                        </Box>
                        <Box
                          sx={{
                            color: 'primary.main',
                            mb: 2,
                            display: 'flex',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {step.icon}
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                          {step.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, flexGrow: 1 }}>
                          {step.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Zoom>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Benefits Section */}
          <Box sx={{ mb: { xs: 5, md: 8 }, width: '100%' }}>
            <Box sx={{ textAlign: 'center', mb: 5 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Benefits
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                Why choose Email Security Scanner for your domain protection
              </Typography>
            </Box>

            <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
              <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
                <Zoom in timeout={800}>
                  <Paper
                    elevation={0}
                    sx={{
                      width: '100%',
                      p: 4,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 0,
                      transition: 'all 0.3s ease-in-out',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: 4,
                        transform: 'translateY(-4px)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                      <Security color="primary" sx={{ fontSize: 32, flexShrink: 0 }} />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        Enhanced Security
                      </Typography>
                    </Box>
                    <List dense sx={{ flexGrow: 1 }}>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary="Prevent email spoofing and phishing attacks" />
                      </ListItem>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary="Protect your brand reputation" />
                      </ListItem>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary="Reduce risk of being blacklisted" />
                      </ListItem>
                    </List>
                  </Paper>
                </Zoom>
              </Grid>

              <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
                <Zoom in timeout={1000}>
                  <Paper
                    elevation={0}
                    sx={{
                      width: '100%',
                      p: 4,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 0,
                      transition: 'all 0.3s ease-in-out',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        borderColor: 'success.main',
                        boxShadow: 4,
                        transform: 'translateY(-4px)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                      <Speed color="success" sx={{ fontSize: 32, flexShrink: 0 }} />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        Improved Deliverability
                      </Typography>
                    </Box>
                    <List dense sx={{ flexGrow: 1 }}>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary="Increase email inbox placement rates" />
                      </ListItem>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary="Build trust with email providers" />
                      </ListItem>
                      <ListItem sx={{ px: 0, py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText primary="Optimize email authentication" />
                      </ListItem>
                    </List>
                  </Paper>
                </Zoom>
              </Grid>
            </Grid>
          </Box>

          {/* Contact & Support Section */}
          <Box sx={{ mb: { xs: 4, md: 6 }, width: '100%' }}>
            <Box sx={{ textAlign: 'center', mb: 5 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Contact & Support
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                Get in touch with our team or explore our resources
              </Typography>
            </Box>

            <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
              <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex' }}>
                <Zoom in timeout={800}>
                  <Card
                    sx={{
                      width: '100%',
                      height: '100%',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 0,
                      transition: 'all 0.3s ease-in-out',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: 6,
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Email sx={{ fontSize: 48, color: 'primary.main', mb: 2, mx: 'auto' }} />
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                        Email Support
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7, flexGrow: 1 }}>
                        Get help with technical issues and configuration questions.
                      </Typography>
                      <Button
                        variant="contained"
                        onClick={() => window.open('mailto:lavish.chouhan@studiographen.com', '_blank')}
                        sx={{
                          textTransform: 'none',
                          borderRadius: 0,
                          px: 3,
                          mt: 'auto',
                        }}
                      >
                        Contact Support
                      </Button>
                    </CardContent>
                  </Card>
                </Zoom>
              </Grid>

              <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex' }}>
                <Zoom in timeout={900}>
                  <Card
                    sx={{
                      width: '100%',
                      height: '100%',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 0,
                      transition: 'all 0.3s ease-in-out',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: 6,
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Book sx={{ fontSize: 48, color: 'primary.main', mb: 2, mx: 'auto' }} />
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                        Documentation
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7, flexGrow: 1 }}>
                        Comprehensive guides and tutorials for all features.
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={() => window.open('/docs', '_blank')}
                        sx={{
                          textTransform: 'none',
                          borderRadius: 0,
                          px: 3,
                          mt: 'auto',
                        }}
                      >
                        View Docs
                      </Button>
                    </CardContent>
                  </Card>
                </Zoom>
              </Grid>

              <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex' }}>
                <Zoom in timeout={1000}>
                  <Card
                    sx={{
                      width: '100%',
                      height: '100%',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 0,
                      transition: 'all 0.3s ease-in-out',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: 6,
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <GitHub sx={{ fontSize: 48, color: 'primary.main', mb: 2, mx: 'auto' }} />
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                        Open Source
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7, flexGrow: 1 }}>
                        Contribute to the project and view source code.
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={() => window.open('https://github.com/lavish-sg/email-repo', '_blank')}
                        sx={{
                          textTransform: 'none',
                          borderRadius: 0,
                          px: 3,
                          mt: 'auto',
                        }}
                      >
                        View on GitHub
                      </Button>
                    </CardContent>
                  </Card>
                </Zoom>
              </Grid>
            </Grid>
          </Box>

          <Divider sx={{ my: 4 }} />
        </PageLayout>
      </Container>
    </Box>
  );
};

export default AboutPage; 
