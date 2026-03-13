/* eslint-disable max-len */

import { SUNO_API_KEY } from "..";

/* eslint-disable indent */
type GeneratePayload = {
  title: string;
  prompt: string;
  tags: string;
  vocalGender: "f" | "m";
  model: string;
};

export type GetMusicStatusResponse = {
  id: string;
  title: string;
  image_url: string;
  lyric: string;
  audio_url: string;
  video_url: string;
  created_at: string;
  model_name: string;
  status: string;
  gpt_description_prompt: string;
  prompt: string;
  type: string;
  tags: string;
  duration: number;
};

export const enhanceTagPrompt = (style: string, mood: string) => {
  switch (`${style}-${mood}`) {
    /* =======================
     SERTANEJO
  ======================= */
    case "sertanejo-romantico":
      return "Crie uma música sertanejo romântico brasileiro, com voz marcante e emocional, melodia envolvente, refrão forte e letra sobre amor, saudade e conexão profunda.";

    case "sertanejo-feliz":
      return "Crie uma música sertanejo feliz, animada e alto-astral, com voz leve, ritmo contagiante, letra sobre celebração, amor correspondido e bons momentos.";

    case "sertanejo-relaxante":
      return "Crie uma música sertanejo relaxante, com melodia suave, voz acolhedora, ritmo calmo e letra leve sobre paz, amor tranquilo e simplicidade.";

    case "sertanejo-epico":
      return "Crie uma música sertanejo épico, com interpretação intensa, crescimento emocional, refrão poderoso e letra sobre superação, jornada e conquistas.";

    case "sertanejo-triste":
      return "Crie uma música sertanejo triste, com voz carregada de emoção, melodia lenta, letra sobre término, saudade e amor não correspondido.";
    /* =======================
     MPB
  ======================= */
    case "mpb-romantico":
      return "Crie uma música MPB romântica brasileira, com melodia suave e envolvente, voz emotiva e letra poética sobre amor, paixão e conexão profunda.";

    case "mpb-feliz":
      return "Crie uma música MPB feliz, leve e vibrante, com ritmo contagiante, voz alegre e letra sobre celebração, amor correspondido e momentos felizes.";

    case "mpb-relaxante":
      return "Crie uma música MPB relaxante, com melodia suave, voz acolhedora, ritmo calmo e letra leve sobre paz, amor tranquilo e simplicidade.";

    case "mpb-epico":
      return "Crie uma música MPB épico, com interpretação intensa, crescimento emocional, refrão poderoso e letra sobre superação, jornada e conquistas.";

    case "mpb-triste":
      return "Crie uma música MPB triste, com voz carregada de emoção, melodia lenta, letra sobre término, saudade e amor não correspondido.";

    /* =======================
     SAMBA
  ======================= */
    case "samba-romantico":
      return "Crie uma música samba romântica brasileira, com ritmo envolvente, voz emotiva e letra apaixonada sobre amor, saudade e conexão profunda.";

    case "samba-feliz":
      return "Crie uma música samba feliz, animada e vibrante, com ritmo contagiante, voz alegre e letra sobre celebração, amor correspondido e momentos felizes.";

    case "samba-relaxante":
      return "Crie uma música samba relaxante, com melodia suave, voz acolhedora, ritmo calmo e letra leve sobre paz, amor tranquilo e simplicidade.";

    case "samba-epico":
      return "Crie uma música samba épico, com interpretação intensa, crescimento emocional, refrão poderoso e letra sobre superação, jornada e conquistas.";

    case "samba-triste":
      return "Crie uma música samba triste, com voz carregada de emoção, melodia lenta, letra sobre término, saudade e amor não correspondido.";
    /* =======================
     ACÚSTICO
  ======================= */
    case "acoustic-romantico":
      return "Crie uma música acústica romântica, intimista, com violão suave, voz próxima e letra sincera sobre amor e sentimentos profundos.";

    case "acoustic-feliz":
      return "Crie uma música acústica feliz, leve e aconchegante, com voz calorosa, melodia simples e letra positiva e inspiradora.";

    case "acoustic-relaxante":
      return "Crie uma música acústica relaxante, minimalista, com ritmo calmo, voz suave e clima de conforto e tranquilidade.";

    case "acoustic-epico":
      return "Crie uma música acústica épica, começando suave e crescendo emocionalmente, com letra inspiradora e interpretação intensa.";

    case "acoustic-triste":
      return "Crie uma música acústica triste, melancólica e sensível, com voz emotiva, violão delicado e letra introspectiva.";

    /* =======================
     PAGODE
  ======================= */
    case "pagode-romantico":
      return "Crie uma música pagode romântico, com swing envolvente, voz quente, letra apaixonada e refrão marcante para momentos especiais.";

    case "pagode-feliz":
      return "Crie uma música pagode feliz, animada e contagiante, com groove leve, clima de roda de amigos e letra alto-astral.";

    case "pagode-relaxante":
      return "Crie uma música pagode relaxante, com balanço suave, voz tranquila e letra leve sobre paz e amor.";

    case "pagode-epico":
      return "Crie uma música pagode épico, emocionalmente crescente, com letra inspiradora e refrão forte e marcante.";

    case "pagode-triste":
      return "Crie uma música pagode triste, com interpretação profunda, melodia melancólica e letra sobre saudade e despedida.";

    /* =======================
     POP
  ======================= */
    case "pop-romantico":
      return "Crie uma música pop romântica moderna, com melodia chiclete, voz emocional e letra sobre amor e conexão intensa.";

    case "pop-feliz":
      return "Crie uma música pop feliz, vibrante e energética, com refrão marcante, letra positiva e clima de celebração.";

    case "pop-relaxante":
      return "Crie uma música pop relaxante, suave e atmosférica, com voz calma e letra aconchegante.";

    case "pop-epico":
      return "Crie uma música pop épico, com produção grandiosa, emoção crescente e refrão poderoso e inspirador.";

    case "pop-triste":
      return "Crie uma música pop triste, emocional e sensível, com letra introspectiva e melodia melancólica.";

    /* =======================
     ROCK
  ======================= */
    case "rock-romantico":
      return "Crie uma música rock romântica, com guitarras expressivas, voz intensa e letra apaixonada e profunda.";

    case "rock-feliz":
      return "Crie uma música rock feliz, energética e positiva, com riffs animados e clima de liberdade.";

    case "rock-relaxante":
      return "Crie uma música rock relaxante, com guitarras limpas, ritmo moderado e atmosfera introspectiva.";

    case "rock-epico":
      return "Crie uma música rock épico, com riffs grandiosos, bateria marcante e letra sobre superação e conquista.";

    case "rock-triste":
      return "Crie uma música rock triste, com melodia melancólica, voz emotiva e letra profunda e introspectiva.";

    /* =======================
     RAP / HIP-HOP
  ======================= */
    case "rap-romantico":
      return "Crie uma música rap romântica, com flow suave, beat emocional e letra sincera sobre amor e conexão.";

    case "rap-feliz":
      return "Crie uma música rap feliz, com flow leve, beat positivo e letra sobre conquistas e autoestima.";

    case "rap-relaxante":
      return "Crie uma música rap relaxante, com beat chill, flow tranquilo e letra reflexiva.";

    case "rap-epico":
      return "Crie uma música rap épico, com flow intenso, letra inspiradora e clima de vitória e superação.";

    case "rap-triste":
      return "Crie uma música rap triste, com beat melancólico, flow contido e letra profunda e emocional.";

    /* =======================
     RNB
  ======================= */
    case "rnb-romantico":
      return "Crie uma música RnB romântica, com batida suave, voz aveludada e letra íntima e apaixonada.";

    case "rnb-feliz":
      return "Crie uma música RnB feliz, leve e envolvente, com groove suave e letra positiva.";

    case "rnb-relaxante":
      return "Crie uma música RnB relaxante, atmosférica, com voz suave e clima noturno e acolhedor.";

    case "rnb-epico":
      return "Crie uma música RnB épico, emocionalmente crescente, com interpretação intensa e letra inspiradora.";

    case "rnb-triste":
      return "Crie uma música RnB triste, profunda e sensível, com letra introspectiva e emoção contida.";
    /* ====== GOSPEL */
    case "gospel-romantico":
      return "Crie uma música gospel romântica brasileira, com melodia suave e inspiradora, voz emotiva e cheia de fé, letra sobre amor abençoado por Deus, propósito, cuidado, entrega e um relacionamento conduzido pela vontade do Senhor.";

    case "gospel-feliz":
      return "Crie uma música gospel romântica brasileira, com melodia suave e inspiradora, voz emotiva e cheia de fé, letra sobre amor abençoado por Deus, propósito, cuidado, entrega e um relacionamento conduzido pela vontade do Senhor.";

    case "gospel-relaxante":
      return "Crie uma música gospel relaxante, com harmonia leve, ritmo calmo, voz suave e letra que transmita paz, descanso espiritual e confiança em Deus.";

    case "gospel-epico":
      return "Crie uma música gospel épico, com crescimento emocional, atmosfera grandiosa, voz potente e letra sobre vitória, milagres, superação e fé inabalável.";

    case "gospel-triste":
      return "Crie uma música gospel triste e reflexiva, com melodia sensível, voz profunda e letra sobre dor, oração, esperança e confiança em Deus nos momentos difíceis.";
    /* ====== FORRO */
    case "forro-romantico":
      return "Crie uma música forró romântico brasileiro, com sanfona marcante, ritmo envolvente, voz emotiva e letra apaixonada sobre amor, saudade e desejo, style-Romance-Desapegado-Japinha-Conde";

    case "forro-feliz":
      return "Crie uma música forró feliz, animada e dançante, com sanfona alegre, ritmo contagiante, voz carismática e letra sobre festa, amor leve e alegria.";

    case "forro-relaxante":
      return "Crie uma música forró relaxante, com ritmo mais suave, sanfona delicada, voz acolhedora e letra leve sobre paz, carinho e simplicidade.";

    case "forro-epico":
      return "Crie uma música forró épico, com arranjo grandioso, sanfona expressiva, crescimento emocional e letra sobre superação, histórias marcantes e orgulho nordestino.";

    case "forro-triste":
      return "Crie uma música forró triste, com melodia melancólica, sanfona chorada, voz carregada de emoção e letra sobre despedida, saudade e amor perdido.";
    /* ====== FUNK */
    case "funk-romantico":
      return "Crie um funk brasileiro romântico atual (estética 2024–2026), estilo funk melody moderno, com beat limpo, grave marcante e BPM entre 130–150. Synths emotivos e atmosfera envolvente. Letra sobre amor real, conexão, saudade e relacionamento, com linguagem atual e refrão forte e viral.";

    case "funk-feliz":
      return "Crie um funk brasileiro atual e animado, estilo baile moderno, com batida forte, groove dançante e BPM entre 145–160. Energia de festa, vibe alto astral e refrão chiclete com linguagem popular de hoje. Letra sobre curtição, amigos, rolê e momentos felizes.";

    case "funk-relaxante":
      return "Crie um funk brasileiro atual mais leve e suave, com beat minimalista, grave controlado e synths ambientes. Flow melódico e voz suave. Letra simples e moderna sobre momentos tranquilos, carinho, romance leve e conexão, com refrão fácil e envolvente.";

    case "funk-epico":
      return "Crie um funk brasileiro atual e impactante, inspirado no mandelão e bruxaria, com beat pesado, graves intensos e construção crescente. Atmosfera imersiva e moderna. Letra sobre conquista, superação e vitória, com refrão forte e marcante.";

    case "funk-triste":
      return "Crie um funk brasileiro triste e atual (estética 2024–2026), estilo funk melody emocional, com beat mais lento (130–145 BPM), graves profundos e synths melancólicos. Voz carregada de emoção e interpretação intensa. Letra sobre saudade, término, distância e sentimentos não resolvidos, com linguagem moderna e refrão marcante e fácil de se identificar.";
    /* =======================
     DEFAULT
  ======================= */
    default:
      return `Crie um  ${style} ${mood}`;
  }
};

