import * as functions from "firebase-functions/v2";

exports.example = functions.https.onCall(async (data, ctx) => {
  console.log(data, ctx);
});
