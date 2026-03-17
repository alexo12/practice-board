# Frontend: Candles Giftbox Production Board (React + Vite)

React-based Monday.com app for managing fragrance and giftbox configurations in the Candles Giftbox Production Board.

## Project Structure

```
candles-giftbox-production-board/
├── src/
│   ├── components/           # React components
│   ├── App.jsx
│   └── index.css
├── build/                    # Production build output (generated)
├── package.json
├── vite.config.js
└── README.md
```

## Installation

```bash
npm install
```

## Development

### Start Development Server

```bash
npm start
```

This command:
- Initializes the app: `mapps init -l`
- Starts the Vite development server on port 8080
- Creates a tunnel to Monday.com via `mapps tunnel:create -p 8080`

The app will be available at the tunnel URL displayed in your terminal (e.g., `https://abcd12345.apps-tunnel.monday.app`)

### Development Without Tunnel

```bash
# Start Vite dev server only
npm run server

# Create tunnel separately
npm run expose
```

### Stop Development Server

```bash
npm run stop
```

Kills processes on ports 8080, 4049, and 4040.

## Building

### Build for Production

```bash
npm run deploy:build
```

This compiles the React app using Vite, creating an optimized build in the `build/` directory.

## Deployment

### Prerequisites

1. Ensure backend environment variables and secrets are set (see [Backend README](../quickstart-node/README.md))
2. Build the application: `npm run deploy:build`
3. Commit your changes

### Deploy to Monday.com

```bash
# Full deployment (build + push)
npm run deploy

# Or deploy existing build
npm run deploy:push
```

**Deployment Details:**
- Client-side code is deployed to: `https://live1-service-34229516-e33a4ce9.us.monday.app`
- Uses the `--client-side` flag to deploy the frontend only
- Pushes the `build/` directory to Monday.com

### What Happens During Deployment

```bash
# 1. Build the app (Vite)
npm run deploy:build

# 2. Push to Monday.com
mapps code:push --client-side -d "build"
```

## Available Scripts

| Command | Purpose |
|---------|---------|
| `npm start` | Development with tunnel |
| `npm run server` | Start Vite dev server only |
| `npm run expose` | Create tunnel to Monday.com |
| `npm run stop` | Kill dev server and tunnel |
| `npm run deploy:build` | Build for production |
| `npm run deploy:push` | Push build to Monday.com |
| `npm run deploy` | Build and deploy |

## Environment Configuration

Environment variables and secrets are managed server-side. See [Backend README](../quickstart-node/README.md) for setup instructions.

## Key Features

- **Settings & Context:** Access Monday.com board and widget settings
- **Monday API:** Query and interact with board data
- **OAuth Integration:** Secure authentication via backend
- **Client-side Rendering:** Fast, responsive UI with React + Vite

## Troubleshooting

### Port Already in Use

```bash
npm run stop  # Kills processes on ports 8080, 4049, 4040
```

### Tunnel Not Creating

```bash
mapps login                     # Ensure authenticated
mapps tunnel:create -p 8080    # Create manually
```

### Build Fails

```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
npm run deploy:build
```

### Deployment Not Reflecting Changes

1. Ensure build is up to date: `npm run deploy:build`
2. Check that files were committed to git
3. Verify deployment completed: `mapps code:push --client-side -d "build"`
4. Clear Monday.com browser cache

## Related Documentation

- [Backend Documentation](../quickstart-node/README.md)
- [Root README](../README.md)
- [Monday.com Developer Docs](https://developer.monday.com/apps)

## Support

For more Monday.com Apps CLI commands:
```bash
mapps app:list
mapps code --help
```