import React, { useState } from 'react';
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Tooltip,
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
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import HealthIndicator from './HealthIndicator';

const DRAWER_WIDTH = 280;
const DRAWER_WIDTH_COLLAPSED = 72;

const Sidebar = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleCollapseToggle = () => {
    setCollapsed(!collapsed);
  };

  const navItems = [
    { path: '/', icon: <DashboardIcon />, label: 'Scanner', exact: true },
    { path: '/header-analysis', icon: <SpeedIcon />, label: 'Header Analysis', chip: 'Coming Soon' },
    { path: '/generator', icon: <CodeIcon />, label: 'Generator', chip: 'Coming Soon' },
    { path: '/security-checks', icon: <CheckCircleIcon />, label: 'Security Checks' },
    { path: '/intelligence', icon: <PublicIcon />, label: 'Intelligence', chip: 'Coming Soon' },
    { path: '/guides', icon: <BookIcon />, label: 'Guides' },
    { path: '/about', icon: <InfoIcon />, label: 'About' },
  ];

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const drawer = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'divider',
        boxShadow: '2px 0 8px rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* Logo/Brand */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          minHeight: 64,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        {!collapsed && (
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
              textDecoration: 'none',
              cursor: 'pointer',
              flexGrow: 1,
            }}
            aria-label="Navigate to home"
          >
            <SecurityIcon
              sx={{
                color: 'primary.main',
                fontSize: 28,
                mr: 1.5,
              }}
            />
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: 'text.primary',
                  lineHeight: 1.2,
                  fontSize: '1.1rem',
                }}
              >
                Email Security
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.7rem',
                }}
              >
                Scanner
              </Typography>
            </Box>
          </Box>
        )}
        {collapsed && (
          <SecurityIcon
            sx={{
              color: 'primary.main',
              fontSize: 28,
            }}
          />
        )}
        {!isMobile && (
          <IconButton
            onClick={handleCollapseToggle}
            size="small"
            sx={{
              ml: collapsed ? 0 : 1,
              bgcolor: 'grey.100',
              '&:hover': {
                bgcolor: 'primary.light',
                color: 'white',
              },
              transition: 'all 0.2s ease-in-out',
            }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        )}
      </Box>

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <List sx={{ px: collapsed ? 0.5 : 1, py: 1 }}>
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <Tooltip title={collapsed ? item.label : ''} placement="right">
                  <ListItemButton
                    onClick={() => handleNavClick(item.path)}
                    sx={{
                      minHeight: 48,
                      borderRadius: 2,
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      px: collapsed ? 1 : 2,
                      mb: 0.5,
                      backgroundColor: active ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                      borderLeft: active ? '3px solid' : '3px solid transparent',
                      borderLeftColor: active ? 'primary.main' : 'transparent',
                      '&:hover': {
                        backgroundColor: active
                          ? 'rgba(37, 99, 235, 0.12)'
                          : 'rgba(0, 0, 0, 0.04)',
                        transform: 'translateX(4px)',
                      },
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      '& .MuiListItemIcon-root': {
                        minWidth: collapsed ? 0 : 40,
                        color: active ? 'primary.main' : 'text.secondary',
                      },
                      '& .MuiListItemText-primary': {
                        fontWeight: active ? 600 : 500,
                        color: active ? 'primary.main' : 'text.primary',
                      },
                    }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    {!collapsed && <ListItemText primary={item.label} />}
                    {!collapsed && item.chip && (
                      <Chip
                        label={item.chip}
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
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Health Indicator */}
      {!collapsed && (
        <Box
          sx={{
            p: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <HealthIndicator />
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Mobile drawer */}
      <Box
        component="nav"
        sx={{
          width: { md: collapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH },
          flexShrink: { md: 0 },
        }}
        aria-label="navigation"
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{
              keepMounted: true, // Better mobile performance
            }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
              },
            }}
          >
            {drawer}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: collapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH,
                transition: theme.transitions.create('width', {
                  easing: theme.transitions.easing.sharp,
                  duration: theme.transitions.duration.enteringScreen,
                }),
              },
            }}
            open
          >
            {drawer}
          </Drawer>
        )}
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: {
            md: `calc(100% - ${collapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH}px)`,
          },
          minHeight: '100vh',
          backgroundColor: 'background.default',
          overflowY: 'auto',
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        }}
      >
        {/* Mobile menu button */}
        {isMobile && (
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 1100,
              bgcolor: 'background.paper',
              borderBottom: '1px solid',
              borderColor: 'divider',
              p: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexGrow: 1,
              }}
            >
              <SecurityIcon
                sx={{
                  color: 'primary.main',
                  fontSize: 24,
                  mr: 1,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  fontSize: '1rem',
                }}
              >
                Email Security Scanner
              </Typography>
            </Box>
            <HealthIndicator />
          </Box>
        )}
        {children}
      </Box>
    </Box>
  );
};

export default Sidebar;

