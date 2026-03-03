/* eslint-disable max-len */
import { Request, Response } from "express";
import Whatsapp from "../../services/Whatsapp";
import { ZAP_API_KEY } from "../..";
import * as admin from "firebase-admin";

export default class WebhookZapController {
  public async index(req: Request, res: Response) {
    try {
      const body = req.body;

      console.log("Received webhook:", JSON.stringify(body));

      const { data, instance } = body;

      const conversation = data?.message?.conversation;
      const from = data?.key?.remoteJid;
      const fromMe = data?.key?.fromMe;

      if (!fromMe) {
        const match = conversation.match(/pedido:\s*([A-Za-z0-9]+)/)?.[1];
        const orderId = match ? match.trim() : "1";

        console.log(
          "Received webhook for order ID:",
          orderId,
          "from:",
          from,
          "instace:",
          instance,
        );
        const db = admin.firestore();
        const orderSnapshot = await db.collection("orders").doc(orderId).get();
        const zap = new Whatsapp(ZAP_API_KEY.value());

        if (!orderSnapshot.exists) {
          console.error("Order not found for ID:", orderId);

          await zap.sendTransactionalMessage({
            number: "5524999857188",
            text: `Received webhook for unknown order ID: ${orderId} from ${from} in instance ${instance}. Message: ${conversation}`,
          });

          return res.json(200).json({ status: "success", data: [] });
        }

        // 5524999857188@s.whatsapp.net
        const phone = from.replace("@s.whatsapp.net", "");

        const makeUrl = `https://www.criarmusica.online/create?s=${orderId}`;

        const message = `Olá! Recebemos seu pedido. Você pode acompanhar o status do seu pedido aqui: ${makeUrl}`;

        if (orderId) {
          await db.collection("order_trackings").doc(orderId).set({
            orderId: orderId,
            number: phone.trim(),
            createdAt: new Date(),
          });
        }

        await zap.sendTransactionalMessage({
          number: phone.trim(),
          text: message,
        });
      }

      return res.json(200).json({ status: "success", data: [] });
    } catch (error) {
      console.error("Error processing webhook:", error);
      return res
        .status(500)
        .json({ status: "error", message: "Internal server error" });
    }
  }
}
