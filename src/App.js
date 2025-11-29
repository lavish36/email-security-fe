import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { theme } from './theme/theme';
import Sidebar from './components/Sidebar';
import DomainScanner from './components/DomainScanner';
import SecurityDashboard from './components/SecurityDashboard';
import HeaderAnalysis from './components/HeaderAnalysis';
import RecordGenerator from './components/RecordGenerator';
import IntelligenceHub from './components/IntelligenceHub';
import GuidesHub from './components/GuidesHub';
import AboutPage from './components/AboutPage';
import IndividualSecurityChecks from './components/IndividualSecurityChecks';
import HeaderResults from './components/HeaderResults';
import './App.css';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes - keep data fresh for 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes - keep unused data for 10 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Sidebar>
            <Routes>
              <Route path="/" element={<DomainScanner />} />
              <Route path="/dashboard/:domain" element={<SecurityDashboard />} />
              <Route path="/header-analysis" element={<HeaderAnalysis />} />
              <Route path="/header-results" element={<HeaderResults />} />
              <Route path="/generator" element={<RecordGenerator />} />
              <Route path="/security-checks" element={<IndividualSecurityChecks />} />
              <Route path="/intelligence" element={<IntelligenceHub />} />
              <Route path="/guides" element={<GuidesHub />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </Sidebar>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
