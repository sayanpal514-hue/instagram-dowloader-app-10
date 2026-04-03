# 📸 InstaSnap - Premium Instagram Downloader

**Live Demo**: [https://instagram-dowloader-app-10.vercel.app/](https://instagram-dowloader-app-10.vercel.app/)

InstaSnap is a high-performance, beautiful, and responsive web application that allows you to download photos, videos, and reels from Instagram by simply pasting a link.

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

## ⚖️ Disclaimer
This tool is for personal use and educational purposes only. Please respect Instagram's Terms of Service and only download content you have the right to access.
