# Vercel Deployment Issue - SQLite Not Supported

## ⚠️ Problem
Vercel has a **read-only filesystem** in serverless functions, which means SQLite database won't work. Your app uses `sql.js` (SQLite), which requires writing to the filesystem.

## 🚫 What Won't Work on Vercel
- SQLite database (marketplace.db)
- File uploads (public/uploads/)
- Any persistent storage

## ✅ Solutions

### Option 1: Deploy to Render.com (Recommended - No Code Changes)

Render.com supports Node.js apps with SQLite perfectly!

**Steps:**
1. Go to https://render.com
2. Sign up/Login with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository: `Mini-Marketplace`
5. Configure:
   - **Name**: mini-marketplace
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node app.js`
   - **Plan**: Free
6. Click "Create Web Service"

**Done!** Your app will be live in ~2 minutes with working database!

### Option 2: Deploy to Railway.app (Also Easy)

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select `Mini-Marketplace`
5. Railway auto-detects and deploys!

### Option 3: Migrate to Cloud Database (For Vercel)

If you really want to use Vercel, you'll need to:

1. **Replace SQLite with MongoDB Atlas** (Free tier)
   - Sign up at https://www.mongodb.com/cloud/atlas
   - Create a free cluster
   - Replace `db.js` with MongoDB connection
   - Rewrite all SQL queries to MongoDB queries

2. **Use Vercel Blob for file storage**
   - For product images
   - Requires code changes

This requires significant code refactoring (2-3 hours of work).

## 🎯 Recommendation

**Use Render.com** - It's free, supports SQLite, and requires ZERO code changes. Your app will work immediately!

### Why Render.com?
- ✅ Free tier available
- ✅ SQLite works perfectly
- ✅ File uploads work
- ✅ Persistent storage
- ✅ Easy GitHub integration
- ✅ Auto-deploy on push
- ✅ Custom domains
- ✅ HTTPS included

### Why Not Vercel for This App?
- ❌ No SQLite support
- ❌ Read-only filesystem
- ❌ Requires database migration
- ❌ Requires significant code changes
- ❌ File uploads won't work without Vercel Blob

## 📝 Current Vercel Config

I've created `vercel.json` for you, but it won't work until you migrate from SQLite to a cloud database.

## 🚀 Quick Start with Render

1. Push current code to GitHub:
```bash
git add .
git commit -m "Add Vercel config"
git push origin main
```

2. Go to Render.com and deploy!

That's it! No code changes needed.
