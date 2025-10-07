const express = require('express');
const https = require('https');
const cors = require('cors');
const querystring = require('querystring');

const app = express();
const PORT = process.env.PORT || 3000;

// Request counter for stats
let requestStats = {
    total: 0,
    createTask: 0,
    getResult: 0,
    errors: 0,
    startTime: new Date()
};

// Enable CORS for all origins
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Basic request logging and stats
app.use((req, res, next) => {
    requestStats.total++;
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - IP: ${req.ip}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        service: 'ROSOLVE Proxy for Windows SSL Fix', 
        timestamp: new Date().toISOString(),
        message: 'Public service to bypass Windows SSL issues with ROSOLVE API',
        usage: {
            createTask: 'POST /api/createTask',
            getResult: 'POST /api/getTaskResult'
        }
    });
});

// Usage instructions endpoint
app.get('/', (req, res) => {
    res.json({
        service: 'ROSOLVE Proxy for Windows SSL Fix',
        problem: 'Windows has SSL compatibility issues with api.rosolve.com',
        solution: 'This proxy service routes ROSOLVE API calls through Linux servers',
        endpoints: {
            health: 'GET /health',
            createTask: 'POST /api/createTask',
            getResult: 'POST /api/getTaskResult'
        },
        example_usage: {
            createTask: {
                url: '/api/createTask',
                method: 'POST',
                body: {
                    clientKey: 'your-rosolve-api-key',
                    task: {
                        type: 'FunCaptchaTask',
                        websiteURL: 'https://www.roblox.com/login',
                        websitePublicKey: 'A2A14B1D-1AF3-C791-9BBC-EE33CC7A0A6F',
                        funcaptchaApiJSSubdomain: 'https://client-api.arkoselabs.com'
                    }
                }
            },
            getResult: {
                url: '/api/getTaskResult',
                method: 'POST',
                body: {
                    clientKey: 'your-rosolve-api-key',
                    taskId: 'task-id-from-createTask'
                }
            }
        },
        github: 'https://github.com/your-repo/rosolve-proxy',
        created_by: 'Community solution for ROSOLVE Windows SSL issues'
    });
});

// Stats endpoint
app.get('/stats', (req, res) => {
    const uptime = Math.floor((Date.now() - requestStats.startTime.getTime()) / 1000);
    res.json({
        ...requestStats,
        uptime_seconds: uptime,
        uptime_human: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${uptime % 60}s`,
        requests_per_minute: Math.round((requestStats.total / (uptime / 60)) * 100) / 100 || 0
    });
});

// Proxy endpoint for ROSOLVE API (submit captcha)
app.post('/api/createTask', (req, res) => {
    requestStats.createTask++;
    console.log('Creating task:', req.body);
    
    // Convert from CapSolver format to ROSOLVE format
    const { clientKey, task } = req.body;
    
    const formData = querystring.stringify({
        key: clientKey,
        method: 'funcaptcha',
        pageurl: task.websiteURL,
        publickey: task.websitePublicKey,
        surl: task.funcaptchaApiJSSubdomain || 'https://client-api.arkoselabs.com'
    });
    
    const options = {
        hostname: 'api.rosolve.com',
        port: 443,
        path: '/in.php',
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(formData)
        }
    };

    const proxyReq = https.request(options, (proxyRes) => {
        let data = '';
        
        proxyRes.on('data', (chunk) => {
            data += chunk;
        });
        
        proxyRes.on('end', () => {
            const result = data.trim();
            console.log('CreateTask response:', result);
            
            // Convert ROSOLVE response to CapSolver format
            const parts = result.split('|');
            if (parts[0] === 'OK' && parts[1]) {
                res.json({ errorId: 0, taskId: parts[1] });
            } else if (result.startsWith('ERROR_')) {
                res.json({ errorId: 1, errorCode: result, errorDescription: result });
            } else {
                res.json({ errorId: 1, errorCode: 'UNKNOWN_ERROR', errorDescription: result });
            }
        });
    });

    proxyReq.on('error', (error) => {
        console.error('Error creating task:', error);
        res.status(500).json({ errorId: 1, errorCode: 'NETWORK_ERROR', errorDescription: error.message });
    });

    proxyReq.write(formData);
    proxyReq.end();
});

// Proxy endpoint for getting task result
app.post('/api/getTaskResult', (req, res) => {
    requestStats.getResult++;
    console.log('Getting task result:', req.body);
    
    const { clientKey, taskId } = req.body;
    const path = `/res.php?key=${clientKey}&action=get&id=${taskId}`;
    
    const options = {
        hostname: 'api.rosolve.com',
        port: 443,
        path: path,
        method: 'GET'
    };

    const proxyReq = https.request(options, (proxyRes) => {
        let data = '';
        
        proxyRes.on('data', (chunk) => {
            data += chunk;
        });
        
        proxyRes.on('end', () => {
            const result = data.trim();
            console.log('GetTaskResult response:', result);
            
            // Convert ROSOLVE response to CapSolver format
            if (result.includes('CAPCHA_NOT_READY')) {
                res.json({ errorId: 0, status: 'processing' });
            } else if (result.startsWith('OK|')) {
                const solution = result.split('|')[1];
                res.json({ 
                    errorId: 0, 
                    status: 'ready', 
                    solution: { token: solution } 
                });
            } else if (result.startsWith('ERROR_')) {
                res.json({ errorId: 1, errorCode: result, errorDescription: result });
            } else {
                res.json({ errorId: 1, errorCode: 'UNKNOWN_ERROR', errorDescription: result });
            }
        });
    });

    proxyReq.on('error', (error) => {
        console.error('Error getting task result:', error);
        res.status(500).json({ errorId: 1, errorCode: 'NETWORK_ERROR', errorDescription: error.message });
    });

    proxyReq.end();
});

app.listen(PORT, () => {
    console.log(`ROSOLVE Proxy Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
});