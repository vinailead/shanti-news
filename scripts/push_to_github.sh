#!/usr/bin/env bash
set -e

REPO_NAME="shanti-news"
GITHUB_USER="vindon"
REMOTE_URL="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"

echo "=========================================="
echo "Shanti News - GitHub Repository Sync Helper"
echo "=========================================="
echo "Target: ${REMOTE_URL}"
echo ""

# Ensure git repository is initialized
if [ ! -d ".git" ]; then
  echo "Initializing git repository..."
  git init -b main
  git config user.name "Vinoth Nataraj"
  git config user.email "vindon2003@gmail.com"
fi

# Set remote origin
if git remote | grep -q "origin"; then
  git remote set-url origin "${REMOTE_URL}"
else
  git remote add origin "${REMOTE_URL}"
fi

# Check if changes exist to commit
git add .
if ! git diff-index --quiet HEAD -- 2>/dev/null; then
  echo "Creating initial commit..."
  git commit -m "feat: Initial commit for Shanti News with Render deployment support"
fi

echo ""
echo "Remote configured to: $(git remote get-url origin)"
echo ""
echo "To push to GitHub, ensure the repo '${REPO_NAME}' is created on https://github.com/new"
echo "Then execute:"
echo "  git push -u origin main"
echo ""
echo "If using a Personal Access Token (PAT):"
echo "  git remote set-url origin https://<YOUR_GITHUB_TOKEN>@github.com/${GITHUB_USER}/${REPO_NAME}.git"
echo "  git push -u origin main"
echo "=========================================="
