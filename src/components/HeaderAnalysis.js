import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  CircularProgress,
  Button,
  Alert,
  Paper,
  Tabs,
  Tab,
  TextField,
  Chip,
  Divider,
  Fade,
  Zoom,
  Tooltip,
} from '@mui/material';
import {
  Mail as MailIcon,
  Code as CodeIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Security as SecurityIcon,
  RocketLaunch as RocketLaunchIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import { domainSecurityAPI, apiUtils } from '../services/api';
import { useNavigate } from 'react-router-dom';
import StatusIndicator from './StatusIndicator';
import PageLayout from './ui/PageLayout';
import PageHeader from './ui/PageHeader';

const HistoryList = ({ history, onSelect }) => (
  <Box>
    {history.length === 0 ? (
      <Typography variant="body2" color="text.secondary">No history yet</Typography>
    ) : (
      history.map((item, idx) => (
        <Paper
          key={idx}
          variant="outlined"
          sx={{
            p: 2,
            mb: 1.5,
            cursor: 'pointer',
            borderRadius: 0,
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              boxShadow: 4,
              transform: 'translateX(4px)',
              borderColor: 'primary.main',
            },
          }}
          onClick={() => onSelect(item)}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600, mb: 0.5 }}>
                {item.data?.identities?.subject || 'No subject'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {item.data?.identities?.from_email || 'Unknown sender'}
              </Typography>
            </Box>
            <StatusIndicator status={item.data?.risk_level} size="small" variant="outlined" />
          </Box>
        </Paper>
      ))
    )}
  </Box>
);

const KeyValue = ({ label, value, fallback = '—' }) => (
  <Box sx={{ mb: 2 }}>
    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        wordBreak: 'break-word',
        overflowWrap: 'anywhere',
        whiteSpace: 'pre-wrap',
        mt: 0.5,
        fontWeight: 500,
      }}
    >
      {value || fallback}
    </Typography>
  </Box>
);

const ProtocolBlock = ({ title, data, truncate = true }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
      mb: 2,
      borderRadius: 0,
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        borderColor: 'primary.main',
        boxShadow: 2,
      },
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, gap: 1 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{title}</Typography>
      <StatusIndicator status={data?.status} size="small" />
    </Box>
    <Box
      sx={{
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        fontSize: '0.8125rem',
        color: 'text.secondary',
        whiteSpace: truncate ? 'pre' : 'pre-wrap',
        wordBreak: 'break-word',
        overflowWrap: 'anywhere',
        width: '100%',
        boxSizing: 'border-box',
        ...(truncate
          ? {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 6,
            WebkitBoxOrient: 'vertical',
          }
          : {
            overflowY: 'auto',
            overflowX: 'hidden',
            maxHeight: 280,
            p: 1.5,
            border: 1,
            borderColor: 'divider',
            borderRadius: 0,
            backgroundColor: 'grey.50',
          }),
      }}
    >
      {data ? JSON.stringify(data, null, 2) : 'No data'}
    </Box>
  </Paper>
);

const ReceivedHop = ({ hop }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
      mb: 2,
      borderRadius: 0,
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        borderColor: 'primary.main',
        boxShadow: 2,
      },
    }}
  >
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}><KeyValue label="From" value={hop.from} /></Grid>
      <Grid item xs={12} md={6}><KeyValue label="By" value={hop.by} /></Grid>
      <Grid item xs={12} md={6}><KeyValue label="With" value={hop.with} /></Grid>
      <Grid item xs={12} md={6}><KeyValue label="ID" value={hop.id} /></Grid>
      <Grid item xs={12}><KeyValue label="Date" value={hop.date} /></Grid>
      {hop.raw && (
        <Grid item xs={12}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Raw Header
          </Typography>
          <Box
            sx={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: '0.8125rem',
              color: 'text.secondary',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'anywhere',
              maxHeight: 160,
              overflowY: 'auto',
              p: 1.5,
              mt: 0.5,
              border: 1,
              borderColor: 'divider',
              borderRadius: 0,
              backgroundColor: 'grey.50',
            }}
          >
            {hop.raw}
          </Box>
        </Grid>
      )}
      {hop.ips && hop.ips.length > 0 && (
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {hop.ips.map((ip, i) => (
              <Chip key={i} label={ip} size="small" variant="outlined" />
            ))}
          </Box>
        </Grid>
      )}
    </Grid>
  </Paper>
);

