import { Router } from "express";
import createError from "http-errors";
import { getDroneConfigById } from "../services/config.service.js";

const router = Router();

//  GET /configs/:droneId
router.get("/configs/:droneId", async (req, res, next) => {
  try {
    const id = Number(req.params.droneId);
    if (!Number.isInteger(id))
      throw createError(400, "droneId must be an integer");

    const cfg = await getDroneConfigById(id);
    if (!cfg) throw createError(404, "Drone config not found");

    res.json(cfg);
  } catch (err) {
    next(err);
  }
});

//  GET /status/:droneId
router.get("/status/:droneId", async (req, res, next) => {
  try {
    const id = Number(req.params.droneId);
    if (!Number.isInteger(id))
      throw createError(400, "droneId must be an integer");

    const statusDTO = await getDroneConfigById(id, { selectStatusOnly: true });
    if (!statusDTO) throw createError(404, "Drone status not found");

    res.json(statusDTO);
  } catch (err) {
    next(err);
  }
});

export default router;
