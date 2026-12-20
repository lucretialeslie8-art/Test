const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`
    <h1>🚀 Ça marche sur Altare !</h1>
    <p>Heure du serveur : ${new Date().toLocaleString('fr-FR')}</p>
  `);
});

// IMPORTANT : écouter sur 0.0.0.0 et le port fourni par la plateforme
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});