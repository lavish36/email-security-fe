import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  useTheme,
  useMediaQuery,
  Chip,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Dashboard as DashboardIcon,
  Info as InfoIcon,
  Speed as SpeedIcon,
  Code as CodeIcon,
  Public as PublicIcon,
  Book as BookIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import HealthIndicator from './HealthIndicator';

const Header = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        backdropFilter: 'saturate(180%) blur(12px)',
        WebkitBackdropFilter: 'saturate(180%) blur(12px)',
      }}
      role="banner"
    >
      <Container maxWidth="xl">
        <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
          {/* Logo and Brand */}
          <Box
            component="a"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              mr: 4,
              textDecoration: 'none',
            }}
            aria-label="Navigate to home"
          >
            <SecurityIcon
              sx={{
                color: 'primary.main',
                fontSize: 32,
                mr: 1
              }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: 'primary.main',
                display: { xs: 'none', sm: 'block' },
                letterSpacing: 0.2,
              }}
            >
              Email Security Scanner
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: 'primary.main',
                display: { xs: 'block', sm: 'none' },
                letterSpacing: 0.2,
              }}
            >
              DSS
            </Typography>
          </Box>

          {/* Navigation */}
          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, flexGrow: 1, p: 0.5, borderRadius: 0, backgroundColor: 'transparent' }}>
              <Button
                color="inherit"
                startIcon={<DashboardIcon />}
                onClick={() => navigate('/')}
                aria-current={isActive('/') ? 'page' : undefined}
                sx={{
                  color: isActive('/') ? 'primary.main' : 'text.secondary',
                  fontWeight: isActive('/') ? 600 : 400,
                  borderRadius: 0,
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.08)',
                    transform: 'translateY(-1px)',
                  },
                  ...(isActive('/') && { backgroundColor: 'rgba(25, 118, 210, 0.08)' }),
                }}
              >
                Scanner
              </Button>
              {[
                { path: '/header-analysis', icon: <SpeedIcon />, label: 'Header Analysis', chip: 'Coming Soon' },
                { path: '/generator', icon: <CodeIcon />, label: 'Generator', chip: 'Coming Soon' },
                { path: '/security-checks', icon: <CheckCircleIcon />, label: 'Security Checks' },
                { path: '/intelligence', icon: <PublicIcon />, label: 'Intelligence', chip: 'Coming Soon' },
                { path: '/guides', icon: <BookIcon />, label: 'Guides' },
                { path: '/about', icon: <InfoIcon />, label: 'About' },
              ].map((navItem) => {
                const active = isActive(navItem.path);
                return (
                  <Button
                    key={navItem.path}
                    color="inherit"
                    startIcon={navItem.icon}
                    onClick={() => navigate(navItem.path)}
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      color: active ? 'primary.main' : 'text.secondary',
                      fontWeight: active ? 600 : 400,
                      borderRadius: 0,
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        backgroundColor: 'rgba(25, 118, 210, 0.08)',
                        transform: 'translateY(-1px)',
                      },
                      ...(active && { backgroundColor: 'rgba(25, 118, 210, 0.08)' }),
                    }}
                  >
                    {navItem.label}
                    {navItem.chip && (
                      <Chip
                        label={navItem.chip}
                        size="small"
                        sx={{
                          ml: 1,
                          height: 20,
                          fontSize: '0.65rem',
                          cursor: 'inherit',
                          backgroundColor: active ? 'white' : 'rgba(0, 0, 0, 0.08)',
                          color: active ? 'primary.main' : 'text.secondary',
                          fontWeight: 600,
                        }}
                      />
                    )}
                  </Button>
                );
              })}
            </Box>
          )}

          {/* Health Indicator */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <HealthIndicator />

            {/* Action Buttons */}
            {/* <Box sx={{ display: 'flex', gap: 1 }}>
              {user ? (
                <>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                    Welcome, {user.name}
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleSignOut}
                    sx={{
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      '&:hover': {
                        borderColor: 'primary.dark',
                        backgroundColor: 'rgba(25, 118, 210, 0.04)',
                      },
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setSignInOpen(true)}
                    sx={{
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      '&:hover': {
                        borderColor: 'primary.dark',
                        backgroundColor: 'rgba(25, 118, 210, 0.04)',
                      },
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => setSignInOpen(true)}
                    sx={{
                      backgroundColor: 'primary.main',
                      '&:hover': {
                        backgroundColor: 'primary.dark',
                      },
                    }}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </Box> */}
          </Box>
        </Toolbar>
      </Container>

      {/* Sign In Modal */}
      {/* <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignIn={handleSignIn}
      /> */}
    </AppBar>
  );
};

export default Header; 