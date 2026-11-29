const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const [pathname, queryString] = req.url.split("?");

  if (pathname === "/api/noaa-stations") {
    try {
      const token = req.headers["token"] || "";
      const response = await fetch(
        "https://www.ncei.noaa.gov/cdo-web/api/v2/stations",
        {
          headers: { token: token },
        }
      );
      const data = await response.text();
      res.writeHead(response.status, { "Content-Type": "application/json" });
      res.end(data);
    } catch (error) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  if (pathname === "/api/noaa-datasets") {
    try {
      const token = req.headers["token"] || "";
      const response = await fetch(
        "https://www.ncei.noaa.gov/cdo-web/api/v2/datasets",
        {
          headers: { token: token },
        }
      );
      const data = await response.text();
      res.writeHead(response.status, { "Content-Type": "application/json" });
      res.end(data);
    } catch (error) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  if (pathname === "/api/noaa-data") {
    try {
      const token = req.headers["token"] || "";
      const targetUrl = queryString
        ? `https://www.ncei.noaa.gov/cdo-web/api/v2/data?${queryString}`
        : "https://www.ncei.noaa.gov/cdo-web/api/v2/data";

      const response = await fetch(targetUrl, {
        headers: { token: token },
      });
      const data = await response.text();
      res.writeHead(response.status, { "Content-Type": "application/json" });
      res.end(data);
    } catch (error) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  let filePath = pathname === "/" ? "/index.html" : pathname;
  const fullPath = path.join(__dirname, filePath);
  const ext = path.extname(fullPath);

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Nie znaleziono pliku");
      return;
    }
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "text/plain" });
    res.end(content);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});