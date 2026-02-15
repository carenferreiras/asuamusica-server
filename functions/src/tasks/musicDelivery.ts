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
      maxAttempts: 1, // executa só uma vez
    },
  },
  async (request) => {
    const { payload, attempts, jobId } = request.data;
    const payloadParsed = JSON.parse(payload);

    const tagRaw = enhanceTagPrompt(payloadParsed.style, payloadParsed.mood);

    const tags = await fetch("http://212.85.2.193/api/generate_tag", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        original_tags: tagRaw,
      }),
    });

    let upsampledTags = tagRaw;
    if (tags.ok) {
      const tagsJson = await tags.json();
      upsampledTags = tagsJson.upsampled_tags;
    }

    const lyrics = payloadParsed.approvedLyrics;
    const title = payloadParsed.title;

    console.log({ payload, attempts, jobId, upsampledTags });
    const db = admin.firestore();
    try {
      const response = await SunoApi.generateMusic({
        title: title,
        model: "V5",
        prompt: lyrics,
        tags: upsampledTags,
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
