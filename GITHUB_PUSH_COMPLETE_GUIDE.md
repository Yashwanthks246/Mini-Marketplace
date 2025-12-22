# Complete Guide: Push Node.js Project to GitHub

## 📋 PREREQUISITES CHECK

Before starting, ensure you have:
- ✅ Node.js installed
- ⚠️ Git installed (we'll help you install it)
- ✅ GitHub account created
- ✅ Project working locally

---

## STEP 1: INSTALL GIT (Required!)

### Download and Install:
1. Go to: **https://git-scm.com/download/win**
2. Download "64-bit Git for Windows Setup"
3. Run the installer
4. Use default settings (just click "Next" through all options)
5. **IMPORTANT:** After installation, close and reopen VS Code terminal

### Verify Installation:
After reopening the terminal, run:
```powershell
git --version
```
You should see: `git version 2.xx.x`

---

## STEP 2: CONFIGURE GIT (First Time Only)

Set your identity (required for commits):
```powershell
git config --global user.name "Your Full Name"
git config --global user.email "your.email@example.com"
```

**Example:**
```powershell
git config --global user.name "Yashwanth KS"
git config --global user.email "yashwanth@example.com"
```

Verify configuration:
```powershell
git config --list
```

---

## STEP 3: PREPARE PROJECT FILES

Your project already has these files configured:
- ✅ `.gitignore` - Excludes node_modules, database, uploads
- ✅ `README.md` - Project documentation
- ✅ `package.json` - Dependencies list

**What will be pushed to GitHub:**
- Source code (`.js`, `.html`, `.css` files)
- Configuration files (`package.json`)
- Documentation (`README.md`)

**What will NOT be pushed:**
- `node_modules/` (dependencies - will be installed via npm)
- `marketplace.db` (local database)
- `public/uploads/` (user-uploaded images)
- `.env` files (secrets)

---

## STEP 4: INITIALIZE GIT REPOSITORY

Navigate to your project folder (if not already there):
```powershell
cd "C:\Users\yashw\Documents\web dev project"
```

Initialize Git:
```powershell
git init
```
**What this does:** Creates a hidden `.git` folder to track changes

Expected output: `Initialized empty Git repository in C:/Users/yashw/Documents/web dev project/.git/`

---

## STEP 5: STAGE FILES FOR COMMIT

Add all files to staging area:
```powershell
git add .
```
**What this does:** Prepares all files (respecting .gitignore) for commit

Check what will be committed:
```powershell
git status
```
**What to look for:**
- Green files = will be committed
- Should NOT see `node_modules/` or `marketplace.db`

---

## STEP 6: CREATE FIRST COMMIT

Commit the staged files:
```powershell
git commit -m "Initial commit: Mini Second-Hand Goods Marketplace"
```
**What this does:** Saves a snapshot of your project with a descriptive message

Expected output: Multiple files created, insertions recorded

---

## STEP 7: CREATE GITHUB REPOSITORY

### On GitHub Website:

1. **Login to GitHub:** https://github.com
2. **Click the "+" icon** (top-right corner)
3. **Select "New repository"**
4. **Configure repository:**
   - Repository name: `mini-marketplace` (or any name you prefer)
   - Description: "A marketplace web application for second-hand goods"
   - Visibility: Choose **Public** (recommended for academic projects)
   - **IMPORTANT:** Do NOT check any initialization options:
     - ❌ Do NOT add README
     - ❌ Do NOT add .gitignore
     - ❌ Do NOT choose a license
   - Click **"Create repository"**

5. **Copy the repository URL** (should look like):
   ```
   https://github.com/YOUR-USERNAME/mini-marketplace.git
   ```

---

## STEP 8: CONNECT LOCAL TO GITHUB

Add GitHub as remote repository:
```powershell
git remote add origin https://github.com/YOUR-USERNAME/mini-marketplace.git
```

**Replace YOUR-USERNAME with your actual GitHub username!**

**Example:**
```powershell
git remote add origin https://github.com/yashwanthks/mini-marketplace.git
```

Verify remote connection:
```powershell
git remote -v
```
Should show your GitHub repository URL twice (fetch and push)

---

## STEP 9: RENAME BRANCH TO MAIN

GitHub uses "main" as default branch name:
```powershell
git branch -M main
```
**What this does:** Renames your branch from "master" to "main"

---

## STEP 10: PUSH TO GITHUB

Push your code to GitHub:
```powershell
git push -u origin main
```

**What this does:** Uploads your code to GitHub and sets tracking

### First-Time Authentication:
- **Option 1:** Browser window will open → Sign in to GitHub → Authorize
- **Option 2:** You'll be prompted for credentials:
  - Username: Your GitHub username
  - Password: Use **Personal Access Token** (not your account password)

### Create Personal Access Token (if needed):
1. GitHub → Settings → Developer settings
2. Personal access tokens → Tokens (classic)
3. Generate new token → Check "repo" scope
4. Copy token and use as password

Expected output: `Branch 'main' set up to track remote branch 'main' from 'origin'`

---

## STEP 11: VERIFY ON GITHUB

1. Go to your GitHub repository URL
2. Refresh the page
3. You should see all your files!

---

## 🎉 SUCCESS! YOUR PROJECT IS ON GITHUB

---

## FUTURE UPDATES (After Making Changes)

When you modify code and want to update GitHub:

```powershell
# 1. Stage changes
git add .

# 2. Commit with message
git commit -m "Describe what you changed"

# 3. Push to GitHub
git push
```

**Example:**
```powershell
git add .
git commit -m "Added search functionality"
git push
```

---

## COMMON ISSUES & SOLUTIONS

### Issue: "git is not recognized"
**Solution:** Git not installed. Complete STEP 1.

### Issue: "failed to push some refs"
**Solution:** Pull first, then push:
```powershell
git pull origin main --rebase
git push
```

### Issue: "Permission denied"
**Solution:** 
- Make sure repository URL is correct: `git remote -v`
- Use HTTPS URL (not SSH)
- Create Personal Access Token if using password authentication

### Issue: "node_modules appeared on GitHub"
**Solution:** 
- Add to .gitignore: `node_modules/`
- Remove from Git tracking:
```powershell
git rm -r --cached node_modules
git commit -m "Remove node_modules"
git push
```

---

## CLONING YOUR PROJECT (For Others or Another Computer)

Anyone can clone and run your project:

```powershell
# 1. Clone repository
git clone https://github.com/YOUR-USERNAME/mini-marketplace.git

# 2. Navigate to folder
cd mini-marketplace

# 3. Install dependencies
npm install

# 4. Start server
node app.js
```

---

## QUICK REFERENCE CARD

```powershell
# Check Git status
git status

# See commit history
git log --oneline

# Check which remote is connected
git remote -v

# Pull latest changes from GitHub
git pull

# See what changed
git diff

# Undo last commit (keep changes)
git reset --soft HEAD~1
```

---

## 📚 NEED MORE HELP?

- GitHub Docs: https://docs.github.com/en/get-started
- Git Basics: https://git-scm.com/book/en/v2/Getting-Started-Git-Basics
- VS Code Git Tutorial: https://code.visualstudio.com/docs/sourcecontrol/overview

---

**Remember:** Always commit meaningful changes with clear messages!

**Good commit messages:**
- ✅ "Added user authentication feature"
- ✅ "Fixed product search bug"
- ✅ "Updated database schema"

**Bad commit messages:**
- ❌ "changes"
- ❌ "update"
- ❌ "asdfgh"

---

## YOUR PROJECT IS NOW READY FOR GITHUB! 🚀
