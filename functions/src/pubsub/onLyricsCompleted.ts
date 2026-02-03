/* eslint-disable max-len */
import { onMessagePublished } from "firebase-functions/pubsub";
import { BREVO_API_KEY, ZAP_API_KEY } from "..";
import Brevo from "../services/Brevo";
import Whatsapp from "../services/Whatsapp";

export const onLyricsCompleted = onMessagePublished(
  "lyrics-completed",
  async (event) => {
    const { message, subscription } = event.data;

    const brevo = new Brevo(BREVO_API_KEY.value());
    const whastapp = new Whatsapp(ZAP_API_KEY.value());

    const data = message.json;

    const PREVIEW_READY_TEMPLATE_ID = 3;

    const sendMessageText = whastapp.sendTransactionalMessage({
      number: `55${data.phone}`,
      text: `Prontinho! 🚀
        Sua letra já está disponível. acesse: ${data.previewUrl}`,
    });

    const sendTransactionalEmail = brevo.sendTransactionalEmail({
      subject: "Sua letra está pronta! - Criar Música Online",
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

    await Promise.allSettled([sendTransactionalEmail, sendMessageText]);

    console.log("Lyrics Preview completed Pub/Sub triggered", {
      data,
      subscription,
    });
  },
);
