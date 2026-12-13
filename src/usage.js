import { countdown, formatBars } from "./limit-bars.mjs";

const HOUR = 3600000;

function windowStart(id, reset) {
    if (id === "rolling") return reset - 5 * HOUR;
    if (id === "weekly") return reset - 168 * HOUR;
    // The previous billing month may be shorter than this one.
    const date = new Date(reset);
    const day = date.getUTCDate();
    date.setUTCDate(0);
    date.setUTCDate(Math.min(day, date.getUTCDate()));
    return date.getTime();
}

export function formatMeter(id, label, meter, now, width) {
    const used = Math.round(meter.percent);
    const reset = countdown(meter.resetsAt - now);
    const title = `${label} · ${100 - used}% left`;
    return {
        title: title.length + reset.length < width ? title : label,
        reset,
        ...formatBars(meter.percent, windowStart(id, meter.resetsAt), meter.resetsAt, now, width, meter.limited),
    };
}