export default class SunoApi {
  static baseURL = "https://api.sunoapi.org/api/v1";

  static async generateTags(originalTags: string) {
    const response = await fetch(`${this.baseURL}/generate_tag`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        original_tags: originalTags,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to generate tags");
    }

    return await response.json();
  }
  static async generateMusic({
    title,
    prompt,
    tags,
    vocalGender,
    model,
  }: GeneratePayload) {
    // const payloadFallback = {
    //   prompt,
    //   tags,
    //   "vocal_gender": vocalGender,
    //   "model": "chirp-crow",
    //   "webhook": {
    //     "url": "https://songer.vercel.app/api/webhook/song",
    //   },
    // };

    // Tenta primeiro com a API principal
    try {
      const response = await fetch(`${this.baseURL}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${SUNO_API_KEY.value()}`,
        },
        body: JSON.stringify({
          customMode: true,
          instrumental: false,
          model: model,
          callBackUrl: "https://songer.vercel.app/api/webhook/song",
          prompt,
          title,
          style: tags,
          negativeTags: vocalGender == "f" ? "male voice" : "female voice",
          vocalGender: vocalGender,
        }),
      });

      if (!response.ok) {
        throw new Error(`Primary API failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.log("Primary API failed, trying fallback API...", error);
    }
  }

  static async getMusicStatus(ids: string): Promise<GetMusicStatusResponse[]> {
    const response = await fetch(`${this.baseURL}/get?ids=${ids}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get music status for IDs: ${ids}`);
    }

    return await response.json();
  }
}
