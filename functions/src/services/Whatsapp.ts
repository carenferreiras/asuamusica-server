type SendMessagePayload = {
  number: string;
  text: string;
};

export default class Whatsapp {
  constructor(private readonly apiKey: string) {}

  public async sendTransactionalMessage(payload: SendMessagePayload) {
    const _INSTANCE = "criarmusica";
    const response = await fetch(
      `https://n8n-evolution-api.b4xlpo.easypanel.host/message/sendText/${_INSTANCE}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apiKey": this.apiKey,
        },
        body: JSON.stringify({ ...payload }),
      },
    );

    return await response.json();
  }
}
