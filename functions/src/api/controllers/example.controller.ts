import { Request, Response } from "express";

export default class ExampleController {
  public async index(req: Request, res: Response) {
    try {
      return res.json(200).json({ status: "success", data: [] });
    } catch (error) {
      return res.status(500).json(null);
    }
  }
}
