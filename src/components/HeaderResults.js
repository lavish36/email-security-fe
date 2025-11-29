import React from 'react';
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  Chip,
  Divider,
  Button,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';

const KeyValue = ({ label, value }) => (
  <Box sx={{ mb: 1 }}>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{value ?? '—'}</Typography>
  </Box>
);

const MonospaceBlock = ({ title, value }) => (
  <Box sx={{ mt: 1 }}>
    {title && (
      <Typography variant="caption" color="text.secondary">{title}</Typography>
    )}
    <Box sx={{
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      fontSize: '0.8125rem',
      color: 'text.secondary',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'anywhere',
      maxHeight: 240,
      overflowY: 'auto',
      p: 1,
      border: 1,
      borderColor: 'divider',
      borderRadius: 0,
      backgroundColor: 'background.paper',
    }}>
      {value || '—'}
    </Box>
  </Box>
);

const HeaderResults = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const data = state?.result;
  const meta = state?.meta;

  if (!data) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="info">No results to display. Please run a header analysis first.</Alert>
        <Box sx={{ mt: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/header-analysis')}>Back to Header Analysis</Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Header Analysis Results</Typography>
        {typeof data.industry_score === 'number' && (
          <Chip label={`Score ${Math.round(data.industry_score)}/10`} color="primary" />
        )}
      </Box>
      {meta && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {meta.message} • {new Date(meta.timestamp || Date.now()).toLocaleString()}
        </Typography>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Message Details</Typography>
              <KeyValue label="From" value={data.identities?.from_email} />
              <KeyValue label="From Name" value={data.identities?.from_name} />
              <KeyValue label="From Domain" value={data.identities?.from_domain} />
              <KeyValue label="Return-Path" value={data.identities?.return_path} />
              <KeyValue label="Return-Path Domain" value={data.identities?.return_path_domain} />
              <KeyValue label="Subject" value={data.identities?.subject} />
              <KeyValue label="Date" value={data.identities?.date} />
              <KeyValue label="Message-ID" value={data.identities?.message_id} />
              <KeyValue label="To" value={(data.identities?.to || []).join(', ')} />
              <KeyValue label="Cc" value={(data.identities?.cc || []).join(', ')} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Authentication</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}><KeyValue label="SPF" value={data.authentication_results?.spf} /></Grid>
                <Grid item xs={12} md={6}><KeyValue label="DKIM" value={data.authentication_results?.dkim} /></Grid>
                <Grid item xs={12} md={6}><KeyValue label="DMARC" value={data.authentication_results?.dmarc} /></Grid>
                <Grid item xs={12} md={6}><KeyValue label="Client IP" value={data.authentication_results?.client_ip} /></Grid>
                <Grid item xs={12}><KeyValue label="SMTP Mail From" value={data.authentication_results?.smtp_mailfrom} /></Grid>
                <Grid item xs={12}><KeyValue label="Header From" value={data.authentication_results?.header_from} /></Grid>
                {data.authentication_results?.raw && (
                  <Grid item xs={12}><MonospaceBlock title="Raw" value={data.authentication_results.raw} /></Grid>
                )}
                {data.authentication_results?.arc_raw && (
                  <Grid item xs={12}><MonospaceBlock title="ARC" value={data.authentication_results.arc_raw} /></Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Received Hops {typeof data.received_chain_count === 'number' ? `(Chain: ${data.received_chain_count})` : ''}</Typography>
              <Grid container spacing={2}>
                {(data.received_hops || []).map((hop, i) => (
                  <Grid item xs={12} md={6} key={i}>
                    <Card variant="outlined">
                      <CardContent>
                        <Grid container spacing={1}>
                          <Grid item xs={12} md={6}><KeyValue label="From" value={hop.from} /></Grid>
                          <Grid item xs={12} md={6}><KeyValue label="By" value={hop.by} /></Grid>
                          <Grid item xs={12} md={6}><KeyValue label="With" value={hop.with} /></Grid>
                          <Grid item xs={12} md={6}><KeyValue label="ID" value={hop.id} /></Grid>
                          <Grid item xs={12}><KeyValue label="Date" value={hop.date} /></Grid>
                          {hop.raw && (<Grid item xs={12}><MonospaceBlock title="Raw" value={hop.raw} /></Grid>)}
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>DNS Posture</Typography>
              <KeyValue label="Primary Domain" value={data.dns_posture?.primary_domain} />
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" sx={{ mb: 1 }}>SPF</Typography>
              <MonospaceBlock value={JSON.stringify(data.dns_posture?.spf || {}, null, 2)} />
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>DKIM</Typography>
              <MonospaceBlock value={JSON.stringify(data.dns_posture?.dkim || {}, null, 2)} />
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>DMARC</Typography>
              <MonospaceBlock value={JSON.stringify(data.dns_posture?.dmarc || {}, null, 2)} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default HeaderResults;


