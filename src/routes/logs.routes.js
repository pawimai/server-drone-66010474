import { Router } from "express";
import createError from "http-errors";
import { z } from "zod";
import { listDroneLogs, createDroneLog } from "../services/log.service.js";

const router = Router();

const CreateLogSchema = z.object({
  drone_id: z.coerce.number(),
  drone_name: z.string(),
  country: z.string(),
  celsius: z.coerce.number(),
});

//  GET /logs/:droneId
//  Query: page, perPage
router.get("/logs/:droneId", async (req, res, next) => {
  try {
    const droneId = Number(req.params.droneId);
    if (!Number.isInteger(droneId))
      throw createError(400, "droneId must be an integer");

    const page = Number(req.query.page ?? 1);
    const perPage = Number(req.query.perPage ?? 12);
    if (page < 1 || perPage < 1)
      throw createError(400, "page/perPage must be positive integers");

    const items = await listDroneLogs({ droneId, page, perPage });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

//  POST /logs
//   payload: { drone_id, drone_name, country, celsius }
router.post("/logs", async (req, res, next) => {
  try {
    const parsed = CreateLogSchema.safeParse(req.body);
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", ");
      throw createError(400, `Invalid body - ${msg}`);
    }
    const record = await createDroneLog(parsed.data);
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
});

export default router;
