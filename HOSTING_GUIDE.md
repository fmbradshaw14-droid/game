# 🌐 How to Host Your Basketball Game Online

Your game can be hosted online for free! Here are the easiest options:

## Option 1: GitHub Pages (Recommended - FREE)

### Steps:
1. **Create a GitHub account** (if you don't have one): https://github.com
2. **Create a new repository**:
   - Click the "+" icon → "New repository"
   - Name it something like `derpy-basketball` or `basketball-game`
   - Make it **Public**
   - Don't initialize with README (you already have files)
   - Click "Create repository"

3. **Upload your files**:
   - Open your repository page
   - Click "uploading an existing file"
   - Drag and drop: `index.html`, `game.js`, `style.css`, `README.md`
   - Click "Commit changes"

4. **Enable GitHub Pages**:
   - Go to your repository Settings
   - Scroll down to "Pages" in the left sidebar
   - Under "Source", select "main" branch (or "master")
   - Click "Save"
   - Wait a few minutes, then visit: `https://YOUR-USERNAME.github.io/derpy-basketball/`

**That's it!** Your game will be live on the internet!

---

## Option 2: Netlify (Also FREE - Even Easier!)

### Steps:
1. **Go to Netlify**: https://www.netlify.com
2. **Sign up** (free account)
3. **Drag and drop** your entire folder (with all files) onto Netlify
4. **Your game is live!** You'll get a URL like `https://random-name.netlify.app`

You can also:
- Connect to GitHub for automatic updates
- Add a custom domain name (free or paid)

---

## Option 3: Vercel (FREE)

### Steps:
1. **Go to Vercel**: https://vercel.com
2. **Sign up** (free account)
3. **Import your project** (drag and drop or connect to GitHub)
4. **Deploy!** Your game will be live instantly

---

## Option 4: Run Locally (For Testing)

If you just want to test it locally without hosting:

### Using Python (if installed):
```bash
# Python 3
python -m http.server 8000

# Then open: http://localhost:8000
```

### Using Node.js (if installed):
```bash
# Install http-server
npm install -g http-server

# Run it
http-server

# Then open the URL it shows (usually http://localhost:8080)
```

---

## Quick GitHub Pages Setup (Command Line)

If you have Git installed, you can use these commands:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit - Derpy Basketball game"

# Add your GitHub repository (replace YOUR-USERNAME and REPO-NAME)
git remote add origin https://github.com/YOUR-USERNAME/REPO-NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Then enable GitHub Pages in your repository settings as described above.

---

## Recommended: GitHub Pages

GitHub Pages is the easiest and most reliable free option. Your game will be accessible to anyone with the URL, and you can update it anytime by pushing new changes to GitHub.

**Need help?** Let me know which option you'd like to use and I can guide you through it!




