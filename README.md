# 🚀 ROSOLVE Proxy Service - Public Windows SSL Fix

**Problem:** Windows has SSL/TLS compatibility issues with `api.rosolve.com`, causing HTTPS requests to fail with errors like:
- `tlsv1 unrecognized name`
- `SEC_E_ILLEGAL_MESSAGE` 
- Certificate validation failures

**Solution:** This proxy service routes ROSOLVE API calls through Linux servers that don't have SSL issues, making ROSOLVE work perfectly on Windows!

## 🌐 Public Service Available

**Live Service:** `https://rosolve-proxy.onrender.com` (or your deployment URL)

### Quick Test:
- Health Check: `GET https://rosolve-proxy.onrender.com/health`
- API Docs: `GET https://rosolve-proxy.onrender.com/`
- Live Stats: `GET https://rosolve-proxy.onrender.com/stats`

## 📚 API Usage

### Create Captcha Task
```javascript
POST /api/createTask
Content-Type: application/json

{
  "clientKey": "your-rosolve-api-key",
  "task": {
    "type": "FunCaptchaTask",
    "websiteURL": "https://www.roblox.com/login",
    "websitePublicKey": "A2A14B1D-1AF3-C791-9BBC-EE33CC7A0A6F",
    "funcaptchaApiJSSubdomain": "https://client-api.arkoselabs.com"
  }
}
```

### Get Task Result
```javascript
POST /api/getTaskResult
Content-Type: application/json

{
  "clientKey": "your-rosolve-api-key",
  "taskId": "task-id-from-createTask"
}
```

## 🔧 Integration Examples

### Node.js Client
```javascript
const PROXY_URL = 'https://rosolve-proxy.onrender.com';

class ROSOLVEClient {
    constructor(apiKey) {
        this.apiKey = apiKey;
    }
    
    async createTask(pageUrl, siteKey) {
        const response = await fetch(`${PROXY_URL}/api/createTask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                clientKey: this.apiKey,
                task: {
                    type: 'FunCaptchaTask',
                    websiteURL: pageUrl,
                    websitePublicKey: siteKey,
                    funcaptchaApiJSSubdomain: 'https://client-api.arkoselabs.com'
                }
            })
        });
        return await response.json();
    }
    
    async getResult(taskId) {
        const response = await fetch(`${PROXY_URL}/api/getTaskResult`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                clientKey: this.apiKey,
                taskId: taskId
            })
        });
        return await response.json();
    }
}
```

### Python Client
```python
import requests

PROXY_URL = 'https://rosolve-proxy.onrender.com'

class ROSOLVEClient:
    def __init__(self, api_key):
        self.api_key = api_key
    
    def create_task(self, page_url, site_key):
        response = requests.post(f'{PROXY_URL}/api/createTask', json={
            'clientKey': self.api_key,
            'task': {
                'type': 'FunCaptchaTask',
                'websiteURL': page_url,
                'websitePublicKey': site_key,
                'funcaptchaApiJSSubdomain': 'https://client-api.arkoselabs.com'
            }
        })
        return response.json()
    
    def get_result(self, task_id):
        response = requests.post(f'{PROXY_URL}/api/getTaskResult', json={
            'clientKey': self.api_key,
            'taskId': task_id
        })
        return response.json()
```

## 🚀 Deploy Your Own

### Railway (Recommended)
1. Fork this repo
2. Go to https://railway.app/
3. Connect your GitHub and deploy
4. Get your custom URL: `https://your-app.railway.app`

### Render.com
1. Go to https://render.com/
2. Create "Web Service" from this repo
3. Build: `npm install`, Start: `npm start`

### Repl.it (Instant)
1. Go to https://replit.com/
2. Create Node.js Repl
3. Upload `server.js` and `package.json`
4. Run `npm install && npm start`

## 📊 Features

- ✅ **Windows SSL Fix** - Bypasses all Windows SSL issues with ROSOLVE
- ✅ **100% Compatible** - Drop-in replacement for direct ROSOLVE API calls  
- ✅ **Free to Use** - Public service, deploy your own for high volume
- ✅ **Rate Limiting** - Built-in protection against abuse
- ✅ **Real-time Stats** - Monitor usage and performance
- ✅ **CORS Enabled** - Works from browsers and any client
- ✅ **Error Handling** - Proper error responses and logging

## 🤝 Community

This is a community solution for the widespread Windows + ROSOLVE SSL compatibility issue.

**Contribute:** Submit issues and PRs to improve the service!
**Share:** Help other developers who struggle with the same SSL issues!

---

**Made with ❤️ for the automation community**
