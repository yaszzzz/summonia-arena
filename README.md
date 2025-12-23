# NFT-BATTLE: Summonia Arena

Welcome to the NFT-BATTLE repository. This project consists of a Sui blockchain-based game backend (Move packages) and a React-based frontend (Summonia Arena).

## Project Structure

- `summonia-arena/`: React frontend built with Vite.
- `summonia-hero/`: Move package for Hero NFTs and game logic.
- `coin/`: Move package for custom game tokens.

## Prerequisites

- [Sui CLI](https://docs.sui.io/devnet/build/install) installed.
- [Node.js](https://nodejs.org/) (v18 or later) and [pnpm](https://pnpm.io/) installed.

## Installation

### 1. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd summonia-arena
pnpm install
```

### 2. Move Packages Setup

No specific installation is needed for Move packages other than having the Sui CLI. You can build them using:

```bash
cd summonia-hero
sui move build

cd ../coin
sui move build
```

## Running Locally

### Start Frontend

```bash
cd summonia-arena
pnpm run dev
```

The app will be available at `http://localhost:5173`.

## Deployment

### Deploying Move Packages

1. Ensure you are on the desired network (testnet/mainnet).
2. Publish the packages:

```bash
sui client publish --gas-budget 100000000
```

### Deploying Frontend

Build the production assets:

```bash
cd summonia-arena
pnpm run build
```

Then deploy the contents of the `dist` folder to your preferred hosting provider (e.g., Vercel, Netlify, S3).

## License

MIT
