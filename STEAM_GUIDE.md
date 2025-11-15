# 🎮 How to Publish Earth Guard 6000 on Steam

This guide will help you package your web game as a desktop application and publish it on Steam.

## 📦 Step 1: Package Your Game as Desktop App

### Install Dependencies

First, install Node.js if you haven't already: https://nodejs.org/

Then run in your project folder:

```bash
npm install
```

This will install Electron and Electron Builder.

### Build the Game

**For Windows:**
```bash
npm run build-win
```

**For Mac:**
```bash
npm run build-mac
```

**For Linux:**
```bash
npm run build-linux
```

**For All Platforms:**
```bash
npm run build
```

The built files will be in the `dist` folder.

## 🎯 Step 2: Steam Requirements

### Steam Direct Fee
- **$100 USD** one-time fee per game
- This fee is recoupable - you get it back after earning $1,000 in Steam sales

### What You Need:
1. **Steam Partner Account** - Sign up at https://partner.steamgames.com/
2. **Steam App ID** - You'll get this after paying the fee
3. **Steamworks SDK** - Download from Steam Partner site
4. **Game Assets:**
   - Game executable (from Step 1)
   - Store page images (capsule, screenshots, etc.)
   - Game description
   - System requirements

## 🛠️ Step 3: Integrate Steamworks

### Install Steamworks SDK

1. Download Steamworks SDK from your Steam Partner dashboard
2. Extract it to your project folder (or a separate folder)

### Add Steam Integration

You'll need to add Steam API calls to your game. Create a `steam-integration.js` file:

```javascript
// Steam integration (requires Steamworks SDK)
// This allows achievements, cloud saves, etc.

// Note: Steam API only works in the packaged Electron app, not in browser
if (window.electronAPI && window.electronAPI.platform) {
  // Steam API integration code goes here
  // You'll need to use Steamworks SDK's JavaScript bindings
}
```

### Common Steam Features to Add:
- **Achievements** - Unlock achievements for completing missions
- **Cloud Saves** - Save game progress to Steam Cloud
- **Steam Overlay** - Allow players to use Steam overlay (Shift+Tab)
- **Leaderboards** - Track high scores
- **Trading Cards** - Optional, but can increase visibility

## 📝 Step 4: Prepare Store Page

### Required Assets:

1. **Capsule Images:**
   - Main capsule: 616x353px
   - Small capsule: 231x87px
   - Header: 460x215px
   - Library: 374x448px

2. **Screenshots:**
   - At least 4-6 screenshots
   - Recommended: 1920x1080px
   - Show gameplay, graphics, features

3. **Trailer Video:**
   - Optional but recommended
   - Max 2GB, MP4 format

4. **Store Description:**
   - Short description (max 800 chars)
   - Detailed description (HTML supported)
   - System requirements
   - Tags/categories

## 🚀 Step 5: Upload to Steam

1. **Log into Steam Partner Site**
2. **Create New App** - Fill in basic info
3. **Upload Build** - Use SteamCMD or Steam Partner uploader
4. **Set Up Store Page** - Add all your assets and descriptions
5. **Set Pricing** - Choose your price (or make it free)
6. **Submit for Review** - Steam will review (usually 1-3 days)

## 💡 Tips for Success:

1. **Polish Your Game:**
   - Fix all bugs
   - Add more content
   - Improve graphics
   - Add sound effects and music

2. **Marketing:**
   - Create a trailer
   - Post on social media
   - Reach out to YouTubers/Streamers
   - Join game dev communities

3. **Pricing:**
   - Research similar games
   - Consider starting with a discount
   - Free weekends can boost visibility

4. **Updates:**
   - Regular updates keep players engaged
   - Listen to player feedback
   - Add new content post-launch

## 📚 Resources:

- **Steamworks Documentation:** https://partner.steamgames.com/doc/home
- **Steam Direct Guide:** https://partner.steamgames.com/doc/gettingstarted
- **Steam API Reference:** https://partner.steamgames.com/doc/api

## ⚠️ Important Notes:

- Steam requires a **Windows build** at minimum (Mac and Linux are optional)
- Your game must meet Steam's **content guidelines**
- You'll need to handle **tax information** for sales
- Consider getting **age ratings** (ESRB, PEGI, etc.) if targeting certain markets

## 🎉 Good Luck!

Publishing on Steam is a great way to reach a large audience. Make sure your game is polished and ready before submitting!

---

**Need help?** The Steam Partner community forums are very helpful: https://steamcommunity.com/groups/steamworks



