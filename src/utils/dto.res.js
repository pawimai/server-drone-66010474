export function toDroneConfigDTO(raw) {
  return {
    drone_id: raw?.drone_id,
    drone_name: raw?.drone_name,
    light: raw?.light,
    country: raw?.country,
    weight: raw?.weight
  };
}

export function toDroneStatusDTO(raw) {
  return typeof raw?.condition === 'string' ? { condition: raw.condition } : null;
}

export function toLogItemDTO(raw) {
  return {
    drone_id: raw?.drone_id,
    drone_name: raw?.drone_name,
    created: raw?.created,
    country: raw?.country,
    celsius: raw?.celsius
  };
}