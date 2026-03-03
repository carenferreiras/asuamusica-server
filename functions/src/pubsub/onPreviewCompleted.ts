/* eslint-disable max-len */
import * as admin from "firebase-admin";
import { onMessagePublished } from "firebase-functions/pubsub";
import { BREVO_API_KEY, ZAP_API_KEY } from "..";
import Brevo from "../services/Brevo";
import Whatsapp from "../services/Whatsapp";

export const onPreviewCompleted = onMessagePublished(
  "preview-completed",
  async (event) => {
    const { message, subscription } = event.data;

    const brevo = new Brevo(BREVO_API_KEY.value());

    const whastapp = new Whatsapp(ZAP_API_KEY.value());

    const data = message.json;
    const orderId = data.orderId as string;

    const PREVIEW_READY_TEMPLATE_ID = 1;

    const db = admin.firestore();
    const orderTracking = await db
      .collection("order_trackings")
      .doc(orderId)
      .get();

    if (orderTracking.exists) {
      await whastapp.sendTransactionalMessage({
        number: `55${data.phone}`,
        text: `Sua prévia ficou pronta 👀
       Acesse o link para conferir: ${data.previewUrl}`,
      });
    }

    const sendTransactionalEmail = brevo.sendTransactionalEmail({
      subject: "Sua prévia está pronta! - Criar Música Online",
      sender: {
        email: "no-reply@criarmusica.online",
        name: "Criar Música Online",
      },
      to: [{ email: data.email }],
      templateId: PREVIEW_READY_TEMPLATE_ID,
      params: {
        URL_STATUS_ORDER: data.previewUrl,
      },
    });

    await Promise.allSettled([sendTransactionalEmail]);
    console.log("Preview completed Pub/Sub triggered", { data, subscription });
  },
);
