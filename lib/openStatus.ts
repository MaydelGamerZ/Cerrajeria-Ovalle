import { weeklyHours } from "@/data/situations";

export const BUSINESS_TIME_ZONE = "America/Mazatlan";

export type OpenStatus = {
  open: boolean;
  weekday: number;
  message: string;
};

const formatTime = (minutes: number) => {
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours24 < 12 ? "a. m." : "p. m.";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${suffix}`;
};

/** Returns weekday and minutes after midnight in the shop's time zone. */
export function getShopClock(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BUSINESS_TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    get("weekday") ?? "Sun",
  );
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  return { weekday, minutes };
}

export function getOpenStatus(date: Date = new Date()): OpenStatus {
  const { weekday, minutes } = getShopClock(date);
  const today = weeklyHours[weekday];

  if (today && minutes >= today.open && minutes < today.close) {
    return {
      open: true,
      weekday,
      message: `Abierto ahora · cierra a las ${formatTime(today.close)}`,
    };
  }

  if (today && minutes < today.open) {
    return {
      open: false,
      weekday,
      message: `Cerrado · abre hoy a las ${formatTime(today.open)}`,
    };
  }

  for (let offset = 1; offset <= 7; offset++) {
    const day = (weekday + offset) % 7;
    const hours = weeklyHours[day];
    if (hours) {
      const when =
        offset === 1
          ? "mañana"
          : [
              "el domingo",
              "el lunes",
              "el martes",
              "el miércoles",
              "el jueves",
              "el viernes",
              "el sábado",
            ][day];
      return {
        open: false,
        weekday,
        message: `Cerrado · abre ${when} a las ${formatTime(hours.open)}`,
      };
    }
  }

  return { open: false, weekday, message: "Cerrado" };
}
