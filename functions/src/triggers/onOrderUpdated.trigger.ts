import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin";
import { Timestamp } from "firebase-admin/firestore";

export type OrderType = {
  destinationName: string;
  description: string;
  style: string;
  mood: string;
  vocal: string;
  occasion: string;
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
        audio_url: string;
        status: string;
        id: string;
        title: string;
      }[]
    | null;
};

export const onOrderUpdated = functions.firestore.onDocumentUpdated(
  "orders/{orderId}",
  async (event) => {
    const afterOrder = event.data?.after.data() as OrderType;
    const beforeOrder = event.data?.before.data() as OrderType;
    const orderId = event.params.orderId;

    const db = admin.firestore();
    const storage = admin.storage();
    const bucket = storage.bucket();

    // Verificar se músicas foram adicionadas ou atualizadas
    const beforeMusics = beforeOrder?.musics || [];
    const afterMusics = afterOrder?.musics || [];

    // Se não há músicas novas, retornar
    if (afterMusics.length === 0) {
      return;
    }

    // Processar cada música
    for (const music of afterMusics) {
      // Verificar se essa música já foi processada anteriormente
      const alreadyProcessed = beforeMusics.some(
        (m) => m.id === music.id && m.audio_url === music.audio_url,
      );

      if (alreadyProcessed || !music.audio_url) {
        continue;
      }

      try {
        // Fazer download do arquivo .mp3
        const response = await fetch(music.audio_url);

        if (!response.ok) {
          console.error(`Failed to download music ${music.id}`);
          continue;
        }

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Definir o caminho no Storage: {orderId}/{musicId}.mp3
        const filePath = `${orderId}/${music.id}.mp3`;
        const file = bucket.file(filePath);

        // Upload do arquivo para o Storage
        await file.save(buffer, {
          metadata: {
            contentType: "audio/mpeg",
            metadata: {
              orderId: orderId,
              musicId: music.id,
              title: music.title,
              originalUrl: music.audio_url,
            },
          },
        });

        // Tornar o arquivo público (opcional)
        await file.makePublic();

        // Obter URL pública do arquivo
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

        console.log(`Music ${music.id} uploaded to ${publicUrl}`);

        // Opcional: Atualizar o documento com a nova URL do Storage
        const updatedMusics = afterMusics.map((m) =>
          m.id === music.id ? { ...m, audio_url: publicUrl } : m,
        );

        await db.collection("orders").doc(orderId).update({
          musics: updatedMusics,
        });
      } catch (error) {
        console.error(`Error uploading music ${music.id}:`, error);
      }
    }
  },
);
