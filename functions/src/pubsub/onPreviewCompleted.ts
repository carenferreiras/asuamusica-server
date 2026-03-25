/* eslint-disable max-len */
import * as admin from "firebase-admin";
import { onMessagePublished } from "firebase-functions/pubsub";
import { BREVO_API_KEY, ZAP_API_KEY } from "..";
import Brevo from "../services/Brevo";
import Whatsapp from "../services/Whatsapp";

export function generatePreviewMessage(urlPreview: string): string {
  const messages = [
    `Suas prévias ficaram prontas 👀 Acesse o link para conferir: ${urlPreview}`,
    `Olha só... suas prévias já estão disponíveis ✨ Veja aqui: ${urlPreview}`,
    `Acabaram de sair do forno 🔥 Confira suas prévias: ${urlPreview}`,
    `Boas notícias! Suas prévias estão prontas 🎶 Veja agora: ${urlPreview}`,
    `Suas criações ganharam prévias 👀 Dá uma olhada: ${urlPreview}`,
    `As prévias já estão liberadas! 🚀 Confira aqui: ${urlPreview}`,
    `Prontinho! Suas prévias estão te esperando 😄 Veja: ${urlPreview}`,
    `Suas prévias acabaram de ficar prontas ✨ Acesse: ${urlPreview}`,
    `Corre ver! Suas prévias já estão disponíveis 👀 ${urlPreview}`,
    `Já pode conferir suas prévias 🎧 Link: ${urlPreview}`,
    `As prévias da sua criação estão prontas! Veja aqui: ${urlPreview}`,
    `Acabamos de preparar suas prévias 😍 Confira: ${urlPreview}`,
    `Suas prévias já estão no ar 🌟 Acesse: ${urlPreview}`,
    `Algumas prévias especiais foram criadas para você 💫 Veja: ${urlPreview}`,
    `Tá curioso? Suas prévias estão prontas 👀 ${urlPreview}`,
    `Acabamos de liberar suas prévias 🚀 Confira: ${urlPreview}`,
    `Suas prévias ficaram incríveis! Veja aqui: ${urlPreview}`,
    `As prévias do seu pedido já estão disponíveis 🎶 ${urlPreview}`,
    `Seu conteúdo ganhou prévias 👀 Confira: ${urlPreview}`,
    `Suas prévias já estão prontas para serem vistas ✨ ${urlPreview}`,
    `Olha que legal! Suas prévias já saíram 😄 ${urlPreview}`,
    `Pronto! Suas prévias foram geradas 🎧 Confira: ${urlPreview}`,
    `Suas prévias estão disponíveis agora 👀 Veja: ${urlPreview}`,
    `Acabamos de finalizar suas prévias 🚀 ${urlPreview}`,
    `Suas prévias acabaram de chegar! Veja aqui: ${urlPreview}`,
    `Já pode dar uma espiada nas suas prévias 👀 ${urlPreview}`,
    `Prontinho! Suas prévias estão no link abaixo ✨ ${urlPreview}`,
    `Suas prévias ficaram prontas rapidinho 😄 Confira: ${urlPreview}`,
    `As prévias que você pediu já estão disponíveis 🎶 ${urlPreview}`,
    `Acabaram de sair suas prévias 🔥 Veja agora: ${urlPreview}`,
    `Suas prévias foram liberadas! 🚀 Confira: ${urlPreview}`,
    `Hora de conferir suas prévias 👀 ${urlPreview}`,
    `Suas prévias estão prontas para você ver ✨ ${urlPreview}`,
    `Acabamos de gerar suas prévias 🎧 ${urlPreview}`,
    `Suas prévias ficaram prontas! Veja aqui: ${urlPreview}`,
    `Olha suas prévias aqui 👀 ${urlPreview}`,
    `Acabamos de publicar suas prévias 🌟 ${urlPreview}`,
    `Suas prévias foram criadas com sucesso 😄 ${urlPreview}`,
    `Já estão disponíveis suas prévias 🎶 ${urlPreview}`,
    `As prévias da sua criação estão aqui 👀 ${urlPreview}`,
    `Boas notícias! Suas prévias já saíram 🚀 ${urlPreview}`,
    `Suas prévias já podem ser acessadas ✨ ${urlPreview}`,
    `Dá uma olhada nas suas prévias 👀 ${urlPreview}`,
    `Suas prévias acabaram de ser geradas 🎧 ${urlPreview}`,
    `As prévias estão prontinhas 😄 Veja: ${urlPreview}`,
    `Acabamos de liberar suas prévias especiais 🌟 ${urlPreview}`,
    `Suas prévias estão esperando você 👀 ${urlPreview}`,
    `Olha só suas prévias prontas ✨ ${urlPreview}`,
    `Suas prévias já estão no ar 🎶 ${urlPreview}`,
    `Confira agora suas prévias 🚀 ${urlPreview}`,
  ];

  const randomIndex = Math.floor(Math.random() * messages.length);
  return messages[randomIndex];
}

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
      const textMessage = generatePreviewMessage(data.previewUrl);

      await whastapp.sendTransactionalMessage({
        number: `55${data.phone}`,
        text: textMessage,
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
