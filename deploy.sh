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

# Try to push
if git push -u origin main; then
    echo "Successfully pushed to GitHub!"
    echo ""
    echo "Next steps:"
    echo "1. Deploy to Vercel: https://vercel.com/new"
    echo "2. Add environment variable: YOUTUBE_API_KEY"
    echo "3. Your PWA will be live!"
else
    echo "Push failed. Please check your credentials and try again."
fi
