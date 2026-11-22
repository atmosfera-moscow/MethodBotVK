import express = require("express");
import type { Request, Response } from "express";
import bodyParser = require("body-parser");
import VKIO = require("vk-io");

const { urlencoded } = bodyParser;
const { API } = VKIO;

import config = require("../config");
import hsm = require("./f_vk/handleStartMessage");
import hcd = require("./f_vk/handleCallbackData");
import postgres = require("./f_db/dbConnection");
import postgresQueries = require("./f_db/queries");

const { Port, Conf, VKBotToken, Address } = config;
const { handleStartMessage } = hsm;
const { handleCallbackData } = hcd;
const { createDBPool } = postgres;
const { getLastMarkupMessage, saveLastMarkupMessage } = postgresQueries;

const app = express();
const api = new API({ token: VKBotToken });

app.use(urlencoded({ extended: true }));
app.use(express.json());

app.post(Address, async (req: Request, res: Response) => {
  try {
    console.log("here");
    const { body } = req;
    switch (body.type) {
      case "confirmation":
        res.end(Conf);
        return;
      case "message_new":
        if (
          body.object.message.peer_id < 2000000000 &&
          body.object.message.text === "/start"
        ) {
          const pool = await createDBPool();
          console.log(
            `index.ts - /method_bot - Получено сообщение: ${body.object.message.text}`
          );
          const peerID = body.object.message.peer_id;
          const lastMarkupMessage = await getLastMarkupMessage(pool, peerID);
          const msgID = await handleStartMessage(
            api,
            body.object.message.peer_id,
            lastMarkupMessage
          );
          if (msgID && typeof msgID === "number") {
            await saveLastMarkupMessage(pool, peerID, msgID);
          }
          pool?.end();
        }
        break;
      case "message_event":
        const pool = await createDBPool();
        const obj = body.object;
        const peerID = obj.peer_id;
        console.log(`index.ts - /method_bot - Получен callback:`, obj.payload);
        const lastMarkupMessage = await getLastMarkupMessage(pool, peerID);
        const msgID = await handleCallbackData(
          api,
          peerID,
          obj.payload,
          lastMarkupMessage
        );
        if (msgID && typeof msgID === "number") {
          await saveLastMarkupMessage(pool, peerID, msgID);
        }
        pool?.end();
        break;
    }
    res.end("ok");
  } catch (e) {
    console.log(`Ошибка в index.ts - /method_bot:`, e);
    res.end("ok");
  }
});

app.listen(Port, () => console.log(`Running on port ${Port}`));
