import os
import requests
from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import yt_dlp
from io import BytesIO

# Initialize Flask with the frontend directory as the static folder
app = Flask(__name__, static_folder='../frontend')
CORS(app)

def extract_media(url):
    ydl_opts = {
        'format': 'best',
        'quiet': True,
        'no_warnings': True,
        'noplaylist': False,
        'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'geo_bypass': True,
        'check_formats': False,
        'extract_flat': False,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            media_items = []
            if 'entries' in info:
                for entry in info['entries']:
                    media_items.append({
                        'url': entry.get('url'),
                        'ext': entry.get('ext', 'mp4'),
                        'type': 'video' if entry.get('ext') == 'mp4' else 'image'
                    })
            else:
                media_items.append({
                    'url': info.get('url'),
                    'ext': info.get('ext', 'mp4'),
                    'type': 'video' if info.get('ext') == 'mp4' else 'image'
                })
            
            return {
                'success': True,
                'media_url': media_items[0]['url'],
                'thumbnail': info.get('thumbnail'),
                'title': info.get('title', 'Instagram Post'),
                'ext': media_items[0]['ext'],
                'items': media_items
            }
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

# Static routes removed for Vercel deployment - handled via vercel.json

@app.route('/api/download', methods=['POST'])
def download():
    data = request.json
    url = data.get('url')
    
    if not url:
        return jsonify({'success': False, 'error': 'No URL provided'}), 400
    
    if 'instagram.com' not in url:
        return jsonify({'success': False, 'error': 'Invalid Instagram URL'}), 400
    
    result = extract_media(url)
    if result.get('success'):
        return jsonify(result)
    else:
        error_msg = result.get('error', 'Unknown error')
        if 'Private' in error_msg:
            return jsonify({'success': False, 'error': 'This post is private or unavailable.'}), 403
        
        # Enhanced error logging for debugging (will show in Vercel logs)
        print(f"Extraction Error: {error_msg}")
        
        return jsonify({
            'success': False, 
            'error': 'Failed to extract media. Instagram might be blocking our request. Try again later.'
        }), 500

@app.route('/api/proxy')
def proxy():
    media_url = request.args.get('url')
    filename = request.args.get('filename', 'instasnap_media')
    
    if not media_url:
        return "No URL provided", 400
        
    try:
        response = requests.get(media_url, stream=True)
        response.raise_for_status()
        content_type = response.headers.get('Content-Type', 'application/octet-stream')
        
        return send_file(
            BytesIO(response.content),
            mimetype=content_type,
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        return str(e), 500

if __name__ == '__main__':
    # Using 0.0.0.0 makes it accessible across your local network if needed
    app.run(host='0.0.0.0', debug=True, port=5000)
