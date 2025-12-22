# Git Setup and Push to GitHub - Step by Step Guide

## STEP 1: Install Git (if not already installed)

Download and install Git from: https://git-scm.com/download/win

After installation, restart your terminal.

## STEP 2: Configure Git (First Time Only)

Open PowerShell and run:
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## STEP 3: Initialize Git Repository

Navigate to your project folder:
```bash
cd "C:\Users\yashw\Documents\web dev project"
```

Initialize git:
```bash
git init
```

## STEP 4: Stage All Files

Add all files to git:
```bash
git add .
```

Check what will be committed:
```bash
git status
```

## STEP 5: Create Initial Commit

```bash
git commit -m "Initial commit: Mini Second-Hand Goods Marketplace"
```

## STEP 6: Create GitHub Repository

1. Go to https://github.com
2. Click the "+" icon (top right) → "New repository"
3. Repository name: `mini-marketplace` (or your preferred name)
4. Description: "A modern marketplace for second-hand goods"
5. Choose "Public" or "Private"
6. **DO NOT** initialize with README (we already have one)
7. Click "Create repository"

## STEP 7: Connect to GitHub

GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git branch -M main
git push -u origin main
```

**Replace YOUR-USERNAME and YOUR-REPO-NAME with your actual values!**

## STEP 8: Verify

Visit your GitHub repository URL to see your code!

---

## Future Updates

After making changes, push updates with:

```bash
git add .
git commit -m "Describe your changes here"
git push
```

---

## Troubleshooting

### Error: "git is not recognized"
- Git is not installed. Complete STEP 1.

### Error: "failed to push"
- Check if remote URL is correct: `git remote -v`
- Make sure you're logged into GitHub

### Error: "permission denied"
- Use HTTPS URL, not SSH (unless you've set up SSH keys)
- GitHub may ask for credentials - use a Personal Access Token instead of password

### To create Personal Access Token:
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token → Select "repo" scope
3. Copy token and use it as password when pushing

---

## What Gets Pushed to GitHub?

✅ Pushed:
- All source code files
- HTML, CSS, JavaScript
- package.json
- README.md
- .gitignore

❌ NOT Pushed (excluded by .gitignore):
- node_modules/ (dependencies)
- marketplace.db (local database)
- public/uploads/* (user uploaded images)
- .env files
- Log files

---

## QUICK COMMAND SUMMARY

```bash
# One-time setup
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main

# Regular updates
git add .
git commit -m "Your update message"
git push
```

---

**Need Help?** Check GitHub docs: https://docs.github.com/en/get-started
