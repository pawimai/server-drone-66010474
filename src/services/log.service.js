import { http } from "../config/axios.js";
import { env } from "../config/env.js";
import { toLogItemDTO } from "../utils/dto.res.js";
import createError from "http-errors";

export async function listDroneLogs({ droneId, page = 1, perPage = 12 }) {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
    filter: `drone_id = ${droneId}`,
    sort: "-created",
  });

  const { data } = await http.get(`${env.LOG_URL}?${params.toString()}`, {
    headers: { Authorization: `Bearer ${env.LOG_API_TOKEN}` },
  });

  const items = Array.isArray(data?.items) ? data.items : [];
  return items.map(toLogItemDTO);
}

export async function createDroneLog(payload) {
  const body = {
    drone_id: payload.drone_id,
    drone_name: payload.drone_name,
    country: payload.country,
    celsius: payload.celsius,
  };

  try {
    const { data } = await http.post(env.LOG_URL, body, {
      headers: {
        Authorization: `Bearer ${env.LOG_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    return {
      drone_id: data?.drone_id,
      drone_name: data?.drone_name,
      created: data?.created,
      country: data?.country,
      celsius: data?.celsius,
    };
  } catch (err) {
    throw createError(
      502,
      `Failed to create log: ${err.response?.data?.message || err.message}`
    );
  }
}
