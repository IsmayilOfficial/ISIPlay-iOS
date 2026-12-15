const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const rootDir = __dirname;

app.use(express.static(rootDir, { dotfiles: 'ignore' }));

app.use((req, res) => {
  res.sendFile(path.join(rootDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`ISIPlay iOS Simulator listening on http://${HOST}:${PORT}`);
});
