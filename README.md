# 📸 InstaSnap - Premium Instagram Downloader

InstaSnap is a high-performance, beautiful, and responsive web application that allows you to download photos, videos, and reels from Instagram by simply pasting a link.

👉 **[Live Demo: https://instasnap-10.vercel.app/](https://instasnap-10.vercel.app/)**

## ✨ Features

- **Premium UI**: Modern glassmorphism design with Dark/Light mode support.
- **Carousel Support**: Detects and provides download links for all items in a single post (multiple photos/videos).
- **Direct Downloads**: Uses a backend proxy to bypass browser restrictions, ensuring files are saved directly to your device.
- **Real-time Feedback**: Smooth progress bar and interactive loading states.
- **Session History**: Keeps track of your last 5 downloads for quick access.
- **Mobile Responsive**: Fully optimized for all screen sizes.

---

## 🛠️ Project Structure

```text
.
├── backend/
│   ├── app.py           # Flask server (API + Static file serving)
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── index.html       # Main UI structure
│   ├── style.css        # Premium styling & themes
│   └── script.js        # Frontend logic & API integration
└── README.md            # You are here!
```

---

## 🚀 Local Setup

### 1. Prerequisites
- Python 3.8+ installed.
- `pip` (Python package manager).

### 2. Installation
Navigate to the `backend` folder and install the requirements:
```bash
cd backend
pip install -r requirements.txt
```

### 3. Running the App
Start the unified server:
```bash
python app.py
```
After starting, open your browser and visit:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## ☁️ Deployment Guide

### Deployment to Render (Recommended for Flask)
Render is the easiest way to deploy standard Python apps for free.
1. Create a [Render.com](https://render.com) account.
2. Connect your GitHub repository.
3. Choose **Web Service**.
4. Set **Build Command**: `pip install -r backend/requirements.txt`.
5. Set **Start Command**: `python backend/app.py`.
6. Add an Environment Variable: `PORT=10000` (or whatever Render provides).

### Deployment to Vercel
Vercel is primarily for static sites, but you can deploy Flask using **Serverless Functions**.
1. Create a `vercel.json` in the root:
```json
{
  "builds": [
    { "src": "backend/app.py", "use": "@vercel/python" },
    { "src": "frontend/**", "use": "@vercel/static" }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "backend/app.py" },
    { "src": "/(.*)", "dest": "frontend/$1" }
  ]
}
```
2. Move `requirements.txt` to the root directory so Vercel can find it.
3. Install the [Vercel CLI](https://vercel.com/cli) and run `vercel`.

> [!IMPORTANT]
> **Instagram Blocking**: When deploying to public clouds like Vercel or Render, Instagram might block their data center IP addresses. For a production-ready app, you might need to use a **rotating proxy service** within `yt-dlp`.

---

## ⚖️ Disclaimer
This tool is for personal use and educational purposes only. Please respect Instagram's Terms of Service and only download content you have the right to access.
