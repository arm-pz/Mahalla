import { Router, type IRouter } from "express";
import { getCampaigns } from "../lib/launchgood";
import { getFatihah } from "../lib/quran";

const router: IRouter = Router();

router.get("/campaigns", async (req, res): Promise<void> => {
  const zakatVerified = req.query["zakatVerified"] === "true" ? true : undefined;
  res.json(await getCampaigns(zakatVerified));
});

router.get("/quran/fatihah", async (_req, res): Promise<void> => {
  res.json(await getFatihah());
});

export default router;
