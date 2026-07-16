#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

echo "🚀 Starting Managefy setup for macOS..."

# 1. Install all Node.js dependencies (this reads package.json)
echo "📦 Installing all required packages via npm..."
npm install

# 2. Set up environment variables
if [ ! -f .env ]; then
  echo "📄 Creating .env file from .env.example..."
  cp .env.example .env
  echo "⚠️ IMPORTANT: Please open the .env file and fill in your database credentials and NEXTAUTH_SECRET."
else
  echo "✅ .env file already exists."
fi

# 3. Generate the Prisma Client
# This is especially important when moving between OS (like Windows to Mac) 
# so Prisma can download the correct query engine for Apple Silicon/Intel.
echo "🗄️ Generating Prisma client for your system architecture..."
npx prisma generate

# 4. Optional: Push database schema (Uncomment if you want to push schema to a local DB)
# echo "🔄 Syncing database schema..."
# npx prisma db push

echo "🎉 Setup complete! You can now start the app by running:"
echo "npm run dev"
