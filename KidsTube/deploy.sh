#!/bin/bash

echo "KidsTube PWA Deployment Script"
echo "=================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "Git repository not found. Please initialize git first."
    exit 1
fi

# Check if remote exists
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "No remote origin found. Please add remote first:"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/KidsTube.git"
    exit 1
fi

echo "Git repository found"
echo "Remote origin configured"

# Check for uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
    echo "Found uncommitted changes. Committing..."
    git add .
    git commit -m "Deploy KidsTube PWA updates"
fi

echo "Pushing to GitHub..."
echo "If prompted for credentials:"
echo "   Username: your GitHub username"
echo "   Password: your Personal Access Token"

# Try to push
if git push -u origin main; then
    echo "Successfully pushed to GitHub!"
    echo "Your repository: https://github.com/YOUR_USERNAME/KidsTube"
    echo ""
    echo "Next steps:"
    echo "1. Deploy to Vercel: https://vercel.com/new"
    echo "2. Add environment variable: YOUTUBE_API_KEY (server-side only)"
    echo "3. Your PWA will be live!"
else
    echo "Push failed. Please check:"
    echo "1. Personal Access Token is correct"
    echo "2. Repository is public"
    echo "3. You have write access"
    echo ""
    echo "Manual steps:"
    echo "1. Go to: https://github.com/settings/tokens"
    echo "2. Generate new token with 'repo' scope"
    echo "3. Use token as password when pushing"
fi
