export const isStaffOnly = true;
export const STAFF_BASE = "";

export const staffPath = (path = "") => {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized;
};
