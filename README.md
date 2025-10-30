# PVPAI - Intelligent Cryptocurrency Trading Platform

<div align="center">
  <h3>🚀 Next-Generation Intelligent Trading Platform</h3>
  <p>Comprehensive financial platform integrating AI assistants, multi-market trading, and wealth management</p>
</div>

## 📋 Project Overview

PVPAI is a modern intelligent trading platform built on Next.js, providing users with a comprehensive financial services experience. The platform integrates advanced AI technology, supports multiple financial market trading, and offers complete wealth management solutions.

## ✨ Core Features

### 🤖 AI Intelligent Assistants
- **Alice**: Professional investment advisor providing personalized investment advice
- **Dr. James**: Medical and health domain expert
- **Satoshi**: Cryptocurrency expert providing blockchain-related consultation

### 📈 Multi-Market Trading
- **US Stock Market**: Real-time US stock quotes and trading
- **Hong Kong Stock Market**: Hong Kong stock market data
- **Cryptocurrency**: Mainstream digital currency trading
- **Chinese Concept Stocks**: Chinese concept stock tracking
- **Unicorns**: Unicorn company investment opportunities
- **Polymarket**: Prediction market trading

### 💰 Wealth Management
- Investment portfolio management
- Asset allocation recommendations
- Risk assessment tools
- Return analysis reports

### 👛 Wallet Features
- Multi-currency wallet support
- Secure asset storage
- Transaction record tracking
- Revenue statistics analysis

### 🎁 Reward System
- **Referral Rewards**: Generous rewards for inviting friends
- **Activity Cashback**: Trading activity rewards
- **Airdrop Events**: $PVPAI token airdrops

## 🛠 Technology Stack

### Frontend Framework
- **Next.js 15**: React full-stack framework
- **React 19**: User interface library
- **TypeScript**: Type-safe JavaScript

### UI Components
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Accessible UI component library
- **Lucide React**: Modern icon library
- **Recharts**: Data visualization chart library

### State Management
- **Zustand**: Lightweight state management
- **React Hook Form**: Form state management

### Data Processing
- **OpenAI**: AI conversation functionality
- **Date-fns**: Date processing utilities
- **Sonner**: Notification toast component

## 🚀 Quick Start

### Requirements
- Node.js 18.0 or higher
- npm or pnpm package manager

### Install Dependencies

```bash
# Using npm
npm install

# Or using pnpm (recommended)
pnpm install
```

### Environment Configuration

Create a `.env.local` file in the project root:

```env
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key

# Database Configuration (if used)
DATABASE_URL=your_database_url

# Other API Keys
NEXT_PUBLIC_API_URL=your_api_url
```

### Start Development Server

```bash
# Start development server
npm run dev
# or
pnpm dev

# Visit http://localhost:3000
```

### Build for Production

```bash
# Build project
npm run build
# or
pnpm build

# Start production server
npm start
# or
pnpm start
```

## 📁 Project Structure

```
trade.pvpai.xyz/
├── app/                    # Next.js App Router pages
│   ├── ai/                # AI assistant related pages
│   ├── trading/           # Trading related pages
│   │   ├── crypto/        # Cryptocurrency trading
│   │   ├── stocks/        # Stock trading
│   │   └── polymarket/    # Prediction market
│   ├── wealth/            # Wealth management pages
│   ├── wallet/            # Wallet pages
│   ├── earn/              # Earning pages
│   └── invite/            # Invitation pages
├── components/            # Reusable components
│   ├── ui/               # Basic UI components
│   ├── navigation.tsx    # Navigation component
│   └── floating-ai-chat.tsx # Floating AI chat
├── lib/                  # Utility functions and configurations
├── hooks/                # Custom React Hooks
├── types/                # TypeScript type definitions
├── public/               # Static assets
└── styles/               # Global styles
```

## 🔧 Development Tools

### Code Quality
```bash
# Type checking
npm run check
# or
pnpm check

# Code formatting
npm run format
# or
pnpm format
```

### Testing
```bash
# Run tests
npm test
# or
pnpm test
```

### Development Standards

- Use TypeScript for type-safe development
- Follow ESLint and Prettier configurations
- Write clear commit messages
- Add appropriate tests for new features
