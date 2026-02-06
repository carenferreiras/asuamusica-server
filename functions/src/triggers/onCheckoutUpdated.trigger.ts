import * as functions from "firebase-functions/v2";
import { Timestamp } from "firebase-admin/firestore";
import { PubSub } from "@google-cloud/pubsub";

export type CheckoutType = {
  amount: number;
  email: string;
  phone: string;
  title: string;

  musicId: string;
  orderId: string;
  paymentStatus: "pending" | "approved" | "cancelled";
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

const pubsub = new PubSub();

export const onCheckoutUpdated = functions.firestore.onDocumentUpdated(
  "checkout_sessions/{checkoutId}",
  async (event) => {
    const after = event.data?.after;
    const before = event.data?.before;
    if (!after || !before) {
      console.log("Missing before or after data. Exiting.");
      return;
    }

    const afterData = after.data() as CheckoutType;
    const beforeData = before.data() as CheckoutType;

    if (
      beforeData.paymentStatus !== "approved" &&
      afterData.paymentStatus === "approved"
    ) {
      await pubsub.topic("new-purchase").publishMessage({
        json: {
          phone: afterData.phone,
          email: afterData.email,
          dashUrl: `https://www.criarmusica.online/dash/${afterData.orderId}`,
          orderId: afterData.orderId,
          amount: Number(afterData.amount).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          }),
        },
      });
    }
  },
);
