import * as functions from "firebase-functions/v2";
import { Timestamp } from "firebase-admin/firestore";
import { PubSub } from "@google-cloud/pubsub";
import * as admin from "firebase-admin";

export type JobType = {
  worker: string;
  queue: "lyrics" | "song";
  orderId: string;
  status: "pending" | "processing" | "completed" | "failed";
  payload: string;
  errorMessage?: string;
  createdAt?: Timestamp;
  startedAt: Timestamp;
  finishedAt: Timestamp;
  enqueued?: boolean;
};

const pubsub = new PubSub();

export const onJobUpdated = functions.firestore.onDocumentUpdated(
  "jobs/{jobId}",
  async (event) => {
    const after = event.data?.after;
    const before = event.data?.before;

    if (!after || !before) {
      console.log("Missing before or after data. Exiting.");
      return;
    }

    const afterData = after.data() as JobType;
    const beforeData = before.data() as JobType;

    const jobId = event.params.jobId;

    if (!afterData.worker) {
      console.log(`Job ${jobId} has no worker assigned. Skipping processing.`);
      return;
    }

    if (afterData?.enqueued) {
      console.log(`Job ${jobId} is already enqueued. Skipping processing.`);
      return;
    }

    const db = admin.firestore();

    const orderSnapshot = await db
      .collection("orders")
      .doc(afterData.orderId)
      .get();

    if (!orderSnapshot.exists) {
      console.log(`Order ${afterData.orderId} does not exist. Exiting.`);
      return;
    }

    const orderData = orderSnapshot.data();

    if (!orderData) {
      console.log(`Order data for ${afterData.orderId} is undefined. Exiting.`);
      return;
    }

    if (afterData.worker === "musicProcessingWorker") {
      if (
        beforeData.status !== "completed" &&
        afterData.status === "completed"
      ) {
        await pubsub.topic("preview-completed").publishMessage({
          json: {
            orderId: afterData.orderId,
            phone: orderData.owner.phone,
            email: orderData.owner.email,
            previewUrl: `https://www.criarmusica.online/create?s=${afterData.orderId}`,
          },
        });
      }
      return;
    }

    if (afterData.worker === "lyricsProcessingWorker") {
      if (
        beforeData.status !== "completed" &&
        afterData.status === "completed"
      ) {
        await pubsub.topic("lyrics-completed").publishMessage({
          json: {
            phone: orderData.owner.phone,
            email: orderData.owner.email,
            previewUrl: `https://www.criarmusica.online/create?s=${afterData.orderId}`,
          },
        });
      }
      return;
    }
  },
);
