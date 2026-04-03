const express = require('express');
const path = require('path');
const EventEmitter = require('events');
const { NOTIMP } = require('dns');
const { Server } = require('http');

const app = express();
const port = process.env.PORT || 3000;

// Chat event system
const chatEmitter = new EventEmitter();

// Serve static files (VERY IMPORTANT)
app.use(express.static(__dirname + '/public'));

// ==============================
// RESPONSE FUNCTIONS
// ==============================

// Plain text
function respondText(req, res) {
  res.setHeader('Content-Type', 'text/plain');
  res.end('hi');
}

// JSON
function respondJson(req, res) {
  res.json({
    text: 'hi',
    numbers: [1, 2, 3],
  });
}

// Echo
function respondEcho(req, res) {
  const { input = '' } = req.query;

  res.json({
    normal: input,
    shouty: input.toUpperCase(),
    charCount: input.length,
    backwards: input.split('').reverse().join(''),
  });
}

// 404
function respondNotFound(req, res) {
  res.status(404).send('Not Found');
}

// ==============================
// CHAT APP
// ==============================

// Serve chat UI
function chatApp(req, res) {
  res.sendFile(path.join(__dirname, '/chat.html'));
}

// Receive chat message
function respondChat(req, res) {
  const { message } = req.query;

  if (message) {
    chatEmitter.emit('message', message);
  }

  res.end();
}

// SSE (send messages to browser)
function respondSSE(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
  });

  const onMessage = (message) => {
    res.write(`data: ${message}\n\n`);
  };

  chatEmitter.on('message', onMessage);

  req.on('close', () => {
    chatEmitter.off('message', onMessage);
  });
}

// ==============================
// ROUTES
// ==============================

// Chat UI (root)
app.get('/', chatApp);

// Required routes
app.get('/text', respondText);
app.get('/json', respondJson);
app.get('/echo', respondEcho);

// Chat routes
app.get('/chat', respondChat);
app.get('/sse', respondSSE);

// 404 fallback
app.use(respondNotFound);

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
