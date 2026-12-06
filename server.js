const http = require('http');
const PORT = 3000;

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>Recipe Finder</h1><p>Welcome to the Recipe Finder!</p>');
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
