# Domain Security Scanner Frontend

A modern React application for comprehensive domain security analysis, inspired by easydmarc.com. This application provides real-time scanning and analysis of email security protocols including SPF, DKIM, DMARC, BIMI, TLS, MX records, and more.

## 🚀 Features

### Core Functionality
- **Domain Security Scanner**: Real-time analysis of domain security posture
- **Comprehensive Protocol Checks**: SPF, DKIM, DMARC, BIMI, TLS, MX, MTA-STS, TLS-RPT, DNSSEC
- **Visual Security Scoring**: Overall security score with risk assessment
- **Detailed Analysis**: Expandable sections for each security protocol
- **Professional UI**: Modern, responsive design with Material-UI

### User Experience
- **Recent Domains**: Quick access to previously scanned domains
- **Real-time Results**: Instant feedback with loading states
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Error Handling**: Comprehensive error handling and user feedback
- **Export & Share**: Export results and share analysis reports

### Technical Features
- **React Query**: Efficient data fetching and caching
- **Material-UI**: Professional component library
- **Custom Hooks**: Reusable logic for domain scanning
- **API Integration**: Full integration with domain security API
- **TypeScript Ready**: Structured for easy TypeScript migration

## 🛠️ Technology Stack

- **React 19.1.1** - Modern React with latest features
- **Material-UI (MUI)** - Professional UI components
- **React Router** - Client-side routing
- **React Query (TanStack Query)** - Data fetching and caching
- **Axios** - HTTP client for API requests
- **Recharts** - Data visualization (ready for future charts)

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend API running on `http://localhost:8000`

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd email-repo-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### API Configuration
The application is configured to connect to the backend API at `http://localhost:8000`. To change this:

1. Edit `src/services/api.js`
2. Update the `baseURL` in the axios configuration:
   ```javascript
   const api = axios.create({
     baseURL: 'YOUR_API_BASE_URL',
     // ... other config
   });
   ```

### Environment Variables
Create a `.env` file in the root directory for environment-specific configuration:

```env
REACT_APP_API_BASE_URL=http://localhost:8000
REACT_APP_APP_NAME=Domain Security Scanner
```

## 📱 Usage

### Scanning a Domain
1. Enter a domain name in the input field (e.g., `example.com`)
2. Click "Scan" or press Enter
3. View the comprehensive security analysis results

### Understanding Results
- **Overall Score**: Circular progress indicator showing security score (0-100)
- **Risk Level**: Color-coded risk assessment (Low/Medium/High)
- **Protocol Analysis**: Individual cards for each security protocol
- **Detailed Information**: Click on protocol cards to expand and view details

### Recent Domains
- Previously scanned domains are saved locally
- Quick access via buttons below the input field
- Automatically loads on application start

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Header.js       # Application header
│   ├── DomainScanner.js # Main scanner interface
│   ├── SecurityDashboard.js # Results dashboard
│   ├── SecurityScoreCard.js # Score display
│   └── SecurityCheckCard.js # Individual protocol cards
├── services/           # API and utility services
│   └── api.js         # API configuration and endpoints
├── hooks/             # Custom React hooks
│   └── useDomainScanner.js # Domain scanning logic
├── utils/             # Utility functions
└── App.js            # Main application component
```

## 🔌 API Integration

The application integrates with the following API endpoints:

### Core Endpoints
- `GET /api/v1/security/scan/{domain}` - Overall security scan
- `GET /api/v1/security/spf/{domain}` - SPF validation
- `GET /api/v1/security/dkim/{domain}` - DKIM validation
- `GET /api/v1/security/dmarc/{domain}` - DMARC validation
- `GET /api/v1/security/bimi/{domain}` - BIMI validation
- `GET /api/v1/security/tls/{domain}` - TLS/STARTTLS validation
- `GET /api/v1/security/mx/{domain}` - MX record analysis
- `GET /api/v1/security/mtasts/{domain}` - MTA-STS validation
- `GET /api/v1/security/tlsrpt/{domain}` - TLS-RPT validation
- `GET /api/v1/security/dnssec/{domain}` - DNSSEC validation

### Expected Response Format
```json
{
  "success": true,
  "data": {
    "domain": "example.com",
    "overall_score": 85,
    "risk_level": "medium_risk",
    "risk_assessment": {
      "level": "medium_risk",
      "severity": "Moderate",
      "description": "Domain shows partial implementation...",
      "action_required": "Action recommended",
      "critical_vulnerabilities": ["SPF record missing"]
    },
    "spf": {
      "exists": true,
      "status": "pass",
      "record": "v=spf1 include:_spf.google.com ~all",
      "score": 25
    }
  }
}
```

## 🎨 Customization

### Theme Customization
Edit the theme configuration in `src/App.js`:

```javascript
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Change primary color
    },
    // ... other theme options
  },
});
```

### Component Styling
- Use Material-UI's `sx` prop for component-specific styling
- Global styles are in `src/App.css`
- Follow the established design system for consistency

## 🧪 Development

### Available Scripts
- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Code Style
- Use functional components with hooks
- Follow React best practices
- Use Material-UI components consistently
- Implement proper error handling
- Add loading states for better UX

### Adding New Features
1. Create components in `src/components/`
2. Add API endpoints in `src/services/api.js`
3. Create custom hooks in `src/hooks/` if needed
4. Update routing in `src/App.js` if adding new pages

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deployment Options
- **Netlify**: Drag and drop the `build` folder
- **Vercel**: Connect your repository for automatic deployment
- **AWS S3**: Upload the `build` folder to an S3 bucket
- **Docker**: Create a Dockerfile for containerized deployment

### Environment Configuration
Ensure your production environment has the correct API base URL configured.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API integration guide

## 🔮 Future Enhancements

- [ ] TypeScript migration
- [ ] Dark mode support
- [ ] Advanced analytics and charts
- [ ] PDF report generation
- [ ] Email notifications
- [ ] User authentication
- [ ] Domain comparison features
- [ ] Historical tracking
- [ ] API rate limiting
- [ ] Header Analyses

---

Built with ❤️ using React and Material-UI
