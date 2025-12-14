const dayjs = require("dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");
dayjs.extend(customParseFormat);

// India time helper (just for formatting logs if needed)
const IST_OFFSET_MINUTES = 5 * 60 + 30;

function toIST(date) {
  return dayjs(date).add(IST_OFFSET_MINUTES, "minute");
}

// raw = "17-11-25 M"
function parseDateSession(raw) {
  const [datePart, session] = raw.trim().split(/\s+/);

  let date = dayjs(datePart, "DD-MM-YY", true);
  if (!date.isValid()) {
    throw new Error(`Invalid date in CSV: ${raw}`);
  }

  const yearTwoDigits = Number(datePart.split("-")[2]);
  const fullYear = 2000 + yearTwoDigits;
  date = date.year(fullYear);

  if (session === "M") {
    date = date.hour(9).minute(30).second(0);
  } else if (session === "A") {
    date = date.hour(14).minute(0).second(0);
  } else {
    throw new Error(`Invalid session format: ${raw}`);
  }

  return { dutyDate: date.toDate(), session };
}

// reminder rules
function computeReminderTimes(dutyDate, uploadTime) {
  const duty = dayjs(dutyDate);
  const upload = dayjs(uploadTime);

  const oneHourBefore = duty.subtract(1, "hour");
  const dayBeforeAt6pm = duty
    .subtract(1, "day")
    .hour(18)
    .minute(0)
    .second(0);

  const diffDays = duty.startOf("day").diff(upload.startOf("day"), "day");

  const config = {
    sendInfoNow: true,
    scheduleDayBefore6pm: false,
    scheduleOneHourBefore: false,
    dayBeforeAt6pm: dayBeforeAt6pm.toDate(),
    oneHourBefore: oneHourBefore.toDate(),
  };

  if (duty.isBefore(upload)) {
    return config; // past duty, nothing to schedule
  }

  if (diffDays >= 2) {
    config.scheduleDayBefore6pm = dayBeforeAt6pm.isAfter(upload);
    config.scheduleOneHourBefore = oneHourBefore.isAfter(upload);
  } else if (diffDays === 1) {
    // tomorrow: only one-hour-before
    config.scheduleDayBefore6pm = false;
    config.scheduleOneHourBefore = oneHourBefore.isAfter(upload);
  } else {
    // same day: only one-hour-before if still upcoming
    config.scheduleDayBefore6pm = false;
    config.scheduleOneHourBefore = oneHourBefore.isAfter(upload);
  }

  return config;
}

module.exports = {
  parseDateSession,
  computeReminderTimes,
  toIST,
};
