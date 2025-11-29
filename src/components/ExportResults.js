import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Alert,
  CircularProgress,
  Grid,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Download,
  PictureAsPdf,
  Description,
  Email,
  Close,
  TableChart,
} from '@mui/icons-material';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { getSummaryText, formatSummaryText } from '../utils/summaryUtils';

const ExportResults = ({ open, onClose, results, domain }) => {
  const [exportFormat, setExportFormat] = useState('pdf');
  const [emailAddress, setEmailAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [exportOptions, setExportOptions] = useState({
    overallScore: true,
    protocolStatus: true,
    recommendations: true,
    riskAssessment: true,
    scoringBreakdown: true,
  });

  const exportFormats = [
    { value: 'pdf', label: 'PDF Report', icon: <PictureAsPdf /> },
    { value: 'excel', label: 'Excel Report', icon: <TableChart /> },
    { value: 'json', label: 'JSON Data', icon: <Description /> },
    { value: 'csv', label: 'CSV Summary', icon: <Description /> },
    { value: 'html', label: 'HTML Report', icon: <Description /> },
  ];

  const handleExport = async () => {
    setLoading(true);
    setSuccess('');

    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Generate export data based on format
      const filename = `domain-security-report-${domain}-${new Date().toISOString().split('T')[0]}`;
      
      switch (exportFormat) {
        case 'pdf':
          generatePDF(results, domain, filename);
          break;
        case 'excel':
          generateExcel(results, domain, filename);
          break;
        case 'json':
          generateJSON(results, domain, filename);
          break;
        case 'csv':
          generateCSV(results, domain, filename);
          break;
        case 'html':
          generateHTML(results, domain, filename);
          break;
        default:
          throw new Error('Unsupported export format');
      }
      
      setSuccess(`Report exported successfully as ${exportFormat.toUpperCase()}`);
      
      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
        setSuccess('');
      }, 2000);
    } catch (error) {
      console.error('Export failed:', error);
      setSuccess('Export failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailExport = async () => {
    if (!emailAddress || !emailAddress.includes('@')) {
      return;
    }

    setLoading(true);
    setSuccess('');

    try {
      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSuccess(`Report sent to ${emailAddress}`);
      
      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
        setSuccess('');
        setEmailAddress('');
      }, 2000);
    } catch (error) {
      console.error('Email export failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = (results, domain, filename) => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Domain Security Report', 20, 20);
    
    // Add domain and date
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Domain: ${domain}`, 20, 35);
    doc.text(`Scan Date: ${new Date().toLocaleDateString()}`, 20, 45);
    
    // Add overall score
    if (exportOptions.overallScore && results.score !== undefined) {
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Overall Security Score', 20, 65);
      
      doc.setFontSize(24);
      const score = results.score || results.overall_score || 0;
      const scoreColor = score >= 80 ? [76, 175, 80] : score >= 60 ? [255, 152, 0] : [244, 67, 54];
      doc.setTextColor(...scoreColor);
      doc.text(`${score}/100`, 20, 80);
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      doc.text(`Risk Level: ${results.risk_level || 'Unknown'}`, 20, 90);
    }
    
    let yPosition = 110;
    
    // Add AI Summary or fallback summary
    if (exportOptions.overallScore) {
      const summaryData = getSummaryText(results);
      if (summaryData.text) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(summaryData.isAI ? 'AI-Generated Summary' : 'Summary', 20, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const formattedSummary = formatSummaryText(summaryData.text);
        formattedSummary.forEach((paragraph) => {
          paragraph.forEach((line) => {
            const lines = doc.splitTextToSize(line, 170);
            doc.text(lines, 20, yPosition);
            yPosition += lines.length * 5;
          });
          yPosition += 3; // Space between paragraphs
        });
        yPosition += 5;
      }
    }
    
    // Add protocol status table
    if (exportOptions.protocolStatus && results.protocol_status) {
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Protocol Analysis', 20, yPosition);
      yPosition += 10;
      
      const tableData = [];
      Object.entries(results.protocol_status).forEach(([protocol, data]) => {
        if (Array.isArray(data)) {
          data.forEach(item => {
            tableData.push([
              protocol.toUpperCase(),
              item.status || 'Unknown',
              item.score || 'N/A',
              item.record ? item.record.substring(0, 40) + '...' : 'N/A'
            ]);
          });
        } else {
          tableData.push([
            protocol.toUpperCase(),
            data.status || 'Unknown',
            data.score || 'N/A',
            data.record ? data.record.substring(0, 40) + '...' : 'N/A'
          ]);
        }
      });
      
      doc.autoTable({
        startY: yPosition,
        head: [['Protocol', 'Status', 'Score', 'Record']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 25 },
          2: { cellWidth: 20 },
          3: { cellWidth: 80 }
        }
      });
      
      yPosition = doc.lastAutoTable.finalY + 10;
    }
    
    // Add recommendations
    if (exportOptions.recommendations && results.recommendations) {
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Recommendations', 20, yPosition);
      yPosition += 10;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      results.recommendations.forEach((rec, index) => {
        const text = `${index + 1}. ${rec}`;
        const lines = doc.splitTextToSize(text, 170);
        doc.text(lines, 20, yPosition);
        yPosition += lines.length * 5;
      });
      yPosition += 5;
    }
    
    // Add risk assessment
    if (exportOptions.riskAssessment && results.risk_assessment) {
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Risk Assessment', 20, yPosition);
      yPosition += 10;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const risk = results.risk_assessment;
      doc.text(`Level: ${risk.level || 'Unknown'}`, 20, yPosition);
      yPosition += 7;
      doc.text(`Description: ${risk.description || 'N/A'}`, 20, yPosition);
      yPosition += 7;
      doc.text(`Action Required: ${risk.action_required || 'N/A'}`, 20, yPosition);
    }
    
    // Save PDF
    doc.save(`${filename}.pdf`);
  };

  const generateExcel = (results, domain, filename) => {
    const workbook = XLSX.utils.book_new();
    
    // Overall Summary Sheet
    const summaryData = [
      ['Domain Security Report'],
      [''],
      ['Domain', domain],
      ['Scan Date', new Date().toLocaleDateString()],
      ['Overall Score', results.score || results.overall_score || 0],
      ['Risk Level', results.risk_level || 'Unknown'],
      [''],
    ];
    
    // Add AI Summary or fallback summary
    const summaryDataObj = getSummaryText(results);
    if (summaryDataObj.text) {
      summaryData.push([summaryDataObj.isAI ? 'AI-Generated Summary' : 'Summary', '']);
      const formattedSummary = formatSummaryText(summaryDataObj.text);
      formattedSummary.forEach((paragraph) => {
        summaryData.push([paragraph.join(' '), '']);
      });
      summaryData.push(['']);
    }
    
    // Add Risk Assessment
    summaryData.push(
      ['Risk Assessment'],
      ['Level', results.risk_assessment?.level || 'Unknown'],
      ['Description', results.risk_assessment?.description || 'N/A'],
      ['Action Required', results.risk_assessment?.action_required || 'N/A'],
    );
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    // Protocol Status Sheet
    if (exportOptions.protocolStatus && results.protocol_status) {
      const protocolData = [['Protocol', 'Status', 'Score', 'Record', 'Details']];
      
      Object.entries(results.protocol_status).forEach(([protocol, data]) => {
        if (Array.isArray(data)) {
          data.forEach(item => {
            protocolData.push([
              protocol.toUpperCase(),
              item.status || 'Unknown',
              item.score || 'N/A',
              item.record || 'N/A',
              item.details || 'N/A'
            ]);
          });
        } else {
          protocolData.push([
            protocol.toUpperCase(),
            data.status || 'Unknown',
            data.score || 'N/A',
            data.record || 'N/A',
            data.details || 'N/A'
          ]);
        }
      });
      
      const protocolSheet = XLSX.utils.aoa_to_sheet(protocolData);
      XLSX.utils.book_append_sheet(workbook, protocolSheet, 'Protocols');
    }
    
    // Recommendations Sheet
    if (exportOptions.recommendations && results.recommendations) {
      const recData = [['#', 'Recommendation']];
      results.recommendations.forEach((rec, index) => {
        recData.push([index + 1, rec]);
      });
      
      const recSheet = XLSX.utils.aoa_to_sheet(recData);
      XLSX.utils.book_append_sheet(workbook, recSheet, 'Recommendations');
    }
    
    // Scoring Breakdown Sheet
    if (exportOptions.scoringBreakdown && results.scoring_breakdown) {
      const scoringData = [['Category', 'Earned Points', 'Total Points', 'Percentage']];
      
      Object.entries(results.scoring_breakdown).forEach(([category, data]) => {
        const percentage = data.total_points > 0 ? ((data.earned_points / data.total_points) * 100).toFixed(1) : 0;
        scoringData.push([
          category,
          data.earned_points,
          data.total_points,
          `${percentage}%`
        ]);
      });
      
      const scoringSheet = XLSX.utils.aoa_to_sheet(scoringData);
      XLSX.utils.book_append_sheet(workbook, scoringSheet, 'Scoring');
    }
    
    // Save Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `${filename}.xlsx`);
  };

  const generateJSON = (results, domain, filename) => {
    const exportData = {
      domain,
      scanDate: new Date().toISOString(),
      results
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    saveAs(blob, `${filename}.json`);
  };

  const generateCSV = (results, domain, filename) => {
    const headers = ['Protocol', 'Status', 'Score', 'Record', 'Details'];
    const rows = [];

    if (results.protocol_status) {
      Object.entries(results.protocol_status).forEach(([protocol, data]) => {
        if (Array.isArray(data)) {
          data.forEach(item => {
            rows.push([
              `${protocol.toUpperCase()} (${item.selector || 'default'})`,
              item.status || 'unknown',
              item.score || 'N/A',
              `"${(item.record || '').replace(/"/g, '""')}"`,
              `"${(item.details || '').replace(/"/g, '""')}"`
            ]);
          });
        } else {
          rows.push([
            protocol.toUpperCase(),
            data.status || 'unknown',
            data.score || 'N/A',
            `"${(data.record || '').replace(/"/g, '""')}"`,
            `"${(data.details || '').replace(/"/g, '""')}"`
          ]);
        }
      });
    }

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    saveAs(blob, `${filename}.csv`);
  };

  const generateHTML = (results, domain, filename) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Domain Security Report - ${domain}</title>
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 20px; 
              line-height: 1.6;
              color: #333;
            }
            .header { 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px; 
              border-radius: 0; 
              margin-bottom: 30px;
            }
            .score { 
              font-size: 3em; 
              font-weight: bold; 
              margin: 10px 0;
            }
            .protocol { 
              margin: 15px 0; 
              padding: 15px; 
              border: 1px solid #ddd; 
              border-radius: 0;
              background: #f9f9f9;
            }
            .status-pass { color: #4caf50; font-weight: bold; }
            .status-fail { color: #f44336; font-weight: bold; }
            .status-warning { color: #ff9800; font-weight: bold; }
            .recommendations { background: #e3f2fd; padding: 20px; border-radius: 0; margin: 20px 0; }
            .risk-assessment { background: #fff3e0; padding: 20px; border-radius: 0; margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .metric { display: inline-block; margin: 10px 20px 10px 0; }
            .metric-value { font-size: 1.5em; font-weight: bold; color: #1976d2; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Domain Security Report</h1>
            <div class="metric">
              <div>Domain</div>
              <div class="metric-value">${domain}</div>
            </div>
            <div class="metric">
              <div>Scan Date</div>
              <div class="metric-value">${new Date().toLocaleDateString()}</div>
            </div>
            <div class="metric">
              <div>Overall Score</div>
              <div class="score">${results.score || results.overall_score || 0}/100</div>
            </div>
            <div class="metric">
              <div>Risk Level</div>
              <div class="metric-value">${results.risk_level || 'Unknown'}</div>
            </div>
          </div>
          
          ${(() => {
            const summaryDataObj = getSummaryText(results);
            if (summaryDataObj.text) {
              const formattedSummary = formatSummaryText(summaryDataObj.text);
              const summaryHTML = formattedSummary.map(paragraph => 
                `<p>${paragraph.join('<br>')}</p>`
              ).join('');
              return `
            <div class="${summaryDataObj.isAI ? 'ai-summary' : 'summary'}" style="background: ${summaryDataObj.isAI ? '#e3f2fd' : '#f5f5f5'}; padding: 20px; border-radius: 0; margin: 20px 0;">
              <h2>${summaryDataObj.isAI ? '🤖 AI-Generated Summary' : 'Summary'}</h2>
              ${summaryHTML}
            </div>
          `;
            }
            return '';
          })()}
          
          ${generateProtocolHTML(results)}
          
          ${results.recommendations ? `
            <div class="recommendations">
              <h2>Recommendations</h2>
              <ol>
                ${results.recommendations.map(rec => `<li>${rec}</li>`).join('')}
              </ol>
            </div>
          ` : ''}
          
          ${results.risk_assessment ? `
            <div class="risk-assessment">
              <h2>Risk Assessment</h2>
              <p><strong>Level:</strong> ${results.risk_assessment.level || 'Unknown'}</p>
              <p><strong>Description:</strong> ${results.risk_assessment.description || 'N/A'}</p>
              <p><strong>Action Required:</strong> ${results.risk_assessment.action_required || 'N/A'}</p>
            </div>
          ` : ''}
        </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    saveAs(blob, `${filename}.html`);
  };

  const generateProtocolHTML = (results) => {
    if (!results.protocol_status) return '<p>No protocol data available</p>';

    let html = '<h2>Protocol Analysis</h2><table><tr><th>Protocol</th><th>Status</th><th>Score</th><th>Record</th></tr>';
    
    Object.entries(results.protocol_status).forEach(([protocol, data]) => {
      if (Array.isArray(data)) {
        data.forEach(item => {
          const statusClass = `status-${item.status?.toLowerCase() || 'unknown'}`;
          html += `
            <tr>
              <td>${protocol.toUpperCase()} (${item.selector || 'default'})</td>
              <td class="${statusClass}">${item.status || 'Unknown'}</td>
              <td>${item.score || 'N/A'}</td>
              <td>${item.record || 'N/A'}</td>
            </tr>
          `;
        });
      } else {
        const statusClass = `status-${data.status?.toLowerCase() || 'unknown'}`;
        html += `
          <tr>
            <td>${protocol.toUpperCase()}</td>
            <td class="${statusClass}">${data.status || 'Unknown'}</td>
            <td>${data.score || 'N/A'}</td>
            <td>${data.record || 'N/A'}</td>
          </tr>
        `;
      }
    });
    
    html += '</table>';
    return html;
  };

  const handleOptionChange = (option) => {
    setExportOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">
            Export Scan Results
          </Typography>
          <Button onClick={onClose} sx={{ minWidth: 'auto' }}>
            <Close />
          </Button>
        </Box>
      </DialogTitle>

      <DialogContent>
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Export your domain security scan results in various formats for reporting and analysis.
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Export Format</InputLabel>
              <Select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                label="Export Format"
              >
                {exportFormats.map((format) => (
                  <MenuItem key={format.value} value={format.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {format.icon}
                      {format.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Export Options
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.overallScore}
                    onChange={() => handleOptionChange('overallScore')}
                    size="small"
                  />
                }
                label="Overall Score"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.protocolStatus}
                    onChange={() => handleOptionChange('protocolStatus')}
                    size="small"
                  />
                }
                label="Protocol Status"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.recommendations}
                    onChange={() => handleOptionChange('recommendations')}
                    size="small"
                  />
                }
                label="Recommendations"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.riskAssessment}
                    onChange={() => handleOptionChange('riskAssessment')}
                    size="small"
                  />
                }
                label="Risk Assessment"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.scoringBreakdown}
                    onChange={() => handleOptionChange('scoringBreakdown')}
                    size="small"
                  />
                }
                label="Scoring Breakdown"
              />
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              Email Export (Optional)
            </Typography>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={emailAddress}
              onChange={(e) => setEmailAddress(e.target.value)}
              placeholder="Enter email to receive report"
              size="small"
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        
        {emailAddress && emailAddress.includes('@') && (
          <Button
            variant="outlined"
            startIcon={<Email />}
            onClick={handleEmailExport}
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Email Report'}
          </Button>
        )}
        
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={20} /> : <Download />}
          onClick={handleExport}
          disabled={loading}
        >
          {loading ? 'Exporting...' : 'Export Report'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExportResults; 