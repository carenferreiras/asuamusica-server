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
  },
  async (request) => {
    const { payload, attempts, jobId } = request.data;
    const payloadParsed = JSON.parse(payload);

    const tagRaw = enhanceTagPrompt(payloadParsed.style, payloadParsed.mood);
    const lyricParsed = JSON.parse(payloadParsed.lyricsText);
    const lyrics = lyricParsed.lyrics;
    const title = lyricParsed.title;

    const lyricRaw = `
${lyrics?.intro ? `[Intro]\n${lyrics?.intro}\n\n` : ""}
${lyrics?.verse1 ? `[Verse]\n${lyrics?.verse1}\n\n` : ""}
${lyrics?.preChorus ? `[Pre-Chorus]\n${lyrics?.preChorus}\n\n` : ""}
${lyrics?.chorus ? `[Chorus]\n${lyrics?.chorus}\n\n` : ""}
${lyrics?.verse2 ? `[Verse]\n${lyrics?.verse2}\n\n` : ""}
${lyrics?.preChorus2 ? `[Pre-Chorus]\n${lyrics?.preChorus2}\n\n` : ""}
${lyrics?.bridge ? `[Bridge]\n${lyrics?.bridge}\n\n` : ""}
${lyrics?.finalChorus ? `[Final Chorus]\n${lyrics?.finalChorus}\n\n` : ""}
${lyrics?.outro ? `[Outro]\n${lyrics?.outro}\n\n` : ""}
`;

    console.log({ payload, attempts, jobId });
    const db = admin.firestore();
    try {
      const response = await SunoApi.generateMusic({
        title: title,
        model: "V5",
        prompt: lyricRaw.trim().replace(/\n/g, "\\n"),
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
