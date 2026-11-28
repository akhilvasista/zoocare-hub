import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();

const getServiceTarget = (name: string, fallback: string): string => {
  const target = process.env[name] ?? fallback;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(target);
  } catch {
    throw new Error(`${name} must be a valid absolute URL`);
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error(`${name} must use HTTP or HTTPS`);
  }

  return target;
};

const services = [
  { route: "/auth", env: "AUTH_SERVICE_URL", fallback: "http://localhost:5000" },
  { route: "/farmer", env: "FARMER_SERVICE_URL", fallback: "http://localhost:5001" },
  { route: "/doctor", env: "DOCTOR_SERVICE_URL", fallback: "http://localhost:5002" },
  { route: "/hospital", env: "HOSPITAL_SERVICE_URL", fallback: "http://localhost:5003" },
  { route: "/organ", env: "ORGANIZATION_SERVICE_URL", fallback: "http://localhost:5004" },
  { route: "/vendor", env: "VENDOR_SERVICE_URL", fallback: "http://localhost:5005" },
  { route: "/animal_enth", env: "ANIMAL_ENTH_SERVICE_URL", fallback: "http://localhost:5006" },
  { route: "/admin", env: "ADMIN_SERVICE_URL", fallback: "http://localhost:5007" },
  { route: "/pay", env: "PAYMENT_SERVICE_URL", fallback: "http://localhost:5008" },
  { route: "/media", env: "MEDIA_SERVICE_URL", fallback: "http://localhost:5010" },
] as const;

app.get("/", (_req, res) => {
  res.send("API Gateway is running");
});

for (const service of services) {
  const target = getServiceTarget(service.env, service.fallback);

  app.use(
    service.route,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathRewrite: { [`^${service.route}`]: "" },
    })
  );
}

const port = Number(process.env.PORT ?? 5011);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port between 1 and 65535");
}

app.listen(port, () => {
  console.log(`API Gateway listening on port ${port}`);
});
