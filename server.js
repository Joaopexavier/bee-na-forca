// Béé na Forca! — servidor Node.js sem dependências externas
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const WORDS_FILE = path.join(__dirname, "data", "words.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function send(res, status, body, type = "text/plain; charset=utf-8", extra = {}) {
  res.writeHead(status, { "Content-Type": type, ...extra });
  res.end(body);
}

// GET /api/words -> lista de palavras padrão do jogo (data/words.json)
function handleWords(res) {
  fs.readFile(WORDS_FILE, "utf8", (err, data) => {
    if (err) return send(res, 500, JSON.stringify({ error: "Não foi possível ler as palavras" }), MIME[".json"]);
    try {
      const words = JSON.parse(data)
        .map((w) => String(w).trim().toUpperCase())
        .filter((w) => /[A-ZÀ-Ý]/.test(w));
      send(res, 200, JSON.stringify(words), MIME[".json"], { "Cache-Control": "no-store" });
    } catch {
      send(res, 500, JSON.stringify({ error: "words.json inválido" }), MIME[".json"]);
    }
  });
}

function serveStatic(req, res, pathname) {
  if (pathname === "/") pathname = "/index.html";
  const filePath = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, "Acesso negado");

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return send(res, 404, "Página não encontrada");
    const ext = path.extname(filePath).toLowerCase();
    const cache = ext === ".webp" || ext === ".png" ? "public, max-age=86400" : "no-cache";
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": cache });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Método não permitido");
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    return send(res, 400, "Endereço inválido");
  }
  if (pathname === "/api/words") return handleWords(res);
  serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
  console.log(`🐑 Béé na Forca! rodando em http://localhost:${PORT}`);
});
