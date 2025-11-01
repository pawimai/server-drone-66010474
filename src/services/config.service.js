import { z } from "zod";
import { http } from "../config/axios.js";
import { env } from "../config/env.js";
import { toDroneConfigDTO, toDroneStatusDTO } from "../utils/dto.res.js";

const DroneConfigSchema = z.object({
  drone_id: z.coerce.number(),
  drone_name: z.string(),
  light: z.string(),
  weight: z.coerce.number(),
  country: z.string(),
  condition: z.string(),
  population: z.coerce.number()
});

const ConfigResponseSchema = z.object({
  status: z.literal("ok"),
  headers: z.array(z.string()),
  data: z.array(DroneConfigSchema),
});

export async function getDroneConfigById(
  droneId,
  { selectStatusOnly = false } = {}
) {
  const { data } = await http.get(env.CONFIG_URL);

  const parsed = ConfigResponseSchema.safeParse(data);
  if (!parsed.success) return null;

  const list = parsed.data.data;
  const found = list.find((item) => item.drone_id === droneId);
  if (!found) return null;

  if (selectStatusOnly) {
    return toDroneStatusDTO(found);
  }

  return toDroneConfigDTO(found);
}
