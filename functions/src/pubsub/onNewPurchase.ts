import { onMessagePublished } from "firebase-functions/pubsub";
import Brevo from "../services/Brevo";
import { BREVO_API_KEY, ZAP_API_KEY } from "..";
import Whatsapp from "../services/Whatsapp";
import * as admin from "firebase-admin";

export const onNewPurchase = onMessagePublished(
  "new-purchase",
  async (event) => {
    const { message } = event.data;

    const brevo = new Brevo(BREVO_API_KEY.value());
    const whastapp = new Whatsapp(ZAP_API_KEY.value());

    const data = message.json;
    const orderId = data.orderId as string;

    const PURCHASE_SUCCESS_TEMPLATE_ID = 2;

    const db = admin.firestore();
    const orderTracking = await db
      .collection("order_trackings")
      .doc(orderId)
      .get();

    console.log(
      "New purchase data received:",
      `      
Seu pagamento foi processado com sucesso!
Sua música já está disponível para você acessar e compartilhar.

Acesse o link e compartilhe pelo seu player personalizado: ${data.dashUrl}

Obrigado pela confiança!

Equipe Criar Música Online
`,
    );

    const sendMeMessageText = whastapp.sendTransactionalMessage({
      number: "5524999857188",
      text: `Nova venda realizada! 
      
      Valor: ${data.amount}
      Email: ${data.email}
      ID do pedido: ${orderId}
      Link: ${data.dashUrl}
      Player: https://www.criarmusica.online/player/${orderId}`,
    });

    if (orderTracking.exists) {
      await whastapp.sendTransactionalMessage({
        number: `55${data.phone}`,
        text: `
      Seu pagamento foi processado com sucesso!
      Sua música já está disponível para você acessar e compartilhar.
      Obrigado pela confiança!
 
      Acesse o link: ${data.dashUrl}
      Link do player personalizado: https://www.criarmusica.online/player/${orderId}

      Siga nosso instagram: https://www.instagram.com/criarmusicaonlineofc/
      `,
      });
    }

    const sendTransactionalEmail = brevo.sendTransactionalEmail({
      subject: "Sua música foi liberada! - Criar Música Online",
      sender: {
        email: "no-reply@criarmusica.online",
        name: "Criar Música Online",
      },
      to: [{ email: data.email }],
      templateId: PURCHASE_SUCCESS_TEMPLATE_ID,
      params: {
        MUSIC_ACCESS_URL: data.dashUrl,
        ORDER_DATE: new Date().getFullYear().toString(),
        ORDER_ID: data.orderId.substring(0, 8).toUpperCase(),
        ORDER_AMOUNT: data.amount,
      },
    });

    const [email, zap] = await Promise.allSettled([
      sendTransactionalEmail,
      sendMeMessageText,
    ]);

    console.log("Brevo email status:", email.status);
    console.log("Whatsapp message status:", zap.status);
    // console.log("Whatsapp me message status:", me.status);

    console.log("Purchase completed Pub/Sub triggered");
  },
);