const HeaderAnalysis = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const [raw, setRaw] = useState('');
  const [result, setResult] = useState(null);
  const [resultMeta, setResultMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  const pushHistory = (entry) => {
    const next = [entry, ...history].slice(0, 5);
    setHistory(next);
  };

  const submitRaw = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await domainSecurityAPI.analyzeHeadersRaw(raw);
      if (!data.success) throw new Error(data.message || 'Analysis failed');
      setResult(data.data);
      setResultMeta({ message: data.message, timestamp: data.timestamp });
      pushHistory({ type: 'raw', data: data.data, at: Date.now() });
      navigate('/header-results', {
        state: {
          result: data.data,
          meta: { message: data.message, timestamp: data.timestamp },
        },
      });
    } catch (e) {
      setError(e.message || 'Failed to analyze headers');
    } finally {
      setLoading(false);
    }
  };

  const renderIdentities = (ident) => (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 0,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 2,
        },
      }}
    >
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}><KeyValue label="From" value={ident?.from_email} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="From Name" value={ident?.from_name} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Return-Path" value={ident?.return_path} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Return-Path Domain" value={ident?.return_path_domain} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Subject" value={ident?.subject} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Date" value={ident?.date} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Message-ID" value={ident?.message_id} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="From Domain" value={ident?.from_domain} /></Grid>
        <Grid item xs={12}><KeyValue label="To" value={(ident?.to || []).join(', ')} /></Grid>
        <Grid item xs={12}><KeyValue label="Cc" value={(ident?.cc || []).join(', ')} /></Grid>
      </Grid>
    </Paper>
  );

  const renderAuth = (auth) => (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 0,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 2,
        },
      }}
    >
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}><KeyValue label="SPF" value={auth?.spf} /></Grid>
        <Grid item xs={12} md={4}><KeyValue label="DKIM" value={auth?.dkim} /></Grid>
        <Grid item xs={12} md={4}><KeyValue label="DMARC" value={auth?.dmarc} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Received-SPF" value={auth?.received_spf} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Client IP" value={auth?.client_ip} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="SMTP Mail From" value={auth?.smtp_mailfrom} /></Grid>
        <Grid item xs={12} md={6}><KeyValue label="Header From" value={auth?.header_from} /></Grid>
        {auth?.raw && (
          <Grid item xs={12}>
            <KeyValue
              label="Raw Authentication Results"
              value={auth.raw}
              fallback={null}
            />
            <Box
              sx={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                fontSize: '0.8125rem',
                color: 'text.secondary',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
                maxHeight: 160,
                overflowY: 'auto',
                p: 1.5,
                mt: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 0,
                backgroundColor: 'grey.50',
              }}
            >
              {auth.raw}
            </Box>
          </Grid>
        )}
        {auth?.arc_raw && (
          <Grid item xs={12}>
            <KeyValue label="ARC Results" value={auth.arc_raw} fallback={null} />
            <Box
              sx={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                fontSize: '0.8125rem',
                color: 'text.secondary',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
                maxHeight: 160,
                overflowY: 'auto',
                p: 1.5,
                mt: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 0,
                backgroundColor: 'grey.50',
              }}
            >
              {auth.arc_raw}
            </Box>
          </Grid>
        )}
      </Grid>
    </Paper>
  );

  const renderDKIMSigs = (sigs = []) => (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 0,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 2,
        },
      }}
    >
      {sigs.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No DKIM signatures found
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {sigs.map((s, i) => (
            <Grid key={i} item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 0 }}>
                <KeyValue label="Selector" value={s.selector} />
                <KeyValue label="Domain" value={s.domain} />
                <KeyValue label="bh" value={s.bh} />
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Paper>
  );

  return (
    <PageLayout maxWidth="lg">
      {/* Hero Section */}
      <Fade in timeout={600}>
        <Box
          sx={{
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(66, 165, 245, 0.05) 100%)',
            borderRadius: 0,
            p: { xs: 3, md: 6 },
            mb: 2,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <PageHeader
            title="Email Header Analysis"
            subtitle="Analyze email headers to understand sender authenticity and routing"
            description="Paste raw headers or fetch via IMAP to analyze authentication, routing hops, and DNS posture."
          />
        </Box>
      </Fade>

      <Grid container spacing={3}>
        {/* Main Input Card */}
        <Grid item xs={12} lg={8}>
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
                      Email Header Analysis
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
                      We're building a powerful engine to visualize email hops, decode authentication headers, and expose security gaps in real-time.
                    </Typography>

                    {/* <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}> */}
                      {/* <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        disabled
                        startIcon={<CodeIcon />}
                        sx={{ borderRadius: 2 }}
                      >
                        Deep Inspection
                      </Button> */}
                      {/* <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        disabled
                        startIcon={<SpeedIcon />}
                        sx={{ borderRadius: 2 }}
                      >
                        Performance Metrics
                      </Button>
                    </Box> */}
                  </Box>
                </Fade>
              </CardContent>
              {/* <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <CodeIcon color="primary" />
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    Analyze Headers
                  </Typography>
                </Box>

                <Tabs
                  value={tab}
                  onChange={(e, v) => setTab(v)}
                  sx={{
                    mb: 3,
                    '& .MuiTab-root': {
                      textTransform: 'none',
                      fontWeight: 500,
                      minHeight: 48,
                    },
                  }}
                >
                  <Tab
                    icon={<CodeIcon />}
                    iconPosition="start"
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        Raw Headers
                        <Tooltip title="Paste raw email headers for deep analysis of authentication and routing." arrow placement="top">
                          <InfoIcon sx={{ fontSize: 16, color: 'action.active', opacity: 0.7, '&:hover': { opacity: 1 } }} />
                        </Tooltip>
                      </Box>
                    }
                  />
                  <Tab
                    icon={<MailIcon />}
                    iconPosition="start"
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        Email Header
                        <Tooltip title="Analyze headers from a real email sent to our test address." arrow placement="top">
                          <InfoIcon sx={{ fontSize: 16, color: 'action.active', opacity: 0.7, '&:hover': { opacity: 1 } }} />
                        </Tooltip>
                      </Box>
                    }
                  />
                </Tabs>

                {tab === 0 && (
                  <Box>
                    <TextField
                      label="Paste raw email headers"
                      placeholder="From: sender@example.com\nReturn-Path: <sender@example.com>\nReceived: ..."
                      multiline
                      minRows={12}
                      maxRows={20}
                      fullWidth
                      value={raw}
                      onChange={(e) => setRaw(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                          fontSize: '0.875rem',
                        },
                      }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                      <Button
                        variant="contained"
                        size="large"
                        onClick={submitRaw}
                        disabled={loading || !raw.trim()}
                        sx={{
                          px: 4,
                          py: 1.5,
                          borderRadius: 0,
                          textTransform: 'none',
                          fontWeight: 600,
                        }}
                      >
                        {loading ? (
                          <>
                            <CircularProgress size={20} sx={{ mr: 1 }} />
                            Analyzing...
                          </>
                        ) : (
                          'Analyze Headers'
                        )}
                      </Button>
                    </Box>
                  </Box>
                )}

                {tab === 1 && (
                  <Box>
                    <Alert
                      severity="info"
                      sx={{
                        mb: 3,
                        borderRadius: 0,
                        '& .MuiAlert-icon': {
                          alignItems: 'center',
                        },
                      }}
                    >
                      Send an email to the address below. After sending, click "Fetch Latest Email" to analyze headers and get results.
                    </Alert>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={12} md={8}>
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 2,
                            bgcolor: 'grey.50',
                            borderRadius: 0,
                            borderColor: 'primary.main',
                          }}
                        >
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            Send email to:
                          </Typography>
                          <Typography variant="h6" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                            lavishfroiden+emailsecurity@gmail.com
                          </Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Button
                          variant="outlined"
                          fullWidth
                          size="large"
                          onClick={() => {
                            navigator.clipboard.writeText('lavishfroiden+emailsecurity@gmail.com');
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          }}
                          sx={{
                            height: '100%',
                            borderRadius: 0,
                            textTransform: 'none',
                          }}
                        >
                          {copied ? (
                            <>
                              <CheckCircleIcon sx={{ mr: 1 }} />
                              Copied!
                            </>
                          ) : (
                            'Copy Address'
                          )}
                        </Button>
                      </Grid>
                    </Grid>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button
                        variant="contained"
                        size="large"
                        onClick={async () => {
                          setLoading(true);
                          setError(null);
                          setResult(null);
                          try {
                            const data = await domainSecurityAPI.analyzeLatestUnreadIMAP();
                            if (!data.success) throw new Error(data.message || 'Analysis failed');
                            setResult(data.data);
                            setResultMeta({
                              message: data.message,
                              timestamp: data.timestamp,
                            });
                            pushHistory({
                              type: 'email',
                              data: data.data,
                              at: Date.now(),
                            });
                            navigate('/header-results', {
                              state: {
                                result: data.data,
                                meta: {
                                  message: data.message,
                                  timestamp: data.timestamp,
                                },
                              },
                            });
                          } catch (e) {
                            setError(e.message || 'Failed to analyze latest email');
                          } finally {
                            setLoading(false);
                          }
                        }}
                        disabled={loading}
                        sx={{
                          px: 4,
                          py: 1.5,
                          borderRadius: 0,
                          textTransform: 'none',
                          fontWeight: 600,
                        }}
                      >
                        {loading ? (
                          <>
                            <CircularProgress size={20} sx={{ mr: 1 }} />
                            Fetching...
                          </>
                        ) : (
                          <>
                            <MailIcon sx={{ mr: 1 }} />
                            Fetch Latest Email
                          </>
                        )}
                      </Button>
                    </Box>
                  </Box>
                )}

                {loading && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress size={48} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                      Analyzing email headers...
                    </Typography>
                  </Box>
                )}

                {error && (
                  <Alert severity="error" sx={{ mt: 2, borderRadius: 0 }}>
                    {error}
                  </Alert>
                )}
              </CardContent> */}
            </Card>
          </Fade>

          {/* Results */}
          {result && (
            <Zoom in timeout={400}>
              <Card
                elevation={0}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 0,
                  mb: 3,
                }}
              >
                <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h5" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SecurityIcon color="primary" />
                      Analysis Results
                    </Typography>
                    <Chip
                      label={`Score ${apiUtils.formatScore(result.industry_score)}/10`}
                      color={apiUtils.getRiskLevelColor(result.risk_level)}
                      sx={{ fontWeight: 600 }}
                    />
                  </Box>

                  {resultMeta && (
                    <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 0 }}>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Analyzed at:</strong> {new Date(resultMeta.timestamp || Date.now()).toLocaleString()}
                      </Typography>
                      {resultMeta.message && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          {resultMeta.message}
                        </Typography>
                      )}
                    </Box>
                  )}

                  <Divider sx={{ my: 3 }} />

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <InfoIcon color="primary" />
                      Identities
                    </Typography>
                    {renderIdentities(result.identities)}
                  </Box>

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SecurityIcon color="primary" />
                      Authentication Results
                    </Typography>
                    {renderAuth(result.authentication_results)}
                  </Box>

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                      DKIM Signatures
                    </Typography>
                    {renderDKIMSigs(result.dkim_signatures)}
                  </Box>

                  {result.dkim_signature && (
                    <Box sx={{ mb: 4 }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        DKIM Signature Summary
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, borderRadius: 0 }}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={4}>
                            <KeyValue label="Selector" value={result.dkim_signature.selector} />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <KeyValue label="Domain" value={result.dkim_signature.domain} />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <KeyValue label="Present" value={result.dkim_signature.present ? 'Yes' : 'No'} />
                          </Grid>
                        </Grid>
                      </Paper>
                    </Box>
                  )}

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                      Received Hops
                    </Typography>
                    {typeof result.received_chain_count === 'number' && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Chain length: {result.received_chain_count}
                      </Typography>
                    )}
                    {(result.received_hops || []).map((hop, idx) => (
                      <ReceivedHop key={idx} hop={hop} />
                    ))}
                  </Box>

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                      Network Information
                    </Typography>
                    <KeyValue label="Sending IP" value={result.sending_ip} />
                  </Box>

                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                      DNS Posture
                    </Typography>
                    <KeyValue label="Primary Domain" value={result.dns_posture?.primary_domain} />
                    <ProtocolBlock title="SPF" data={result.dns_posture?.spf} truncate={false} />
                    <ProtocolBlock title="DKIM" data={result.dns_posture?.dkim} truncate={false} />
                    <ProtocolBlock title="DMARC" data={result.dns_posture?.dmarc} truncate={false} />
                  </Box>
                </CardContent>
              </Card>
            </Zoom>
          )}
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} lg={4}>
          <Fade in timeout={1000}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 0,
                mb: 3,
                position: 'sticky',
                top: 20,
              }}
            >
              {/* <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InfoIcon color="primary" />
                  Recent History
                </Typography>
                <HistoryList history={history} onSelect={(item) => setResult(item.data)} />
              </CardContent> */}
            </Card>
          </Fade>
        </Grid>
      </Grid>

      {/* Info Section */}
      <Fade in timeout={1200}>
        <Card
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 0,
            mt: 3,
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
              What is an email header analyzer?
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8 }}>
              An email header analyzer helps you understand how a message was sent and whether it's trustworthy.
              By inspecting technical fields in the header, you can see the sending IP, authentication outcomes,
              the sequence of servers that handled the message, and other delivery details.
            </Typography>

            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, mt: 4 }}>
              How does Email Security Scanner analyze email headers?
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2, lineHeight: 1.8 }}>
              Email Security Scanner includes a built‑in header analysis flow. Paste the raw headers above or fetch the
              latest message, then select Analyze. The results are organized into three clear views: message details,
              hop details, and other technical checks.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8 }}>
              Message details highlight the sender name, subject, when the email originated, and the message ID. Hop details
              trace the path an email took through mail servers, including timestamps and the protocol used at each step.
              Other checks summarize authentication status and protocol results, plus ARC, MIME, and content‑type information.
            </Typography>
          </CardContent>
        </Card>
      </Fade>
    </PageLayout>
  );
};

export default HeaderAnalysis;
