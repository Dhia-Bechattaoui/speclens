const http = require('http');
const fs = require('fs');
const path = require('path');

const https = require('https');

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);

  // Intercept proxy diff API
  if (req.url.startsWith('/api/proxy-diff')) {
    const urlObj = new URL(req.url, `http://${req.headers.host}`);
    let targetUrl = urlObj.searchParams.get('url');
    if (!targetUrl) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Missing "url" query parameter');
      return;
    }

    // Automatically append .diff to GitHub PR links
    if (targetUrl.includes('github.com') && targetUrl.includes('/pull/') && !targetUrl.endsWith('.diff') && !targetUrl.endsWith('.patch')) {
      targetUrl = targetUrl.replace(/\/$/, '') + '.diff';
    }

    console.log(`Proxying fetch request to: ${targetUrl}`);

    const handleFetch = (fetchUrl) => {
      https.get(fetchUrl, {
        headers: { 'User-Agent': 'SpecLens-Auditor-Server' }
      }, (githubRes) => {
        // Handle redirect statuses (301, 302, 307, 308)
        if (githubRes.statusCode >= 300 && githubRes.statusCode < 400 && githubRes.headers.location) {
          console.log(`Redirecting to: ${githubRes.headers.location}`);
          handleFetch(githubRes.headers.location);
        } else if (githubRes.statusCode === 200) {
          res.writeHead(200, {
            'Content-Type': 'text/plain; charset=utf-8',
            'Access-Control-Allow-Origin': '*'
          });
          githubRes.pipe(res);
        } else {
          res.writeHead(githubRes.statusCode, { 'Content-Type': 'text/plain' });
          res.end(`Target server returned status: ${githubRes.statusCode}`);
        }
      }).on('error', (err) => {
        console.error(err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`Proxy connection failed: ${err.message}`);
      });
    };

    handleFetch(targetUrl);
    return;
  }

  // Normalize URL path to prevent directory traversal
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
  
  // Guard against path traversal outside the project directory
  if (!filePath.startsWith(__dirname)) {
    res.statusCode = 403;
    res.end('Access Denied');
    return;
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.statusCode = 404;
        res.end('404 File Not Found');
      } else {
        res.statusCode = 500;
        res.end(`500 Internal Server Error: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 
        'Content-Type': contentType,
        'Cache-Control': 'no-store, no-cache, must-revalidate, private' 
      });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`   SpecLens Dashboard is running locally!`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Press Ctrl+C to terminate the server`);
  console.log(`====================================================`);
});
