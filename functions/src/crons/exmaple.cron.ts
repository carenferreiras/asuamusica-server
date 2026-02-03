import * as functions from "firebase-functions/v2";

export const exmaple = functions.scheduler.onSchedule(
  "*/15 * * * *",
  (event) => {
    console.log(event);
  },
);
