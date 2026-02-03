import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin";
import { JobType } from "./onJobCreated.trigger";
import { Timestamp } from "firebase-admin/firestore";

export type OrderType = {
  destinationName: string;
  description: string;
  style: string;
  mood: string;
  vocal: string;
  occasion: string;
  title: string;
  owner: {
    name: string;
    email: string;
  };
  products: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  relationship: string;
  createdAt: Timestamp;
  updateAt: Timestamp;
  musics?:
    | {
        audioUrl: string;
        status: string;
        id: string;
        title: string;
      }[]
    | null;
};

export const onOrderCreated = functions.firestore.onDocumentCreated(
  "orders/{orderId}",
  async (event) => {
    const orderData = event.data?.data();
    const orderId = event.params.orderId;

    const db = admin.firestore();

    await db.collection("jobs").add({
      worker: "lyricsProcessingWorker",
      queue: "lyrics",
      orderId: orderId,
      status: "pending",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      payload: JSON.stringify(orderData),
    } as JobType);
  },
);
