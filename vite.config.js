import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

function loadDotEnv(rootDir) {
  for (const fileName of [".env", ".env.local"]) {
    const envPath = path.join(rootDir, fileName);
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIndex = line.indexOf("=");
      if (eqIndex === -1) continue;
      const key = line.slice(0, eqIndex).trim();
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key] || !String(process.env[key]).trim()) {
        process.env[key] = value;
      }
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.method === "GET" || req.method === "HEAD") {
      resolve(undefined);
      return;
    }
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error("Invalid JSON request body"));
      }
    });
    req.on("error", reject);
  });
}

function vercelApiDevPlugin() {
  return {
    name: "backstage-vercel-api-dev",
    configureServer(server) {
      loadDotEnv(process.cwd());
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || "").split("?")[0];
        if (!urlPath.startsWith("/api/")) {
          next();
          return;
        }

        const routeName = urlPath.replace(/^\/api\//, "").replace(/\/$/, "");
        const handlerFile = path.resolve(process.cwd(), "api", `${routeName}.js`);
        if (!fs.existsSync(handlerFile)) {
          res.statusCode = 404;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: `Unknown API route: ${urlPath}` }));
          return;
        }

        try {
          req.body = await readJsonBody(req);
        } catch (err) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: err.message }));
          return;
        }

        const vercelRes = {
          statusCode: 200,
          status(code) {
            this.statusCode = code;
            res.statusCode = code;
            return this;
          },
          setHeader(name, value) {
            res.setHeader(name, value);
            return this;
          },
          json(payload) {
            if (!res.headersSent) {
              res.statusCode = this.statusCode;
              res.setHeader("Content-Type", "application/json");
            }
            res.end(JSON.stringify(payload));
          },
          send(payload) {
            if (!res.headersSent) {
              res.statusCode = this.statusCode;
            }
            res.end(typeof payload === "string" ? payload : JSON.stringify(payload));
          },
        };

        try {
          const mod = await server.ssrLoadModule(`/api/${routeName}.js`);
          await mod.default(req, vercelRes);
        } catch (err) {
          console.error(`[API Dev Error] ${urlPath}:`, err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: "Internal server error while executing API handler.",
              })
            );
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), vercelApiDevPlugin()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
