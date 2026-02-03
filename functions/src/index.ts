import * as admin from "firebase-admin/app";
import { defineSecret } from "firebase-functions/params";

admin.initializeApp();

export const OPEN_AI_KEY = defineSecret("OPEN_AI_KEY");
export const SUNO_API_KEY = defineSecret("SUNO_API_KEY");
export const BREVO_API_KEY = defineSecret("BREVO_API_KEY");
export const ZAP_API_KEY = defineSecret("ZAP_API_KEY");

exports.trigger = require("./triggers");
exports.task = require("./tasks");
exports.pubsub = require("./pubsub");
