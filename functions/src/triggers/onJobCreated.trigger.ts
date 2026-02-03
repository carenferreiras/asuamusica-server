import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin/functions";
import { Timestamp } from "firebase-admin/firestore";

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

export const onJobCreated = functions.firestore.onDocumentCreated(
  "jobs/{jobId}",
  async (event) => {
    const jobData = event.data?.data() as JobType;
    const jobId = event.params.jobId;

    if (!jobData.worker) {
      console.log(`Job ${jobId} has no worker assigned. Skipping processing.`);
      return;
    }

    if (jobData?.enqueued) {
      console.log(`Job ${jobId} is already enqueued. Skipping processing.`);
      return;
    }

    if (jobData.worker === "musicProcessingWorker") {
      const musicDelivery = admin
        .getFunctions()
        .taskQueue("task-musicDelivery");
      await musicDelivery.enqueue(
        {
          jobId,
          worker: jobData.worker,
          payload: jobData.payload,
        },
        { id: jobId },
      );
      await event.data?.ref.update({ enqueued: true });
      return;
    }

    const jobProcessor = admin.getFunctions().taskQueue("task-jobProcessor");
    await jobProcessor.enqueue(
      {
        worker: jobData.worker,
        payload: jobData.payload,
      },
      { id: jobId },
    );
    await event.data?.ref.update({ enqueued: true });
  },
);
