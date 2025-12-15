import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { cloudinarySign, getCloudinaryConfig } from "./cloudinary";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  app.post("/api/cloudinary/signature", (req, res) => {
    const { orderId } = (req.body ?? {}) as { orderId?: string };
    if (!orderId) return res.status(400).json({ message: "orderId is required" });

    const { apiKey, cloudName } = getCloudinaryConfig();

    const timestamp = Math.floor(Date.now() / 1000);
    const upload_preset = "photobook_secure";
    const folder = `photobook/orders/${orderId}`;

    const signature = cloudinarySign({ folder, timestamp, upload_preset });

    return res.json({ apiKey, cloudName, timestamp, upload_preset, folder, signature });
  });

  // Sign a Cloudinary upload for the FINAL generated PDF.
  // Rules:
  // - Only the final PDF should be uploaded permanently.
  // - Layouts/images remain local during editing.
  // The client uploads to Cloudinary as a raw resource (resource_type=raw).
  app.post("/api/cloudinary/pdf-signature", (req, res) => {
    const { orderId } = (req.body ?? {}) as { orderId?: string };
    if (!orderId) return res.status(400).json({ message: "orderId is required" });

    const { apiKey, cloudName } = getCloudinaryConfig();

    const timestamp = Math.floor(Date.now() / 1000);
    // Use a dedicated preset for raw/pdf uploads if you have one.
    // If not, Cloudinary will still accept raw uploads if the account allows it.
    const upload_preset = "photobook_final_pdf";
    const folder = `photobook/orders/${orderId}`;

    // cloudinarySign expects the exact params that Cloudinary will verify.
    // For raw uploads, folder + timestamp (+ upload_preset if provided) is sufficient.
    const signature = cloudinarySign({ folder, timestamp, upload_preset });

    return res.json({ apiKey, cloudName, timestamp, upload_preset, folder, signature });
  });

  app.post("/api/cloudinary/delete", async (req, res) => {
    const { public_id } = (req.body ?? {}) as { public_id?: string };
    if (!public_id) return res.status(400).json({ message: "public_id is required" });

    const { apiKey, cloudName } = getCloudinaryConfig();
    const timestamp = Math.floor(Date.now() / 1000);

    const signature = cloudinarySign({ public_id, timestamp, type: "authenticated" });
    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/authenticated`;

    const r = await fetch(endpoint, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ public_id, api_key: apiKey, timestamp, signature }),
    });

    if (!r.ok) {
      const text = await r.text().catch(() => "");
      return res.status(502).json({ message: "Cloudinary delete failed", details: text });
    }

    return res.json({ ok: true });
  });

  // List all images in an order folder (authenticated resources).
  // Returns only metadata necessary for the client upload tray.
  app.get("/api/cloudinary/list", async (req, res) => {
    const orderId = String((req.query as any)?.orderId ?? "");
    if (!orderId) return res.status(400).json({ message: "orderId is required" });

    const { apiKey, cloudName, apiSecret } = getCloudinaryConfig();
    const prefix = `photobook/orders/${orderId}`;
    const max_results = 200;

    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
    const url = new URL(`https://api.cloudinary.com/v1_1/${cloudName}/resources/image/authenticated`);
    url.searchParams.set("prefix", prefix);
    url.searchParams.set("max_results", String(max_results));
    // We rely on secure_url/public_id; ordering doesn't matter.
    url.searchParams.set("context", "true");

    const r = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });

    if (!r.ok) {
      const text = await r.text().catch(() => "");
      return res.status(502).json({ message: "Cloudinary list failed", details: text });
    }

    const out = (await r.json()) as any;
    const resources = Array.isArray(out?.resources) ? out.resources : [];
    return res.json({ resources });
  });

  return httpServer;
}
