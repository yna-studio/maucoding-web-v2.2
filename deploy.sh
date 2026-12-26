#!/bin/bash

echo "Starting deployment process..."

# Stop PM2 process
echo "Stopping PM2 process..."
pm2 stop maucoding-web

# Download from repo
echo "Downloading from repository..."
git clone git@github.com:yna-studio/maucoding-web-v2.2.git --branch main --single-branch /tmp/maucoding-web-v2.2-deploy

# Move to apps directory
echo "Moving to apps directory..."
rm -rf /root/apps/maucoding-web-v2.2
mkdir -p /root/apps
mv /tmp/maucoding-web-v2.2-deploy /root/apps/maucoding-web-v2.2

# Create .env file
echo "Creating .env file..."
cat > /root/apps/maucoding-web-v2.2/.env << EOF
PRIVATE_MCDG_BE_HOST=http://103.161.185.25:19091
PUBLIC_MCDG_WEB_HOST=https://maucoding.com
PRIVATE_APP_KEY=oopsreview-development
PRIVATE_MCDG_SEAL=${PRIVATE_MCDG_SEAL:-}
PRIVATE_MCDG_POSTS_SEAL=${PRIVATE_MCDG_POSTS_SEAL:-}
PRIVATE_MCDG_POSTS_USER_ID=${PRIVATE_MCDG_POSTS_USER_ID:-}
# Google reCAPTCHA v3 values passed in from the deploy environment
PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY=${PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY:-}
PRIVATE_GOOGLE_RECAPTCHA_SECRET_KEY=${PRIVATE_GOOGLE_RECAPTCHA_SECRET_KEY:-}
EOF

# Change to app directory
cd /root/apps/maucoding-web-v2.2

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Build application
echo "Building application..."
pnpm build

# Restart PM2
echo "Restarting PM2..."
pm2 start maucoding-web --name maucoding-web-v2.2 -- -- 20262

echo "Deployment completed successfully!"
