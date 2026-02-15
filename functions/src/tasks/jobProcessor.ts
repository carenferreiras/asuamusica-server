/* eslint-disable max-len */
import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin";
import { JobType } from "../triggers/onJobCreated.trigger";
import ChatGPT, {
  enchancePrompt,
  enhancePromptRequestChange,
} from "../services/ChatGPT";

type WorkerParams = {
  payload: string;
  orderId: string;
  jobId: string;
};

const workers = {
  lyricsProcessingWorker: async ({ payload, orderId }: WorkerParams) => {
    const prompt = enchancePrompt(JSON.parse(payload));

    const response = await ChatGPT.generateLyrics(prompt);

    const db = admin.firestore();
    await db.collection("orders").doc(orderId).update({
      gptRequestId: response.responseId,
      lyricsText: response.text,
    });
  },
  musicProcessingWorker: async ({ payload, jobId }: WorkerParams) => {
    console.log({ payload, jobId });
    console.log("Movido para musicDelivery.ts");
  },

  lyricsRequestChangeWorker: async ({ payload, orderId }: WorkerParams) => {
    const db = admin.firestore();
    const orderRef = db.collection("orders").doc(orderId);
    const orderSnapshot = await orderRef.get();

    const previousResponseId = orderSnapshot.get("gptRequestId");
    const lyricsText = orderSnapshot.get("lyricsText");

    const prompt = enhancePromptRequestChange(payload, lyricsText);

    const response = await ChatGPT.generateLyrics(prompt, previousResponseId);

    await db.collection("orders").doc(orderId).update({
      gptRequestId: response.responseId,
      lyricsText: response.text,
    });
  },
};

export const jobProcessor = functions.tasks.onTaskDispatched(
  {
    retryConfig: {
      maxAttempts: 1, // executa só uma vez
    },
  },
  async (request) => {
    const { payload } = request.data;

    const db = admin.firestore();
    const jobReference = db.collection("jobs").doc(request.id);
    const jobSnapshot = await jobReference.get();

    if (!jobSnapshot.exists) {
      console.error(`Job with ID ${request.id} does not exist.`);
      return;
    }

    const jobData = jobSnapshot.data() as JobType;

    if (jobData.status === "completed" || jobData.status === "failed") {
      console.log(`Job with ID ${request.id} has already been processed.`);
      return;
    }

    try {
      await jobReference.update({
        status: "processing",
        startedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      const worker = workers[jobData.worker as keyof typeof workers];

      if (!worker) {
        await jobReference.update({
          status: "failed",
          startedAt: admin.firestore.FieldValue.serverTimestamp(),
          errorMessage: `Worker ${jobData.worker} not found.`,
        });
        throw new Error(`Worker ${jobData.worker} not found.`);
      }

      await worker({
        payload: payload,
        orderId: jobData.orderId,
        jobId: request.id,
      });

      if (jobData.worker === "musicProcessingWorker") return;

      await jobReference.update({
        status: "completed",
        finishedAt: admin.firestore.FieldValue.serverTimestamp(),
        enqueued: false,
      });
    } catch (error) {
      console.log("Error processing job:", error);
      await jobReference.update({
        status: "failed",
        finishedAt: admin.firestore.FieldValue.serverTimestamp(),
        errorMessage: (error as Error).message,
      });
    }
  },
);
