/** Dates in the admin are always shown in Vietnam time (the server runs in UTC). */
const TZ = "Asia/Ho_Chi_Minh";

export const fmtDate = (d: string) => new Date(d).toLocaleDateString("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
export const fmtDateTime = (d: string) => new Date(d).toLocaleString("vi-VN", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });
export const currentHour = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(new Date()));
