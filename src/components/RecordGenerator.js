import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Grid,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Snackbar,
  Tooltip,
  Fade,
  Zoom,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import PageLayout from './ui/PageLayout';
import PageHeader from './ui/PageHeader';
import {
  Security as SecurityIcon,
  ContentCopy as ContentCopyIcon,
  Email as EmailIcon,
  Verified as VerifiedIcon,
  Shield as ShieldIcon,
  ExpandMore as ExpandMoreIcon,
  Report as ReportIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  FileDownload as FileDownloadIcon,
  Warning as WarningIcon,
  Replay as ReplayIcon,
  InfoOutlined as InfoIcon,
  RocketLaunch as RocketLaunchIcon,
  Code as CodeIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import { domainSecurityAPI, apiUtils } from '../services/api';

const RecordGenerator = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [providers, setProviders] = useState({});
  const [policies, setPolicies] = useState({});

  // API meta state
  const [apiMessage, setApiMessage] = useState('');
  const [apiSuccess, setApiSuccess] = useState(null);
  const [currentEndpoint, setCurrentEndpoint] = useState(''); // spf|dkim|dmarc|mtasts|tlsrpt

  // UI helpers
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState('');

  // DKIM secure key handling
  const [dkimPrivateKey, setDkimPrivateKey] = useState('');
  const [dkimKeyRevealed, setDkimKeyRevealed] = useState(false);

  // Last requests (for contextual warnings/notes)
  const [lastTLSRptRequest, setLastTLSRptRequest] = useState(null);
  const [lastMTASTSRequest, setLastMTASTSRequest] = useState(null);

  // Field-level validation errors
  const [fieldErrors, setFieldErrors] = useState({
    spfDomain: '',
    dkimDomain: '',
    dkimSelector: '',
    dmarcDomain: '',
    dmarcReportUri: '',
    tlsrptDomain: '',
    tlsrptReportUri: '',
    mtastsDomain: '',
  });

  // SPF Form State
  const [spfForm, setSpfForm] = useState({
    domain: '',
    email_providers: [],
    include_all: false,
    custom_mechanisms: [],
  });

  // DKIM Form State
  const [dkimForm, setDkimForm] = useState({
    domain: '',
    selector: 'default',
    algorithm: 'rsa',
    key_size: 2048,
  });

  // DMARC Form State
  const [dmarcForm, setDmarcForm] = useState({
    domain: '',
    policy: 'quarantine',
    subdomain_policy: 'none',
    percentage: 100,
    report_uri: '',
    forensic_uri: '',
    adkim: 'r',
    aspf: 'r',
  });

  // MTA-STS Form State
  const [mtastsForm, setMtastsForm] = useState({
    domain: '',
    mode: 'testing',
    max_age: 86400,
    mx_records: [''],
    include_subdomains: false,
  });

  // TLS-RPT Form State
  const [tlsrptForm, setTlsrptForm] = useState({
    domain: '',
    report_uri: '',
    include_subdomains: false,
  });

  const [customMechanism, setCustomMechanism] = useState('');

  useEffect(() => {
    fetchProviders();
    fetchPolicies();
  }, []);

  const fetchProviders = async () => {
    try {
      const response = await domainSecurityAPI.getSPFProviders();
      if (response.success && response.data) {
        // New enhanced structure: { providers: {...}, categories: {...}, popular: [...], total: N }
        setProviders(response.data);
      } else if (response && typeof response === 'object') {
        setProviders(response);
      }
    } catch (err) {
      console.error('Failed to fetch providers:', err);
    }
  };

  const fetchPolicies = async () => {
    try {
      const response = await domainSecurityAPI.getDMARCPolicies();
      if (response.success) {
        setPolicies(response.data);
      } else if (response && typeof response === 'object') {
        setPolicies(response);
      }
    } catch (err) {
      console.error('Failed to fetch policies:', err);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setResult(null);
    setError(null);
    setApiMessage('');
    setApiSuccess(null);
    setCurrentEndpoint('');
    setDkimPrivateKey('');
    setDkimKeyRevealed(false);
    setFieldErrors({
      spfDomain: '',
      dkimDomain: '',
      dkimSelector: '',
      dmarcDomain: '',
      dmarcReportUri: '',
      tlsrptDomain: '',
      tlsrptReportUri: '',
      mtastsDomain: '',
    });
  };

  const openSnack = (msg) => {
    setSnackbarMsg(msg);
    setSnackbarOpen(true);
  };

  const handleCopy = async (text, label = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
      openSnack(label);
    } catch (_) { }
  };

  const setFieldError = (key, message) => {
    setFieldErrors(prev => ({ ...prev, [key]: message }));
  };

  const validateDomainOrSetError = (domain, fieldKey) => {
    const valid = apiUtils.validateDomain((domain || '').trim());
    setFieldError(fieldKey, valid ? '' : 'Please enter a valid domain name');
    if (!valid) setError('Validation error');
    return valid;
  };

  const validateDKIM = () => {
    let ok = true;
    if (!dkimForm.selector?.trim()) {
      setFieldError('dkimSelector', 'Selector is required');
      ok = false;
    } else {
      setFieldError('dkimSelector', '');
    }
    if (dkimForm.algorithm !== 'rsa') {
      ok = false;
    }
    if (![1024, 2048, 4096].includes(Number(dkimForm.key_size))) {
      ok = false;
    }
    if (!ok) setError('Validation error');
    return ok;
  };

  const validateDMARC = () => {
    let ok = true;
    if (!['none', 'quarantine', 'reject'].includes(dmarcForm.policy)) ok = false;
    if (dmarcForm.report_uri && !dmarcForm.report_uri.startsWith('mailto:')) {
      setFieldError('dmarcReportUri', 'Must start with mailto:');
      ok = false;
    } else {
      setFieldError('dmarcReportUri', '');
    }
    if (!ok) setError('Validation error');
    return ok;
  };

  const validateTLSRPT = () => {
    let ok = true;
    const value = (tlsrptForm.report_uri || '').trim();
    if (!value) {
      setFieldError('tlsrptReportUri', 'Report URI is required');
      ok = false;
    } else {
      setFieldError('tlsrptReportUri', '');
    }
    if (!ok) setError('Validation error');
    return ok;
  };

  const splitTxtForDNS = (value) => {
    if (!value) return '';
    const chunks = [];
    let i = 0;
    while (i < value.length) {
      chunks.push(value.slice(i, i + 255));
      i += 255;
    }
    return chunks.map(c => `"${c}"`).join(' ');
  };

  const downloadTextFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const extractDKIMPrivateKey = (instructions = []) => {
    const combined = instructions.join('\n');
    const keyLabelIdx = combined.indexOf('Private Key');
    if (keyLabelIdx === -1) return '';
    const pemMatch = combined.match(/-----BEGIN[^-]*PRIVATE KEY-----[\s\S]*?-----END[^-]*PRIVATE KEY-----/);
    return pemMatch ? pemMatch[0] : '';
  };

  const extractMtaStsPolicy = (instructions = []) => {
    const lines = Array.isArray(instructions) ? instructions : [];
    const idx = lines.findIndex(l => /content\s*:/i.test(l));
    if (idx === -1) return '';
    const policyLines = [];
    for (let i = idx + 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line || /^(instructions|notes|warning)/i.test(line)) break;
      policyLines.push(line);
    }
    return policyLines.join('\n').trim();
  };

  const canonicalizeDKIMValue = (value) => {
    if (!value) return '';
    let v = value.trim();
    if (!/^v=DKIM1;?/i.test(v)) {
      v = `v=DKIM1; ${v}`;
    }
    v = v
      .split(';')
      .map(part => part.trim().replace(/\s*=\s*/g, '='))
      .filter(Boolean)
      .join('; ');
    return v;
  };

  const normalizeDMARCValue = (value) => {
    if (!value) return '';
    const order = ['v', 'p', 'sp', 'adkim', 'aspf', 'pct', 'rua', 'ruf', 'fo', 'rf', 'ri'];
    const kv = {};
    value.split(';').forEach(seg => {
      const s = seg.trim();
      if (!s) return;
      const [k, ...rest] = s.split('=');
      kv[k.trim()] = rest.join('=').trim();
    });
    const parts = [];
    order.forEach(k => {
      if (kv[k] !== undefined) parts.push(`${k}=${kv[k]}`);
    });
    Object.keys(kv).forEach(k => {
      if (!order.includes(k)) parts.push(`${k}=${kv[k]}`);
    });
    if (!parts.find(p => p.startsWith('v='))) parts.unshift('v=DMARC1');
    return parts.join('; ');
  };

  // Normalize generate API responses
  const normalizeGenerateResponse = (res) => {
    if (!res) return { success: false, message: 'Empty response', data: null };
    if (typeof res.success === 'boolean') {
      return { success: res.success, message: res.message || res.detail || '', data: res.data };
    }
    // Some backends may return the data directly
    const looksLikeRecord = res.record_type && res.name && res.value && (res.ttl !== undefined);
    if (looksLikeRecord) {
      return { success: true, message: res.message || res.detail || '', data: res };
    }
    // Or wrapped but without success flag
    if (res.data && (res.data.record_type && res.data.name && res.data.value)) {
      return { success: true, message: res.message || res.detail || '', data: res.data };
    }
    return { success: false, message: res.message || res.detail || 'Unexpected response', data: res.data || null };
  };

  const isValidGeneratedRecord = (data) => {
    if (!data) return false;
    return Boolean(data.record_type && data.name && data.value && (data.ttl !== undefined));
  };

  const retryWithBackoff = async () => {
    const attempts = [500, 1000, 2000];
    const executor = async () => {
      switch (currentEndpoint) {
        case 'spf':
          return await generateSPF(true);
        case 'dkim':
          return await generateDKIM(true);
        case 'dmarc':
          return await generateDMARC(true);
        case 'mtasts':
          return await generateMTASTS(true);
        case 'tlsrpt':
          return await generateTLSRPT(true);
        default:
          return false;
      }
    };
    for (let i = 0; i < attempts.length; i++) {
      const ok = await executor();
      if (ok) return;
      await new Promise(r => setTimeout(r, attempts[i]));
    }
  };

  const toggleProvider = (providerKey) => {
    setSpfForm(prev => {
      const slug = String(providerKey).toLowerCase().trim();
      const exists = prev.email_providers.map(p => String(p).toLowerCase().trim()).includes(slug);
      const next = exists
        ? prev.email_providers.filter(p => String(p).toLowerCase().trim() !== slug)
        : [...prev.email_providers, slug];
      return { ...prev, email_providers: next };
    });
  };

  const buildSpfPayload = () => {
    const normalizedProviders = (spfForm.email_providers || []).map(p => String(p).toLowerCase().trim());
    // map selected providers to include strings if available
    const includeStrings = normalizedProviders
      .map(key => {
        const entry = providers[key] || providers[String(key).toLowerCase()] || providers[String(key)];
        return entry && typeof entry === 'object' ? entry.include : undefined;
      })
      .filter(Boolean);

    // Append ~all locally when requested to avoid server-side ambiguity with "include_all"
    const mergedMechanisms = [
      ...includeStrings,
      ...(spfForm.custom_mechanisms || []),
      ...(spfForm.include_all ? ['~all'] : []),
    ];

    // Only include optional arrays if they have values to avoid backend defaults (e.g., include all providers)
    const payload = {
      domain: spfForm.domain?.trim(),
    };
    if (normalizedProviders.length > 0) payload.email_providers = normalizedProviders;
    if (mergedMechanisms.length > 0) payload.custom_mechanisms = mergedMechanisms;
    if (includeStrings.length > 0) payload.provider_includes = includeStrings; // optional hint for backend

    return payload;
  };

  const generateSPF = async (fromRetry = false) => {
    if (!fromRetry && !validateDomainOrSetError(spfForm.domain, 'spfDomain')) return false;
    setLoading(true);
    setError(null);
    setApiMessage('');
    setApiSuccess(null);
    setCurrentEndpoint('spf');
    try {
      const payload = buildSpfPayload();
      const raw = await domainSecurityAPI.generateSPF(payload);
      const response = normalizeGenerateResponse(raw);
      setApiSuccess(response.success);
      setApiMessage(response.message || '');
      if (response.success && isValidGeneratedRecord(response.data)) {
        setResult(response.data);
        return true;
      } else {
        setError(response.message || 'Failed to generate SPF record');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Failed to generate SPF record');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generateDKIM = async (fromRetry = false) => {
    if (!fromRetry && (!validateDomainOrSetError(dkimForm.domain, 'dkimDomain') || !validateDKIM())) return false;
    setLoading(true);
    setError(null);
    setApiMessage('');
    setApiSuccess(null);
    setCurrentEndpoint('dkim');
    try {
      const dkimPayload = (() => {
        const payload = {
          domain: dkimForm.domain?.trim(),
          selector: dkimForm.selector?.trim(),
          algorithm: dkimForm.algorithm,
          key_size: Number(dkimForm.key_size),
        };
        return payload;
      })();
      const raw = await domainSecurityAPI.generateDKIM(dkimPayload);
      const response = normalizeGenerateResponse(raw);
      setApiSuccess(response.success);
      setApiMessage(response.message || '');
      if (response.success && isValidGeneratedRecord(response.data)) {
        setResult(response.data);
        const key = extractDKIMPrivateKey(response.data?.instructions || []);
        if (key) setDkimPrivateKey(key);
        return true;
      } else {
        setError(response.message || 'Failed to generate DKIM record');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Failed to generate DKIM record');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generateDMARC = async (fromRetry = false) => {
    if (!fromRetry && (!validateDomainOrSetError(dmarcForm.domain, 'dmarcDomain') || !validateDMARC())) return false;
    setLoading(true);
    setError(null);
    setApiMessage('');
    setApiSuccess(null);
    setCurrentEndpoint('dmarc');
    try {
      const dmarcPayload = (() => {
        const payload = {
          domain: dmarcForm.domain?.trim(),
          policy: dmarcForm.policy,
        };
        if (dmarcForm.subdomain_policy) payload.subdomain_policy = dmarcForm.subdomain_policy;
        if (typeof dmarcForm.percentage === 'number') payload.percentage = dmarcForm.percentage;
        const rua = (dmarcForm.report_uri || '').trim();
        if (rua) payload.report_uri = rua;
        const ruf = (dmarcForm.forensic_uri || '').trim();
        if (ruf) payload.forensic_uri = ruf;
        if (dmarcForm.adkim) payload.adkim = dmarcForm.adkim;
        if (dmarcForm.aspf) payload.aspf = dmarcForm.aspf;
        return payload;
      })();
      const raw = await domainSecurityAPI.generateDMARC(dmarcPayload);
      const response = normalizeGenerateResponse(raw);
      setApiSuccess(response.success);
      setApiMessage(response.message || '');
      if (response.success && isValidGeneratedRecord(response.data)) {
        setResult(response.data);
        return true;
      } else {
        setError(response.message || 'Failed to generate DMARC record');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Failed to generate DMARC record');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generateMTASTS = async (fromRetry = false) => {
    if (!fromRetry && !validateDomainOrSetError(mtastsForm.domain, 'mtastsDomain')) return false;
    setLoading(true);
    setError(null);
    setApiMessage('');
    setApiSuccess(null);
    setCurrentEndpoint('mtasts');
    setLastMTASTSRequest({ ...mtastsForm });
    try {
      const mtastsPayload = (() => {
        const payload = {
          domain: mtastsForm.domain?.trim(),
          mode: mtastsForm.mode,
        };
        const age = Number(mtastsForm.max_age);
        if (Number.isFinite(age)) {
          const clamped = Math.min(Math.max(Math.trunc(age), 300), 31536000);
          payload.max_age = clamped;
        }
        const mxInput = Array.isArray(mtastsForm.mx_records)
          ? mtastsForm.mx_records.map(m => (m || '').trim()).filter(Boolean)
          : [];
        if (mxInput.length > 0) {
          const seen = new Set();
          const uniqueMx = [];
          mxInput.forEach((rec) => {
            const key = rec.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              uniqueMx.push(rec);
            }
          });
          if (uniqueMx.length > 0) payload.mx_records = uniqueMx;
        }
        if (mtastsForm.include_subdomains) payload.include_subdomains = true;
        return payload;
      })();
      const raw = await domainSecurityAPI.generateMTASTS(mtastsPayload);
      const response = normalizeGenerateResponse(raw);
      setApiSuccess(response.success);
      setApiMessage(response.message || '');
      if (response.success && isValidGeneratedRecord(response.data)) {
        setResult(response.data);
        return true;
      } else {
        setError(response.message || 'Failed to generate MTA-STS record');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Failed to generate MTA-STS record');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generateTLSRPT = async (fromRetry = false) => {
    if (!fromRetry && (!validateDomainOrSetError(tlsrptForm.domain, 'tlsrptDomain') || !validateTLSRPT())) return false;
    setLoading(true);
    setError(null);
    setApiMessage('');
    setApiSuccess(null);
    setCurrentEndpoint('tlsrpt');
    setLastTLSRptRequest({ ...tlsrptForm });
    try {
      const tlsrptPayload = (() => {
        const payload = {
          domain: tlsrptForm.domain?.trim(),
        };
        const raw = (tlsrptForm.report_uri || '').trim();
        if (raw) {
          const parts = raw
            .split(',')
            .map(p => p.trim())
            .filter(Boolean);
          const seen = new Set();
          const uniqueParts = [];
          parts.forEach((p) => {
            const key = p.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              uniqueParts.push(p);
            }
          });
          if (uniqueParts.length > 0) payload.report_uri = uniqueParts.join(', ');
        }
        if (tlsrptForm.include_subdomains) payload.include_subdomains = true;
        return payload;
      })();
      const raw = await domainSecurityAPI.generateTLSRPT(tlsrptPayload);
      const response = normalizeGenerateResponse(raw);
      setApiSuccess(response.success);
      setApiMessage(response.message || '');
      if (response.success && isValidGeneratedRecord(response.data)) {
        setResult(response.data);
        return true;
      } else {
        setError(response.message || 'Failed to generate TLS-RPT record');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Failed to generate TLS-RPT record');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const addCustomMechanism = () => {
    if (customMechanism.trim()) {
      setSpfForm(prev => ({
        ...prev,
        custom_mechanisms: [...prev.custom_mechanisms, customMechanism.trim()]
      }));
      setCustomMechanism('');
    }
  };

  const removeCustomMechanism = (index) => {
    setSpfForm(prev => ({
      ...prev,
      custom_mechanisms: prev.custom_mechanisms.filter((_, i) => i !== index)
    }));
  };

  const addMXRecord = () => {
    setMtastsForm(prev => ({
      ...prev,
      mx_records: [...prev.mx_records, '']
    }));
  };

  const removeMXRecord = (index) => {
    setMtastsForm(prev => ({
      ...prev,
      mx_records: prev.mx_records.filter((_, i) => i !== index)
    }));
  };

  const updateMXRecord = (index, value) => {
    setMtastsForm(prev => ({
      ...prev,
      mx_records: prev.mx_records.map((record, i) => i === index ? value : record)
    }));
  };

  const tabs = [
    { label: 'SPF', icon: <SecurityIcon />, description: 'Sender Policy Framework: Specifies who can send email on behalf of your domain.' },
    { label: 'DKIM', icon: <VerifiedIcon />, description: 'DomainKeys Identified Mail: Adds a cryptographic signature to verify email authenticity.' },
    { label: 'DMARC', icon: <EmailIcon />, description: 'Domain-based Message Authentication, Reporting, and Conformance: Enforces SPF and DKIM policies.' },
    { label: 'MTA-STS', icon: <ShieldIcon />, description: 'MTA Strict Transport Security: Enforces TLS encryption for inbound emails.' },
    { label: 'TLS-RPT', icon: <ReportIcon />, description: 'TLS Reporting: Reports on TLS connectivity issues.' },
  ];

  const renderHeader = () => {
    if (!currentEndpoint) return null;
    const label = currentEndpoint.toUpperCase();
    const iconMap = {
      spf: <SecurityIcon />,
      dkim: <VerifiedIcon />,
      dmarc: <EmailIcon />,
      mtasts: <ShieldIcon />,
      tlsrpt: <ReportIcon />,
    };
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {iconMap[currentEndpoint] && (
            <Box sx={{ color: 'primary.main' }}>{iconMap[currentEndpoint]}</Box>
          )}
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            {label} Record Generated
          </Typography>
        </Box>
        {apiSuccess !== null && (
          <Chip
            label={apiSuccess ? 'Success' : 'Failed'}
            color={apiSuccess ? 'success' : 'error'}
            sx={{ fontWeight: 600 }}
          />
        )}
      </Box>
    );
  };

  const renderValidationAndExports = () => {
    if (!result) return null;
    return (
      <Box>
        {/* Validation Metadata Section */}
        {result.validation && (
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 0,
              border: '2px solid',
              borderColor: result.validation.syntax_valid ? 'success.main' : 'warning.main',
              bgcolor: result.validation.syntax_valid ? 'success.50' : 'warning.50',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Validation & Analysis
              </Typography>
              <Chip
                label={result.validation.syntax_valid ? 'Valid Syntax' : 'Needs Review'}
                color={result.validation.syntax_valid ? 'success' : 'warning'}
                size="small"
                sx={{ fontWeight: 600 }}
              />
            </Box>

            <Grid container spacing={2}>
              {result.validation.dns_lookup_count && (
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                    DNS Lookups
                  </Typography>
                  <Chip
                    label={result.validation.dns_lookup_count}
                    size="small"
                    color={
                      parseInt(result.validation.dns_lookup_count) > 10 ? 'error' :
                        parseInt(result.validation.dns_lookup_count) > 8 ? 'warning' : 'success'
                    }
                  />
                </Grid>
              )}
              {result.validation.record_length && (
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                    Record Length
                  </Typography>
                  <Chip
                    label={result.validation.record_length}
                    size="small"
                    color={
                      parseInt(result.validation.record_length) > 255 ? 'error' :
                        parseInt(result.validation.record_length) > 200 ? 'warning' : 'success'
                    }
                  />
                </Grid>
              )}
              {result.validation.estimated_propagation_time && (
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                    Propagation Time
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {result.validation.estimated_propagation_time}
                  </Typography>
                </Grid>
              )}
            </Grid>

            {result.validation.common_issues && result.validation.common_issues.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', display: 'block', mb: 1 }}>
                  Recommendations
                </Typography>
                {result.validation.common_issues.map((issue, idx) => (
                  <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                    • {issue}
                  </Typography>
                ))}
              </Box>
            )}
          </Paper>
        )}

        {/* Export Formats Section */}
        {result.export_formats && Object.keys(result.export_formats).length > 0 && (
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 0,
              bgcolor: 'grey.50',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Export Formats
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  const formats = Object.entries(result.export_formats)
                    .map(([name, value]) => `${name.toUpperCase()}:\n${value}`)
                    .join('\n\n');
                  handleCopy(formats, 'All export formats copied');
                }}
                sx={{
                  textTransform: 'none',
                  borderRadius: 0,
                }}
              >
                Copy All Formats
              </Button>
            </Box>
            <Grid container spacing={2}>
              {Object.entries(result.export_formats).map(([format, value]) => (
                <Grid item xs={12} key={format}>
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: 'white',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 0,
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Chip
                        label={format.toUpperCase()}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                      <Tooltip title={`Copy ${format.toUpperCase()} format`}>
                        <IconButton
                          size="small"
                          onClick={() => handleCopy(value, `${format.toUpperCase()} format copied`)}
                          sx={{
                            border: '1px solid',
                            borderColor: 'divider',
                            '&:hover': {
                              bgcolor: 'primary.main',
                              color: 'white',
                              borderColor: 'primary.main',
                            },
                          }}
                        >
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Typography
                      component="pre"
                      variant="body2"
                      sx={{
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                        fontSize: '0.8rem',
                        m: 0,
                      }}
                    >
                      {value}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}

        {/* Related Records Section */}
        {result.related_records && result.related_records.length > 0 && (
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 0,
              bgcolor: 'info.50',
              border: '1px solid',
              borderColor: 'info.main',
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600, color: 'info.main' }}>
              Recommended Next Steps
            </Typography>
            <Grid container spacing={2}>
              {result.related_records.map((rec, idx) => (
                <Grid item xs={12} md={6} key={idx}>
                  <Card variant="outlined" sx={{ height: '100%', borderColor: 'info.light' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <ShieldIcon color="info" fontSize="small" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                          {rec.type}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {rec.suggestion}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}

        {/* Provider Guides Section */}
        {result.provider_guides && result.provider_guides.length > 0 && (
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 0,
              bgcolor: 'grey.50',
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
              Setup Guides
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {result.provider_guides.map((guide, idx) => (
                <Accordion key={idx} disableGutters elevation={0} sx={{ border: '1px solid', borderColor: 'divider', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                      {guide.provider.replace('_', ' ')}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List dense>
                      {guide.quick_steps.map((step, stepIdx) => (
                        <ListItem key={stepIdx}>
                          <ListItemText
                            primary={`${stepIdx + 1}. ${step}`}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          </Paper>
        )}
      </Box>
    );
  };

  const renderRecordDetails = () => {
    if (!result) return null;
    return (
      <Box>
        <Paper
          variant="outlined"
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 0,
            bgcolor: 'grey.50',
          }}
        >
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
            Record Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 0.5 }}>
                Record Type
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>{result.record_type}</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 0.5 }}>
                Name
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{result.name}</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 0.5 }}>
                TTL
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>{result.ttl}</Typography>
            </Grid>
          </Grid>
        </Paper>

        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
          Record Value
        </Typography>
        <Paper
          sx={{
            p: 2.5,
            mb: 2,
            backgroundColor: 'grey.50',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
            <Typography
              variant="body2"
              component="pre"
              sx={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                wordBreak: 'break-all',
                whiteSpace: 'pre-wrap',
                flexGrow: 1,
                m: 0,
                fontSize: '0.875rem',
              }}
            >
              {result.value}
            </Typography>
            <Tooltip title="Copy value">
              <IconButton
                aria-label="copy record value"
                onClick={() => handleCopy(result.value, 'Record value copied')}
                size="small"
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    bgcolor: 'primary.main',
                    color: 'white',
                    borderColor: 'primary.main',
                  },
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Paper>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handleCopy(splitTxtForDNS(result.value), 'TXT split copied')}
            sx={{
              textTransform: 'none',
              borderRadius: 0,
            }}
          >
            Split TXT for DNS
          </Button>
          {currentEndpoint === 'dkim' && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleCopy(canonicalizeDKIMValue(result.value), 'DKIM canonicalized copied')}
              sx={{
                textTransform: 'none',
                borderRadius: 0,
              }}
            >
              Copy DKIM canonicalized
            </Button>
          )}
          {currentEndpoint === 'dmarc' && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleCopy(normalizeDMARCValue(result.value), 'DMARC normalized copied')}
              sx={{
                textTransform: 'none',
                borderRadius: 0,
              }}
            >
              Copy normalized DMARC
            </Button>
          )}
          {currentEndpoint === 'dkim' && dkimPrivateKey && (
            <>
              <Button size="small" variant="outlined" startIcon={dkimKeyRevealed ? <VisibilityOffIcon /> : <VisibilityIcon />} onClick={() => setDkimKeyRevealed(v => !v)}>
                {dkimKeyRevealed ? 'Hide Private Key' : 'Reveal Private Key'}
              </Button>
              <Button size="small" variant="outlined" onClick={() => handleCopy(dkimPrivateKey, 'Private key copied')}>Copy Private Key</Button>
              <Button size="small" variant="outlined" startIcon={<FileDownloadIcon />} onClick={() => downloadTextFile('dkim-private-key.pem', dkimPrivateKey)}>Download .pem</Button>
            </>
          )}
          {currentEndpoint === 'mtasts' && (() => {
            const policy = extractMtaStsPolicy(result.instructions || []);
            return policy ? (
              <Button size="small" variant="outlined" startIcon={<FileDownloadIcon />} onClick={() => downloadTextFile('mta-sts.txt', policy)}>
                Download mta-sts.txt
              </Button>
            ) : null;
          })()}
        </Box>
        {renderValidationAndExports()}
      </Box>
    );
  };

  const renderWarningsAndInstructions = () => {
    if (!result) return null;
    const hasWarnings = Array.isArray(result.warnings) && result.warnings.length > 0;
    return (
      <Box>
        {hasWarnings && (
          <Alert
            severity="warning"
            sx={{
              mb: 3,
              borderRadius: 0,
              '& .MuiAlert-icon': {
                alignItems: 'center',
              },
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Warnings
            </Typography>
            {result.warnings.map((w, i) => (
              <Typography key={i} variant="body2" sx={{ mb: 0.5 }}>
                • {w}
              </Typography>
            ))}
          </Alert>
        )}

        {Array.isArray(result.instructions) && result.instructions.length > 0 && (
          <Box>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
              Setup Instructions
            </Typography>
            <List>
              {result.instructions.filter(i => i && i.trim()).map((instruction, index) => {
                const isCode = /(^\s*\w+=|^\s*v=|-----BEGIN|^\s*mode=|^\s*mx:|^\s*Content:)/i.test(instruction);
                return (
                  <ListItem
                    key={index}
                    sx={{
                      py: 1.5,
                      alignItems: 'flex-start',
                      mb: 1,
                      borderRadius: 0,
                      bgcolor: 'grey.50',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40, mt: 0.5 }}>
                      <Chip
                        label={index + 1}
                        size="small"
                        color="primary"
                        sx={{ fontWeight: 600 }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        isCode ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                            <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word', flexGrow: 1 }}>
                              {instruction}
                            </Typography>
                            <Tooltip title="Copy instruction">
                              <IconButton aria-label={`copy instruction ${index + 1}`} onClick={() => handleCopy(instruction, 'Instruction copied')} size="small">
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        ) : (
                          <Typography variant="body2">{instruction}</Typography>
                        )
                      }
                    />
                  </ListItem>
                );
              })}
            </List>
          </Box>
        )}
      </Box>
    );
  };

  const renderEndpointSpecific = () => {
    if (!result) return null;
    const items = [];

    if (currentEndpoint === 'spf') {
      const providersLine = (result.instructions || []).find(l => /Email providers included:/i.test(l));
      if (providersLine) {
        const provs = providersLine.replace(/.*:/, '').split(',').map(s => s.trim()).filter(Boolean);
        if (provs.length) {
          items.push(
            <Box key="spf-providers" sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Email Providers Included</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {provs.map(p => <Chip key={p} label={p} size="small" />)}
              </Box>
            </Box>
          );
        }
      }
      const lookupWarning = (result.warnings || []).some(w => /lookup|include|10/i.test(w));
      if (lookupWarning) {
        items.push(
          <Alert key="spf-lookup" severity="warning" icon={<WarningIcon />} sx={{ mb: 2 }}>
            SPF may exceed DNS lookup limits. Consider flattening.
          </Alert>
        );
      }
    }

    if (currentEndpoint === 'dkim') {
      const selector = (result.name || '').split('._domainkey')[0] || dkimForm.selector;
      items.push(
        <Chip key="dkim-selector" label={`Selector: ${selector}`} color="info" size="small" sx={{ mb: 2 }} />
      );
      if (Number(dkimForm.key_size) < 2048) {
        items.push(
          <Alert key="dkim-keysize" severity="warning" sx={{ mb: 2 }}>
            Key size below 2048 bits. Use 2048+ for modern security.
          </Alert>
        );
      }
      if (dkimPrivateKey) {
        items.push(
          <Alert key="dkim-priv-notice" severity="warning" sx={{ mb: 2 }}>
            Store this private key securely. You cannot recover it from DNS.
          </Alert>
        );
        if (dkimKeyRevealed) {
          items.push(
            <Paper key="dkim-priv" sx={{ p: 2, mb: 2, backgroundColor: 'grey.50' }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Private Key (keep secure)</Typography>
              <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{dkimPrivateKey}</Typography>
            </Paper>
          );
        }
      }
    }

    if (currentEndpoint === 'dmarc') {
      const policy = (result.value || '').match(/p=([a-z]+)/i)?.[1] || dmarcForm.policy;
      items.push(
        <Box key="dmarc-policy" sx={{ mb: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
          <Chip label={`Policy: ${policy || 'none'}`} size="small" color={policy === 'reject' ? 'error' : policy === 'quarantine' ? 'warning' : 'default'} />
        </Box>
      );
      if (policy === 'reject') {
        items.push(
          <Alert key="dmarc-reject" severity="warning" sx={{ mb: 2 }}>
            Strict enforcement; test before enabling.
          </Alert>
        );
      }
      const rua = (result.value || '').match(/rua=([^;\s]+)/i)?.[1];
      if (!rua || !rua.startsWith('mailto:')) {
        items.push(
          <Alert key="dmarc-rua" severity="warning" sx={{ mb: 2 }}>
            Aggregate report URI missing or invalid. Use mailto: addresses.
          </Alert>
        );
      }
      const sp = (result.value || '').match(/sp=([^;\s]+)/i)?.[1] || dmarcForm.subdomain_policy;
      if (sp === 'none') {
        items.push(
          <Alert key="dmarc-sp" severity="info" sx={{ mb: 2 }}>
            Consider setting subdomain policy to quarantine or reject.
          </Alert>
        );
      }
    }

    if (currentEndpoint === 'mtasts') {
      const policy = extractMtaStsPolicy(result.instructions || []);
      if (lastMTASTSRequest?.mode === 'testing') {
        items.push(
          <Alert key="mtasts-testing" severity="info" sx={{ mb: 2 }}>
            Testing mode enabled. Migrate to enforce after validation.
          </Alert>
        );
      }
      if (lastMTASTSRequest?.mode === 'enforce') {
        items.push(
          <Alert key="mtasts-enforce" severity="warning" sx={{ mb: 2 }}>
            Mail will be rejected if TLS fails.
          </Alert>
        );
      }
      const domain = mtastsForm.domain || (result.name || '').replace(/^_mta-sts\./, '');
      const url = `https://mta-sts.${domain}/.well-known/mta-sts.txt`;
      items.push(
        <Box key="mtasts-url" sx={{ mb: 2 }}>
          <Typography variant="body2">Policy URL: <a href={url} target="_blank" rel="noreferrer">{url}</a></Typography>
        </Box>
      );
      if (policy) {
        items.push(
          <Paper key="mtasts-policy" sx={{ p: 2, mb: 2, backgroundColor: 'grey.50' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>mta-sts.txt</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word', flexGrow: 1 }}>
                {policy}
              </Typography>
              <Tooltip title="Copy policy">
                <IconButton aria-label="copy mta-sts policy" onClick={() => handleCopy(policy, 'Policy copied')} size="small">
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Paper>
        );
      }
    }

    if (currentEndpoint === 'tlsrpt') {
      if (lastTLSRptRequest?.include_subdomains) {
        items.push(
          <Alert key="tlsrpt-subdomains" severity="info" sx={{ mb: 2 }}>
            Reports will include subdomains.
          </Alert>
        );
      }
    }

    return <>{items}</>;
  };

  const renderResult = () => {
    if (!result && !error && apiSuccess === null) return null;

    return (
      <Zoom in timeout={400}>
        <Card
          elevation={0}
          sx={{
            mt: 4,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 0,
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            {renderHeader()}
            {apiMessage && apiSuccess && (
              <Alert
                severity="success"
                sx={{
                  mb: 3,
                  borderRadius: 0,
                  '& .MuiAlert-icon': {
                    alignItems: 'center',
                  },
                }}
              >
                {apiMessage}
              </Alert>
            )}
            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 3,
                  borderRadius: 0,
                  '& .MuiAlert-icon': {
                    alignItems: 'center',
                  },
                }}
                action={
                  <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ReplayIcon />}
                      onClick={retryWithBackoff}
                      disabled={loading}
                      sx={{
                        textTransform: 'none',
                        borderRadius: 0,
                      }}
                    >
                      Retry
                    </Button>
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => handleCopy(error, 'Error details copied')}
                      sx={{
                        textTransform: 'none',
                        fontSize: '0.75rem',
                      }}
                    >
                      Copy Error
                    </Button>
                  </Box>
                }
              >
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {error}
                </Typography>
              </Alert>
            )}

            {result && (
              <>
                {renderRecordDetails()}
                {renderEndpointSpecific()}
                {renderWarningsAndInstructions()}
                <Divider sx={{ my: 3 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setResult(null);
                      setApiMessage('');
                      setApiSuccess(null);
                      setDkimPrivateKey('');
                      setDkimKeyRevealed(false);
                    }}
                    sx={{
                      textTransform: 'none',
                      borderRadius: 0,
                    }}
                  >
                    Generate Another
                  </Button>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Zoom>
    );
  };

  return (
    <PageLayout maxWidth="lg">
      {/* Hero Section */}
      <Fade in timeout={600}>
        <Box
          sx={{
            background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(66, 165, 245, 0.05) 100%)',
            borderRadius: 0,
            p: { xs: 3, md: 6 },
            mb: 5,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <PageHeader
            title="DNS Record Generator"
            subtitle="Generate SPF, DKIM, DMARC, MTA-STS, and TLS-RPT records"
            description="Create properly configured DNS records with best practices and validation for email security protocols."
          />
        </Box>
      </Fade>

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
                      Record Generator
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
                      We're building a comprehensive tool to help you generate and validate DNS records for your email security.
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        disabled
                        startIcon={<CodeIcon />}
                        sx={{ borderRadius: 2 }}
                      >
                        Record Generation
                      </Button>
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        disabled
                        startIcon={<SpeedIcon />}
                        sx={{ borderRadius: 2 }}
                      >
                        Validation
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
        <Fade in timeout={800}>
          <Card
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 0,
              overflow: 'hidden',
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  mb: 4,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 500,
                    minHeight: 56,
                    fontSize: '0.95rem',
                  },
                  '& .Mui-selected': {
                    color: 'primary.main',
                  },
                }}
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
                    sx={{
                      '& .MuiTab-iconWrapper': {
                        mb: 0.5,
                      },
                    }}
                  />
                ))}
              </Tabs>

              {/* SPF Generator */}
              {activeTab === 0 && (
                <Zoom in timeout={400}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <SecurityIcon color="primary" />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        SPF Record Generator
                      </Typography>
                    </Box>
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Domain"
                          value={spfForm.domain}
                          onChange={(e) => {
                            setSpfForm(prev => ({ ...prev, domain: e.target.value }));
                            setFieldError('spfDomain', '');
                            if (error) setError(null);
                          }}
                          placeholder="example.com"
                          error={!!fieldErrors.spfDomain}
                          helperText={fieldErrors.spfDomain}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 0,
                            },
                          }}
                        />
                      </Grid>

                      {/* Provider selection chips/cards */}
                      {(providers?.providers && Object.keys(providers.providers).length > 0) ? (
                        <Grid item xs={12}>
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 3,
                              borderRadius: 0,
                              bgcolor: 'grey.50',
                            }}
                          >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                Email Providers
                              </Typography>
                              <Chip
                                label={`${providers.total || 0} available`}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            </Box>

                            {/* Popular providers first */}
                            {providers.popular && providers.popular.length > 0 && (
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                                  ⭐ Popular
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                  {providers.popular.map(key => {
                                    const info = providers.providers[key];
                                    if (!info) return null;
                                    const selected = spfForm.email_providers
                                      .map(p => String(p).toLowerCase().trim())
                                      .includes(String(key).toLowerCase().trim());
                                    return (
                                      <Chip
                                        key={key}
                                        label={key}
                                        color={selected ? 'primary' : 'default'}
                                        variant={selected ? 'filled' : 'outlined'}
                                        onClick={() => toggleProvider(key)}
                                        size="medium"
                                        sx={{
                                          cursor: 'pointer',
                                          fontWeight: 500,
                                          transition: 'all 0.2s ease-in-out',
                                          '&:hover': {
                                            transform: 'scale(1.05)',
                                          },
                                        }}
                                      />
                                    );
                                  })}
                                </Box>
                                <Divider />
                              </Box>
                            )}

                            {/* All providers by category */}
                            {providers.categories && Object.entries(providers.categories).map(([catKey, catData]) => (
                              <Box key={catKey} sx={{ mb: 2 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                                  {catData.name}
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                  {catData.providers && catData.providers.map(key => {
                                    const info = providers.providers[key];
                                    if (!info) return null;
                                    const selected = spfForm.email_providers
                                      .map(p => String(p).toLowerCase().trim())
                                      .includes(String(key).toLowerCase().trim());
                                    return (
                                      <Tooltip key={key} title={`SPF include: ${info.include}`} arrow>
                                        <Chip
                                          label={key}
                                          color={selected ? 'primary' : 'default'}
                                          variant={selected ? 'filled' : 'outlined'}
                                          onClick={() => toggleProvider(key)}
                                          size="small"
                                          sx={{
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease-in-out',
                                            '&:hover': {
                                              transform: 'scale(1.05)',
                                            },
                                          }}
                                        />
                                      </Tooltip>
                                    );
                                  })}
                                </Box>
                              </Box>
                            ))}
                          </Paper>
                        </Grid>
                      ) : (Object.keys(providers).length > 0 && (
                        <Grid item xs={12}>
                          <Paper variant="outlined" sx={{ p: 3, borderRadius: 0, bgcolor: 'grey.50' }}>
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                              Common Email Providers
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                              {Object.entries(providers).map(([key, info]) => {
                                const selected = spfForm.email_providers
                                  .map(p => String(p).toLowerCase().trim())
                                  .includes(String(key).toLowerCase().trim());
                                return (
                                  <Chip
                                    key={key}
                                    label={`${key}${info?.include ? ` → ${info.include}` : ''}`}
                                    color={selected ? 'primary' : 'default'}
                                    variant={selected ? 'filled' : 'outlined'}
                                    onClick={() => toggleProvider(key)}
                                    size="medium"
                                    sx={{
                                      cursor: 'pointer',
                                      transition: 'all 0.2s ease-in-out',
                                      '&:hover': {
                                        transform: 'scale(1.05)',
                                      },
                                    }}
                                  />
                                );
                              })}
                            </Box>
                          </Paper>
                        </Grid>
                      ))}

                      <Grid item xs={12}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <TextField
                            label="Custom Mechanism"
                            value={customMechanism}
                            onChange={(e) => setCustomMechanism(e.target.value)}
                            placeholder="include:custom.example.com"
                            size="small"
                          />
                          <Button
                            onClick={addCustomMechanism}
                            startIcon={<AddIcon />}
                            size="small"
                          >
                            Add
                          </Button>
                        </Box>
                        {spfForm.custom_mechanisms.length > 0 && (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {spfForm.custom_mechanisms.map((mechanism, index) => (
                              <Chip
                                key={index}
                                label={mechanism}
                                onDelete={() => removeCustomMechanism(index)}
                                size="small"
                              />
                            ))}
                          </Box>
                        )}
                      </Grid>
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={spfForm.include_all}
                              onChange={(e) => setSpfForm(prev => ({ ...prev, include_all: e.target.checked }))}
                            />
                          }
                          label="Include ~all mechanism"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          size="large"
                          onClick={() => generateSPF()}
                          disabled={loading || !spfForm.domain}
                          startIcon={loading ? <CircularProgress size={20} /> : <SecurityIcon />}
                          sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 0,
                            textTransform: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                            '&:hover': {
                              boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          Generate SPF Record
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Zoom>
              )}

              {/* DKIM Generator */}
              {activeTab === 1 && (
                <Zoom in timeout={400}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <VerifiedIcon color="primary" />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        DKIM Record Generator
                      </Typography>
                    </Box>
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Domain"
                          value={dkimForm.domain}
                          onChange={(e) => { setDkimForm(prev => ({ ...prev, domain: e.target.value })); setFieldError('dkimDomain', ''); if (error) setError(null); }}
                          placeholder="example.com"
                          error={!!fieldErrors.dkimDomain}
                          helperText={fieldErrors.dkimDomain}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Selector"
                          value={dkimForm.selector}
                          onChange={(e) => { setDkimForm(prev => ({ ...prev, selector: e.target.value })); setFieldError('dkimSelector', ''); if (error) setError(null); }}
                          placeholder="default"
                          error={!!fieldErrors.dkimSelector}
                          helperText={fieldErrors.dkimSelector}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Algorithm</InputLabel>
                          <Select
                            value={dkimForm.algorithm}
                            onChange={(e) => setDkimForm(prev => ({ ...prev, algorithm: e.target.value }))}
                            label="Algorithm"
                          >
                            <MenuItem value="rsa">RSA</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Key Size</InputLabel>
                          <Select
                            value={dkimForm.key_size}
                            onChange={(e) => setDkimForm(prev => ({ ...prev, key_size: e.target.value }))}
                            label="Key Size"
                          >
                            <MenuItem value={1024}>1024 bits</MenuItem>
                            <MenuItem value={2048}>2048 bits</MenuItem>
                            <MenuItem value={4096}>4096 bits</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          size="large"
                          onClick={() => generateDKIM()}
                          disabled={loading || !dkimForm.domain}
                          startIcon={loading ? <CircularProgress size={20} /> : <VerifiedIcon />}
                          sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 0,
                            textTransform: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                            '&:hover': {
                              boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          Generate DKIM Record
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Zoom>
              )}

              {/* DMARC Generator */}
              {activeTab === 2 && (
                <Zoom in timeout={400}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <EmailIcon color="primary" />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        DMARC Record Generator
                      </Typography>
                    </Box>
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Domain"
                          value={dmarcForm.domain}
                          onChange={(e) => { setDmarcForm(prev => ({ ...prev, domain: e.target.value })); setFieldError('dmarcDomain', ''); if (error) setError(null); }}
                          placeholder="example.com"
                          error={!!fieldErrors.dmarcDomain}
                          helperText={fieldErrors.dmarcDomain}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Policy</InputLabel>
                          <Select
                            value={dmarcForm.policy}
                            onChange={(e) => setDmarcForm(prev => ({ ...prev, policy: e.target.value }))}
                            label="Policy"
                          >
                            {Object.keys(policies).map((policy) => (
                              <MenuItem key={policy} value={policy}>
                                {policy} - {policies[policy]?.description}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Subdomain Policy</InputLabel>
                          <Select
                            value={dmarcForm.subdomain_policy}
                            onChange={(e) => setDmarcForm(prev => ({ ...prev, subdomain_policy: e.target.value }))}
                            label="Subdomain Policy"
                          >
                            <MenuItem value="none">None</MenuItem>
                            <MenuItem value="quarantine">Quarantine</MenuItem>
                            <MenuItem value="reject">Reject</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Report URI"
                          value={dmarcForm.report_uri}
                          onChange={(e) => { setDmarcForm(prev => ({ ...prev, report_uri: e.target.value })); setFieldError('dmarcReportUri', ''); if (error) setError(null); }}
                          placeholder="mailto:dmarc@example.com"
                          error={!!fieldErrors.dmarcReportUri}
                          helperText={fieldErrors.dmarcReportUri}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Forensic URI"
                          value={dmarcForm.forensic_uri}
                          onChange={(e) => setDmarcForm(prev => ({ ...prev, forensic_uri: e.target.value }))}
                          placeholder="mailto:dmarc-forensic@example.com"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        {/* Policy cards for quick selection */}
                        {Object.keys(policies).length > 0 && (
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 3,
                              borderRadius: 0,
                              bgcolor: 'grey.50',
                            }}
                          >
                            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                              Policy Options
                            </Typography>
                            <Grid container spacing={2}>
                              {Object.entries(policies).map(([key, info]) => (
                                <Grid key={key} item xs={12} md={4}>
                                  <Paper
                                    sx={{
                                      p: 2.5,
                                      border: 2,
                                      borderColor: dmarcForm.policy === key ? 'primary.main' : 'divider',
                                      borderRadius: 0,
                                      cursor: 'pointer',
                                      transition: 'all 0.2s ease-in-out',
                                      bgcolor: dmarcForm.policy === key ? 'rgba(25, 118, 210, 0.04)' : 'background.paper',
                                      '&:hover': {
                                        borderColor: 'primary.main',
                                        transform: 'translateY(-2px)',
                                        boxShadow: 2,
                                      },
                                    }}
                                    onClick={() => setDmarcForm(prev => ({ ...prev, policy: key }))}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                                      <Typography variant="subtitle1" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                                        {key}
                                      </Typography>
                                      <Chip
                                        size="small"
                                        color={key === 'reject' ? 'error' : key === 'quarantine' ? 'warning' : 'default'}
                                        label={key}
                                        sx={{ fontWeight: 600 }}
                                      />
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                                      {info?.description}
                                    </Typography>
                                    <Button
                                      size="small"
                                      variant={dmarcForm.policy === key ? 'contained' : 'outlined'}
                                      fullWidth
                                      sx={{
                                        textTransform: 'none',
                                        borderRadius: 0,
                                      }}
                                    >
                                      {dmarcForm.policy === key ? 'Selected' : 'Select'}
                                    </Button>
                                  </Paper>
                                </Grid>
                              ))}
                            </Grid>
                          </Paper>
                        )}
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          size="large"
                          onClick={() => generateDMARC()}
                          disabled={loading || !dmarcForm.domain}
                          startIcon={loading ? <CircularProgress size={20} /> : <EmailIcon />}
                          sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 0,
                            textTransform: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                            '&:hover': {
                              boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          Generate DMARC Record
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Zoom>
              )}

              {/* MTA-STS Generator */}
              {activeTab === 3 && (
                <Zoom in timeout={400}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <ShieldIcon color="primary" />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        MTA-STS Record Generator
                      </Typography>
                    </Box>
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Domain"
                          value={mtastsForm.domain}
                          onChange={(e) => { setMtastsForm(prev => ({ ...prev, domain: e.target.value })); setFieldError('mtastsDomain', ''); if (error) setError(null); }}
                          placeholder="example.com"
                          error={!!fieldErrors.mtastsDomain}
                          helperText={fieldErrors.mtastsDomain}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Mode</InputLabel>
                          <Select
                            value={mtastsForm.mode}
                            onChange={(e) => setMtastsForm(prev => ({ ...prev, mode: e.target.value }))}
                            label="Mode"
                          >
                            <MenuItem value="none">None</MenuItem>
                            <MenuItem value="testing">Testing</MenuItem>
                            <MenuItem value="enforce">Enforce</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          type="number"
                          label="Max Age (seconds)"
                          value={mtastsForm.max_age}
                          onChange={(e) => setMtastsForm(prev => ({ ...prev, max_age: parseInt(e.target.value) }))}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>
                          MX Records
                        </Typography>
                        {mtastsForm.mx_records.map((record, index) => (
                          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <TextField
                              fullWidth
                              label={`MX Record ${index + 1}`}
                              value={record}
                              onChange={(e) => updateMXRecord(index, e.target.value)}
                              placeholder="mail.example.com"
                              size="small"
                            />
                            <IconButton
                              onClick={() => removeMXRecord(index)}
                              size="small"
                              disabled={mtastsForm.mx_records.length === 1}
                            >
                              <RemoveIcon />
                            </IconButton>
                          </Box>
                        ))}
                        <Button
                          onClick={addMXRecord}
                          startIcon={<AddIcon />}
                          size="small"
                          sx={{ mt: 1 }}
                        >
                          Add MX Record
                        </Button>
                      </Grid>
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={mtastsForm.include_subdomains}
                              onChange={(e) => setMtastsForm(prev => ({ ...prev, include_subdomains: e.target.checked }))}
                            />
                          }
                          label="Include subdomains"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          size="large"
                          onClick={() => generateMTASTS()}
                          disabled={loading || !mtastsForm.domain}
                          startIcon={loading ? <CircularProgress size={20} /> : <ShieldIcon />}
                          sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 0,
                            textTransform: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                            '&:hover': {
                              boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          Generate MTA-STS Record
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Zoom>
              )}

              {/* TLS-RPT Generator */}
              {activeTab === 4 && (
                <Zoom in timeout={400}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <ReportIcon color="primary" />
                      <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        TLS-RPT Record Generator
                      </Typography>
                    </Box>
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Domain"
                          value={tlsrptForm.domain}
                          onChange={(e) => { setTlsrptForm(prev => ({ ...prev, domain: e.target.value })); setFieldError('tlsrptDomain', ''); if (error) setError(null); }}
                          placeholder="example.com"
                          error={!!fieldErrors.tlsrptDomain}
                          helperText={fieldErrors.tlsrptDomain}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Report URI(s)"
                          value={tlsrptForm.report_uri}
                          onChange={(e) => { setTlsrptForm(prev => ({ ...prev, report_uri: e.target.value })); setFieldError('tlsrptReportUri', ''); if (error) setError(null); }}
                          placeholder="reports@example.com, mailto:sec@example.com, https://report.example.com/tls"
                          error={!!fieldErrors.tlsrptReportUri}
                          helperText={fieldErrors.tlsrptReportUri || 'Comma-separated. mailto: will be added if missing.'}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={tlsrptForm.include_subdomains}
                              onChange={(e) => setTlsrptForm(prev => ({ ...prev, include_subdomains: e.target.checked }))}
                            />
                          }
                          label="Include subdomains"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          size="large"
                          onClick={() => generateTLSRPT()}
                          disabled={loading || !tlsrptForm.domain || !tlsrptForm.report_uri}
                          startIcon={loading ? <CircularProgress size={20} /> : <ReportIcon />}
                          sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 0,
                            textTransform: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                            '&:hover': {
                              boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                              transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          Generate TLS-RPT Record
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Zoom>
              )}

              {renderResult()}
            </CardContent>
          </Card>
        </Fade>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={1800}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMsg}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </PageLayout>
  );
};

export default RecordGenerator; 