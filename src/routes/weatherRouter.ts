import { Router, Request, Response } from "express";
import {
  getCitiesAnalytics,
  getCityAnalytics,
} from "../services/weatherService";

const router = Router();

router.post(
  "/cities",
  async (req: Request, res: Response) => {
    try {
      const { cities } = req.body;

      if (!cities || !cities.length) {
        return res.status(400).json({
          message: "Cities are required",
        });
      }

      const data =
        await getCitiesAnalytics(cities);

      return res.json(data);
    } catch (error) {
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  }
);

router.get(
  "/city/:name",
  async (req: Request, res: Response) => {
    try {
      const data =
        await getCityAnalytics(
          req.params.name as string
        );

      return res.json(data);
    } catch (error) {
      return res.status(500).json({
        message: "Internal Server Error",
      });
    }
  }
);

export default router;