# Backend: Monday.com Code App (Node.js + Express)

Express.js server with TypeScript for the Monday.com Candles Giftbox Production Board.

## Installation

```bash
npm install
```

## Running the Application

### Development

To run the application in development mode:

```bash
npm run dev
```

This command:
- Stops any previous server instances on port 3000
- Runs both the Node.js development server and tunnel simultaneously
- Nodemon watches for file changes and automatically restarts the server
- Creates a tunnel to expose your local server to Monday.com

For development without the tunnel:
```bash
npm run server
```

### Production

Build and run for production:

```bash
npm run build
npm run start
```

The application will run at `http://0.0.0.0:3000` (or your configured port).

## Environment Variables and Secrets

Configure the following on the Monday.com server (App ID: 11013996):

### Environment Variables

```bash
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_CLIENT_ID -v {{YOUR_CLIENT_ID}}
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_BASE_PATH -v https://auth.monday.com/oauth2/authorize
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_TOKEN_PATH -v https://auth.monday.com/oauth2/token
mapps code:env -i 11013996 -m set -k MONDAY_OAUTH_REDIRECT_URI -v https://live1-service-34229516-e33a4ce9.us.monday.app
```

### Secrets (Sensitive Data)

```bash
mapps code:secret -i 11013996 -m set -k MONDAY_SIGNING_SECRET -v "{{YOUR_SIGNING_SECRET}}"
mapps code:secret -i 11013996 -m set -k MONDAY_OAUTH_CLIENT_SECRET -v "{{YOUR_CLIENT_SECRET}}"
```

**Security Note:** Secrets are not committed to version control. Set them directly using the `mapps` CLI.

## Deployment

### Deploy to Monday.com

```bash
# Build the application
npm run build

# Push to the Monday.com server
mapps code:push -i 11013996
```

Live URL: `https://live1-service-34229516-e33a4ce9.us.monday.app`

### Monitor Live Server

```bash
# Stream server logs
mapps code:logs -i 11013996

# Follow logs in real-time
mapps code:logs -i 11013996 -f
```

## Generate GraphQL types (optional)

To generate types for your GraphQL queries / mutations / fragments:

```bash
npm run fetch:generate
```

## Features

This app showcases how to use various Monday app functionalities:

- **Monday Code Features:** Storage, Secrets, Environment variables, Queue, Logger
- **Monday Platform API:** Updating items, GraphQL queries, error handling
- **Integration & Auth:** OAuth process, JWT authentication
- **Custom Actions:** Actions, triggers, and integration recipes

## Troubleshooting

### Port Already in Use

```bash
npm run stop  # Kills processes on port 3000
```

### Tunnel Not Creating

```bash
mapps login                    # Ensure you're authenticated
mapps tunnel:create -p 3000   # Try creating manually
```

### Environment Variables Not Found

```bash
# List all environment variables set on the server
mapps code:env -i 11013996 -m get
```

### Storage Not Available Locally

**Note:** Storage features only work after pushing code to Monday.com servers.

## Available Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development mode with auto-reload and tunnel |
| `npm run server` | Start server only (no tunnel) |
| `npm run expose` | Create tunnel to Monday.com |
| `npm run build` | Compile TypeScript |
| `npm run start` | Run production build |
| `npm run fetch:generate` | Generate GraphQL types |

## Related Documentation

- [Frontend Documentation](../candles-giftbox-production-board/README.md)
- [Root README](../README.md)
- [Monday.com Developer Docs](https://developer.monday.com/apps)

For more mapps CLI commands:
```bash
mapps code --help
```
