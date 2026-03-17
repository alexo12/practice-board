# Monday.com Candles Giftbox Production Board

A full-stack Monday.com app with a React client and Node.js backend for managing fragrance and giftbox configurations.

## Project Structure

```
practice-board/
├── quickstart-node/          # Backend (Express.js + TypeScript)
├── candles-giftbox-production-board/  # Frontend (React + Vite)
└── README.md                 # This file
```

## Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn
- Monday.com Apps CLI: `npm install -g @mondaycom/apps-cli`

### Development Setup

1. **Install dependencies in both directories:**
   ```bash
   cd quickstart-node && npm install
   cd ../candles-giftbox-production-board && npm install
   ```

2. **Start development servers:**
   - Backend: `cd quickstart-node && npm run dev`
   - Frontend: `cd candles-giftbox-production-board && npm start`

   Or run both concurrently from the root directory using your preferred tool.

## Environment Setup

### Server-Side (Backend) Environment Variables and Secrets

Configure environment variables and secrets using the `mapps` CLI:

```bash
# Set environment variables
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_CLIENT_ID -v {{YOUR_CLIENT_ID}}
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_BASE_PATH -v https://auth.monday.com/oauth2/authorize
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_TOKEN_PATH -v https://auth.monday.com/oauth2/token
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_REDIRECT_URI -v https://live1-service-34229516-e33a4ce9.us.monday.app

# Set secrets
mapps code:secret -i 11013996 -m set -k MONDAY_SIGNING_SECRET -v "{{YOUR_SIGNING_SECRET}}"
mapps code:secret -i 11013996 -m set -k MONDAY_OAUTH_CLIENT_SECRET -v "{{YOUR_CLIENT_SECRET}}"
```

**Note:** Replace `{{YOUR_*}}` placeholders with actual values from your Monday.com developer account.

## Deployment

### Production Live URL
```
https://live1-service-34229516-e33a4ce9.us.monday.app
```

### Backend Deployment
See `quickstart-node/README.md` for detailed server-side build and deployment instructions.

### Client Deployment
See `candles-giftbox-production-board/README.md` for detailed client-side build and deployment instructions.

## Useful Commands

### Logs and Monitoring
```bash
# Stream server logs
mapps code:logs -i 11013996

# View available mapps commands
mapps app:list
mapps code --help
```

### Development
- Backend: `cd quickstart-node && npm run dev`
- Frontend: `cd candles-giftbox-production-board && npm start`

## Documentation

- [Backend Documentation](./quickstart-node/README.md)
- [Frontend Documentation](./candles-giftbox-production-board/README.md)

## Support

For more information on Monday.com Apps CLI commands:
```bash
mapps code --help
```
