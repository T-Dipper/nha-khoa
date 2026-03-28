export const isStaffOnly = process.env.REACT_APP_MODE === "staff";
export const STAFF_BASE = isStaffOnly ? "" : "/staff";

export const staffPath = (path = "") => {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${STAFF_BASE}${normalized}`;
};
