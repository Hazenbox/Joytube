#!/bin/bash

# Ensure we're using the correct Node version
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Use Node.js 18.20.8
nvm use 18.20.8

# Start the development server
echo "Starting KidsTube development server with Node.js $(node --version)..."
pnpm dev
