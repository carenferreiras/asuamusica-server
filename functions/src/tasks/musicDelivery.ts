/* eslint-disable @typescript-eslint/no-explicit-any */
import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin";
import SunoApi, { enhanceTagPrompt } from "../services/SunoApi";

export const musicDelivery = functions.tasks.onTaskDispatched(
  {
    concurrency: 10,
    rateLimits: {
      maxDispatchesPerSecond: 2,
    },
    timeoutSeconds: 300,
    retryConfig: {
      maxAttempts: 3, // executa só uma vez
    },
  },
  async (request) => {
    const { payload, attempts, jobId } = request.data;
    const payloadParsed = JSON.parse(payload);

    const tagRaw = enhanceTagPrompt(payloadParsed.style, payloadParsed.mood);

    const lyrics = payloadParsed.approvedLyrics;
    const title = payloadParsed.title;

    console.log({ payload, attempts, jobId });
    const db = admin.firestore();
    try {
      const response = await SunoApi.generateMusic({
        title: title,
        model: "V5",
        prompt: lyrics,
        tags: tagRaw,
        vocalGender: payloadParsed.vocal,
      });

      await db
        .collection("jobs")
        .doc(jobId)
        .update({
          taskId: response?.data?.taskId ?? null,
        });
    } catch (err) {
      console.log("Music generation failed");
      await db
        .collection("jobs")
        .doc(jobId)
        .update({
          taskId: null,
          status: "failed",
          errorMessage:
            err instanceof Error ? err.message : "music delivery failed",
        });
    }
  },
);
