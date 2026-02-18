import * as express from "express";
import { WebhookZapController } from "../controllers";

// eslint-disable-next-line new-cap
const exampleRouter = express.Router();

const webhookZapController = new WebhookZapController();

exampleRouter.post("/webhook", webhookZapController.index);

export default exampleRouter;
