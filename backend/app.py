import os
import requests
from flask import Flask, request, jsonify, send_file, send_from_directory, Response
from flask_cors import CORS
import yt_dlp
from io import BytesIO

# Initialize Flask with the frontend directory as the static folder
app = Flask(__name__, static_folder=os.environ.get('STATIC_FOLDER', '../frontend'))
CORS(app)

def extract_media(url):
    ydl_opts = {
        'format': 'best',
        'quiet': True,
        'no_warnings': True,
        'noplaylist': False,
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

# Serve the main frontend page
@app.route('/')
def index():
    try:
        return send_from_directory(app.static_folder, 'index.html')
    except Exception:
        return "Frontend folder not found. If on Vercel, this is expected - static files should be served by the platform.", 404

# Serve other static files (CSS, JS)
@app.route('/<path:path>')
def static_proxy(path):
    try:
        return send_from_directory(app.static_folder, path)
    except Exception:
        return "Static file not found", 404

@app.route('/api/download', methods=['POST'])
def download():
    data = request.json
    url = data.get('url')
    
    if not url:
        return jsonify({'success': False, 'error': 'No URL provided'}), 400
    
    if 'instagram.com' not in url:
        return jsonify({'success': False, 'error': 'Invalid Instagram URL'}), 400
    
    result = extract_media(url)
    if result['success']:
        return jsonify(result)
    else:
        error_msg = result['error']
        if 'Private' in error_msg:
            return jsonify({'success': False, 'error': 'This post is private or unavailable.'}), 403
        return jsonify({'success': False, 'error': 'Failed to extract media. Check the URL and try again.'}), 500

@app.route('/api/proxy')
def proxy():
    media_url = request.args.get('url')
    filename = request.args.get('filename', 'instasnap_media')
    
    if not media_url:
        return "No URL provided", 400
        
    try:
        # Stream the response to avoid memory issues with large videos
        response = requests.get(media_url, stream=True, timeout=15)
        response.raise_for_status()
        
        def generate():
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    yield chunk

        # Get relevant headers from original response
        headers = {
            'Content-Type': response.headers.get('Content-Type', 'application/octet-stream'),
            'Content-Disposition': f'attachment; filename="{filename}"'
        }
        
        # Include content length if available
        if 'Content-Length' in response.headers:
            headers['Content-Length'] = response.headers['Content-Length']

        return Response(generate(), headers=headers)
    except Exception as e:
        print(f"Proxy error: {str(e)}")
        return str(e), 500

if __name__ == '__main__':
    # Using 0.0.0.0 makes it accessible across your local network if needed
    app.run(host='0.0.0.0', debug=True, port=5000)
