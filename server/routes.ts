import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Posture Coach API routes
  // Note: This app runs 100% locally in the browser for privacy
  // The server mainly serves static files
  
  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", message: "Posture Coach is running" });
  });

  return httpServer;
}
