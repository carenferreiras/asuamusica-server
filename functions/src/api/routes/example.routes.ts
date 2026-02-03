import * as express from "express";

import { ExampleController } from "../controllers";

// eslint-disable-next-line new-cap
const exampleRouter = express.Router();

const exampleController = new ExampleController();

exampleRouter.get("/example", exampleController.index);

export default exampleRouter;
