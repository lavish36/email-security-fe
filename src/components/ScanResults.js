import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  Paper,
} from '@mui/material';
import {
  Security,
  Speed,
  CheckCircle,
  Warning,
  Error,
  ExpandMore,
  Info,
  Download,
  AutoAwesome,
} from '@mui/icons-material';
import ExportResults from './ExportResults';
import { getSummaryText } from '../utils/summaryUtils';
import MarkdownText from './MarkdownText';

const ScanResults = ({ results, scanType }) => {
  const [exportOpen, setExportOpen] = useState(false);
  const getScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getRiskLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'low_risk': return 'success';
      case 'medium_risk': return 'warning';
      case 'high_risk': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass':
      case 'secure':
      case 'success':
        return <CheckCircle color="success" />;
      case 'warning':
      case 'partial':
        return <Warning color="warning" />;
      case 'fail':
      case 'insecure':
      case 'error':
        return <Error color="error" />;
      default:
        return <Info color="info" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass':
      case 'secure':
      case 'success':
        return 'success';
      case 'warning':
      case 'partial':
        return 'warning';
      case 'fail':
      case 'insecure':
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  };

  const formatScore = (score) => {
    if (typeof score !== 'number') return 0;
    return Math.round(score);
  };

  // Derived fields to normalize API variations
  const normalizedRiskLevel = (results.overall_status || results.risk_level || results.risk_assessment?.level || 'unknown');
  const mxRecords = (results.mx?.mx_records || results.mx?.records || []);
  const mxScore = (results.mx?.score !== undefined ? results.mx.score : results.mx?.security_score);

  return (
    <Card elevation={2} sx={{ mt: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {scanType === 'fast' ? <Speed color="success" /> : <Security color="primary" />}
            <Typography variant="h5" sx={{ ml: 1 }}>
              {scanType === 'fast' ? 'Fast Scan' : 'Full Scan'} Results
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={() => setExportOpen(true)}
            size="small"
          >
            Export Results
          </Button>
        </Box>

        {/* Domain Info */}
        <Typography variant="h6" gutterBottom>
          {results.domain}
        </Typography>

        {/* Overall Score */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body1">Overall Security Score</Typography>
            <Typography variant="h4" color={`${getScoreColor(results.overall_score || results.score)}.main`}>
              {formatScore(results.overall_score || results.score)}/100
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={formatScore(results.overall_score || results.score)}
            color={getScoreColor(results.overall_score || results.score)}
            sx={{ height: 8, borderRadius: 0 }}
          />
        </Box>

        {/* Risk Level */}
        <Box sx={{ mb: 3 }}>
          <Chip
            label={`${String(normalizedRiskLevel || 'unknown').replace('_', ' ').toUpperCase()}`}
            color={getRiskLevelColor(normalizedRiskLevel)}
            icon={getStatusIcon(results.overall_status || results.status)}
            sx={{ fontSize: '1rem', padding: '8px 16px' }}
          />
        </Box>

        {/* Scan Type Alert */}
        {scanType === 'fast' && (
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>Fast Scan Mode:</strong> This scan includes only core protocols (SPF, DKIM, DMARC, MX). 
              For comprehensive analysis including WHOIS, geolocation, and threat intelligence, use the Full Scan option.
            </Typography>
          </Alert>
        )}

        {/* Risk Assessment */}
        {results.risk_assessment && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Risk Assessment
            </Typography>
            <Alert severity={getRiskLevelColor(normalizedRiskLevel)} sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Severity:</strong> {results.risk_assessment.severity || 'Unknown'}
              </Typography>
              <Typography variant="body2">
                <strong>Action Required:</strong> {results.risk_assessment.action_required || 'None'}
              </Typography>
              <Typography variant="body2">
                {results.risk_assessment.description}
              </Typography>
            </Alert>
            
            {results.risk_assessment.critical_vulnerabilities?.length > 0 && (
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Critical Issues:
                </Typography>
                <List dense>
                  {results.risk_assessment.critical_vulnerabilities.map((vuln, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Error color="error" />
                      </ListItemIcon>
                      <ListItemText primary={vuln} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </Box>
        )}

        {/* Protocol Results */}
        <Typography variant="h6" gutterBottom>
          Protocol Analysis
        </Typography>

        <Grid container spacing={2}>
          {/* SPF */}
          {(results.spf || results.protocol_status?.spf) && (
            <Grid item xs={12} md={6}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    {getStatusIcon((results.spf || results.protocol_status?.spf)?.status)}
                    <Typography sx={{ ml: 1 }}>SPF Record</Typography>
                    <Chip
                      label={(results.spf || results.protocol_status?.spf)?.status}
                      color={getStatusColor((results.spf || results.protocol_status?.spf)?.status)}
                      size="small"
                      sx={{ ml: 'auto' }}
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Record:</strong> {(results.spf || results.protocol_status?.spf)?.record || 'Not found'}
                  </Typography>
                  {(results.spf || results.protocol_status?.spf)?.score && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Score:</strong> {formatScore((results.spf || results.protocol_status?.spf)?.score)}/100
                    </Typography>
                  )}
                  {(results.spf || results.protocol_status?.spf)?.exists !== undefined && (
                    <Typography variant="body2">
                      <strong>Exists:</strong> {(results.spf || results.protocol_status?.spf)?.exists ? 'Yes' : 'No'}
                    </Typography>
                  )}
                                   {(results.spf || results.protocol_status?.spf)?.warnings?.map((warning, index) => (
                   <Typography key={index} variant="body2" color="warning.main" sx={{ mt: 1 }}>
                     ⚠️ {warning}
                   </Typography>
                 ))}
                 {(results.spf || results.protocol_status?.spf)?.recommendations?.map((rec, index) => (
                   <Typography key={index} variant="body2" color="info.main" sx={{ mt: 1 }}>
                     💡 {rec}
                   </Typography>
                 ))}
                </AccordionDetails>
              </Accordion>
            </Grid>
          )}

          {/* DKIM */}
          {(results.dkim || results.protocol_status?.dkim) && (
            <Grid item xs={12} md={6}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    {getStatusIcon((results.dkim || results.protocol_status?.dkim)?.some(d => d.status === 'pass') ? 'pass' : 'fail')}
                    <Typography sx={{ ml: 1 }}>DKIM Records</Typography>
                    <Chip
                      label={`${(results.dkim || results.protocol_status?.dkim)?.filter(d => d.exists).length || 0} found`}
                      color="info"
                      size="small"
                      sx={{ ml: 'auto' }}
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  {Array.isArray(results.dkim || results.protocol_status?.dkim) ? (
                    (results.dkim || results.protocol_status?.dkim).map((dkim, index) => (
                      <Box key={index} sx={{ mb: 1, p: 1, border: 1, borderColor: 'divider', borderRadius: 0 }}>
                        <Typography variant="body2" fontWeight="bold">
                          Selector: {dkim.selector}
                        </Typography>
                        <Typography variant="body2">
                          Status: {dkim.status}
                        </Typography>
                        {dkim.score !== undefined && (
                          <Typography variant="body2">
                            Score: {formatScore(dkim.score)}/100
                          </Typography>
                        )}
                        {dkim.exists !== undefined && (
                          <Typography variant="body2">
                            Exists: {dkim.exists ? 'Yes' : 'No'}
                          </Typography>
                        )}
                        {Array.isArray(dkim.warnings) && dkim.warnings.map((w, i) => (
                          <Typography key={`w-${i}`} variant="body2" color="warning.main" sx={{ mt: 0.5 }}>
                            ⚠️ {w}
                          </Typography>
                        ))}
                        {Array.isArray(dkim.recommendations) && dkim.recommendations.map((r, i) => (
                          <Typography key={`r-${i}`} variant="body2" color="info.main" sx={{ mt: 0.5 }}>
                            💡 {r}
                          </Typography>
                        ))}
                      </Box>
                    ))
                  ) : (
                    <Typography variant="body2">
                      <strong>Status:</strong> {(results.dkim || results.protocol_status?.dkim)?.status}
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            </Grid>
          )}

          {/* DMARC */}
          {results.dmarc && (
            <Grid item xs={12} md={6}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    {getStatusIcon(results.dmarc.status)}
                    <Typography sx={{ ml: 1 }}>DMARC Policy</Typography>
                    <Chip
                      label={results.dmarc.policy || 'none'}
                      color={getStatusColor(results.dmarc.status)}
                      size="small"
                      sx={{ ml: 'auto' }}
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Policy:</strong> {results.dmarc.policy || 'Not configured'}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Score:</strong> {formatScore(results.dmarc.score)}/100
                  </Typography>
                  {results.dmarc.subdomain_policy && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Subdomain Policy:</strong> {results.dmarc.subdomain_policy}
                    </Typography>
                  )}
                  {results.dmarc.exists !== undefined && (
                    <Typography variant="body2">
                      <strong>Exists:</strong> {results.dmarc.exists ? 'Yes' : 'No'}
                    </Typography>
                  )}
                  {results.dmarc.warnings?.map((warning, index) => (
                    <Typography key={index} variant="body2" color="warning.main" sx={{ mt: 1 }}>
                      ⚠️ {warning}
                    </Typography>
                  ))}
                  {results.dmarc.recommendations?.map((rec, index) => (
                    <Typography key={index} variant="body2" color="info.main" sx={{ mt: 1 }}>
                      💡 {rec}
                    </Typography>
                  ))}
                </AccordionDetails>
              </Accordion>
            </Grid>
          )}

          {/* MX Records */}
          {results.mx && (
            <Grid item xs={12} md={6}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    <Info color="info" />
                    <Typography sx={{ ml: 1 }}>MX Records</Typography>
                    <Chip
                      label={`${mxRecords.length} servers`}
                      color="info"
                      size="small"
                      sx={{ ml: 'auto' }}
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  {mxRecords.map((mx, index) => (
                    <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                      <strong>{mx.preference ?? mx.priority}:</strong> {mx.exchange}
                    </Typography>
                  ))}
                  {mxScore !== undefined && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Score:</strong> {formatScore(mxScore)}/100
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            </Grid>
          )}

          {/* Additional protocols for full scan */}
          {scanType === 'full' && (
            <>
              {/* BIMI */}
              {results.bimi && (
                <Grid item xs={12} md={6}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        {getStatusIcon(results.bimi.status)}
                        <Typography sx={{ ml: 1 }}>BIMI</Typography>
                        <Chip
                          label={results.bimi.status}
                          color={getStatusColor(results.bimi.status)}
                          size="small"
                          sx={{ ml: 'auto' }}
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2">
                        <strong>Status:</strong> {results.bimi.status}
                      </Typography>
                      {results.bimi.score !== undefined && (
                        <Typography variant="body2">
                          <strong>Score:</strong> {formatScore(results.bimi.score)}/100
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              )}

              {/* TLS */}
              {results.tls && (
                <Grid item xs={12} md={6}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        {getStatusIcon(results.tls.status)}
                        <Typography sx={{ ml: 1 }}>TLS/STARTTLS</Typography>
                        <Chip
                          label={results.tls.status}
                          color={getStatusColor(results.tls.status)}
                          size="small"
                          sx={{ ml: 'auto' }}
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="body2">
                        <strong>Status:</strong> {results.tls.status}
                      </Typography>
                      {results.tls.score !== undefined && (
                        <Typography variant="body2">
                          <strong>Score:</strong> {formatScore(results.tls.score)}/100
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              )}
            </>
          )}
        </Grid>

        {/* Summary - Priority: ai_summary > summary_text > quick_summary > summary (array) */}
        {(() => {
          const summaryData = getSummaryText(results);
          const hasArraySummary = Array.isArray(results.summary) && results.summary.length > 0;
          
          // Show new summary format (ai_summary, summary_text, or quick_summary) if available
          if (summaryData.text) {
            return (
              <Box sx={{ mt: 3 }}>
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
              </Box>
            );
          }
          
          // Fallback to array summary format for backward compatibility
          if (hasArraySummary) {
            return (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Summary
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  {results.summary.map((item, index) => (
                    <Typography key={index} component="li" variant="body2">
                      {item}
                    </Typography>
                  ))}
                </Box>
              </Box>
            );
          }
          
          return null;
        })()}

        {/* Recommendations */}
        {results.recommendations && results.recommendations.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Info color="info" />
              Recommendations
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                Based on your scan results, here are our recommendations to improve your email security:
              </Typography>
              <List dense>
                {results.recommendations.map((recommendation, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        {index + 1}.
                      </Typography>
                    </ListItemIcon>
                    <ListItemText
                      primary={recommendation}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Alert>
          </Box>
        )}

        {/* Warnings */}
        {results.warnings && results.warnings.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Warning color="warning" />
              Warnings
            </Typography>
            <Alert severity="warning">
              <List dense>
                {results.warnings.map((warning, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                        ⚠️
                      </Typography>
                    </ListItemIcon>
                    <ListItemText
                      primary={warning}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Alert>
          </Box>
        )}

        {/* Scoring Breakdown */}
        {results.scoring_breakdown && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Speed color="success" />
              Scoring Breakdown
            </Typography>
            <Grid container spacing={2}>
              {Object.entries(results.scoring_breakdown).map(([category, data]) => (
                <Grid item xs={12} md={6} key={category}>
                  <Paper elevation={1} sx={{ p: 2 }}>
                    <Typography variant="subtitle1" gutterBottom sx={{ textTransform: 'capitalize' }}>
                      {category.replace(/_/g, ' ')}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <LinearProgress
                        variant="determinate"
                        value={(data.earned_points / data.total_points) * 100}
                        color={data.earned_points === data.total_points ? 'success' : 'warning'}
                        sx={{ flexGrow: 1, height: 8, borderRadius: 0 }}
                      />
                      <Typography variant="body2" fontWeight="bold">
                        {data.earned_points}/{data.total_points}
                      </Typography>
                    </Box>
                    {data.components && (
                      <Box>
                        {Object.entries(data.components).map(([component, compData]) => (
                          <Box key={component} sx={{ mb: 1 }}>
                            <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ textTransform: 'capitalize' }}>{component}:</span>
                              <span>{compData.earned_points}/{compData.max_points}</span>
                            </Typography>
                            <Chip
                              label={compData.status || compData.technical_status}
                              color={getStatusColor(compData.status || compData.technical_status)}
                              size="small"
                              sx={{ mt: 0.5 }}
                            />
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Risk Assessment */}
        {results.risk_assessment && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security color="primary" />
              Risk Assessment
            </Typography>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Risk Level
                  </Typography>
                  <Chip
                    label={results.risk_assessment.level?.replace('_', ' ').toUpperCase() || 'Unknown'}
                    color={getRiskLevelColor(results.risk_assessment.level)}
                    size="medium"
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {results.risk_assessment.description || 'No description available'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Action Required
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {results.risk_assessment.action_required || 'No specific action required'}
                  </Typography>
                  {results.risk_assessment.critical_vulnerabilities && results.risk_assessment.critical_vulnerabilities.length > 0 && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Critical Vulnerabilities
                      </Typography>
                      <List dense>
                        {results.risk_assessment.critical_vulnerabilities.map((vuln, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <Typography variant="body2" sx={{ color: 'error.main' }}>
                                ⚠️
                              </Typography>
                            </ListItemIcon>
                            <ListItemText
                              primary={vuln}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Paper>
          </Box>
        )}

        {/* Scan Info */}
        <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            Scan completed at: {new Date(results.scan_timestamp || Date.now()).toLocaleString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Scan type: {scanType === 'fast' ? 'Fast Scan (20-30s)' : 'Full Scan (1-2min)'}
          </Typography>
        </Box>
      </CardContent>
      
      {/* Export Modal */}
      <ExportResults
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        results={results}
        domain={results.domain}
      />
    </Card>
  );
};

export default ScanResults; 