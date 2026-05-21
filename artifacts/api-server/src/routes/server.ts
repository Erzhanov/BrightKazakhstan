import { Router } from "express";

const router = Router();

router.get("/server/stats", (_req, res) => {
  res.json({
    onlinePlayers: Math.floor(Math.random() * 180) + 20,
    maxPlayers: 300,
    serverName: "Bright Kazakhstan CRMP",
    serverIp: "bright-kz.ru",
    serverPort: 7777,
    uptime: 99.8,
    version: "0.3.7-R2",
    map: "Russia",
    mode: "CriminalRPG",
  });
});

export default router;
