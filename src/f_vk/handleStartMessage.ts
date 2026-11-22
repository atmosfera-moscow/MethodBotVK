import path = require("path");
import VKIO = require("vk-io");

const {API} = VKIO;

type APIType = InstanceType<typeof API>;

import messageFunctions = require("./messageFunctions");

const {addStartButtons, sendMessage, deleteMessage} = messageFunctions;

const keyboard = addStartButtons(new VKIO.KeyboardBuilder()).inline();

const currentFile = path.basename(__filename);

const handleStartMessage = async (api: APIType, peerId: number, lastMarkupMessage: number | undefined) => {
    await deleteMessage(api, peerId, lastMarkupMessage, currentFile);
    const message = `Привет!
Я методический бот педагогического отряда "Атмосфера".
Я помогу тебе найти необходимую информацию.
Выбери с помощью кнопок подходящую категорию.

Предупреждение: ВК ограничивает использование отправки, редактирования и удаления сообщения, поэтому слишком частое использование бота может привести к тому, что он перестанет отвечать. Если такое произошло, подождите некоторое время, потом вернитесь к нему. Также ВК сам по себе может провисать и долго реагировать. В случае чего можно обратиться в IT-отдел.`;
    return await sendMessage(api, peerId, message, currentFile, keyboard);
}

export = {handleStartMessage};