import {
  SendSmtpEmail,
  TransactionalEmailsApi,
  TransactionalEmailsApiApiKeys,
} from "@getbrevo/brevo";

export default class Brevo {
  private readonly transactionalEmailsApi: TransactionalEmailsApi;

  constructor(apiKey: string) {
    this.transactionalEmailsApi = new TransactionalEmailsApi();
    this.transactionalEmailsApi.setApiKey(
      TransactionalEmailsApiApiKeys.apiKey,
      apiKey,
    );
  }

  public async sendTransactionalEmail(
    payload: SendSmtpEmail,
    idempotencyKey?: string,
  ) {
    return await this.transactionalEmailsApi.sendTransacEmail({
      ...payload,
      headers: {
        charset: "iso-8859-1",
        idempotencyKey: idempotencyKey,
      },
    });
  }
}
