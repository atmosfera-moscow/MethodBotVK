import VKIO = require("vk-io");

import fs = require("fs");
import path = require("path");

const {API} = VKIO;

type APIType = InstanceType<typeof API>;
type KeyboardType = InstanceType<typeof VKIO.KeyboardBuilder>;

import utilsClasses = require("../utils/classes");
import utilsFunctions = require("../utils/functions");
import utilsUpload = require("../utils/uploadToAlbum");
import config = require("../../config");

const {Torch, Otryadki, Games, Internal, Checklist} = utilsClasses;
const {rand} = utilsFunctions;
const {smartIndex} = utilsUpload;
const {RandomSeed} = config;

const key_torch = {
    label: "Свечки",
    payload: new Torch().toJSON()
};
const key_otryadki = {
    label: "Отрядки",
    payload: new Otryadki().toJSON()
};
const key_games = {
    label: "Игротека",
    payload: new Games().toJSON()
};
const key_internal = {
    label: "Внутряки и сквозухи",
    payload: new Internal().toJSON()
};
const key_playlists = {
    label: "Плейлисты",
    payload: "p"
};
const key_motivation = {
    label: "Мотивация дня",
    payload: "m"
};
const key_check_list = {
    label: "Чек-листы",
    payload: new Checklist().toJSON()
}

const rootDir = path.resolve(__dirname, '../../');

const photoCachePath = path.resolve(rootDir, 'photo_album_cache.json');
const docCachePath = path.resolve(rootDir, 'doc_cache.json');

// Функция для синхронного (пере)открытия файла кэша фотографий
const loadPhotoCache = () => {
    if (fs.existsSync(photoCachePath)) {
        try {
            return JSON.parse(fs.readFileSync(photoCachePath, 'utf-8'));
        } catch (e) {
            console.log(`⚠️ handle_callback_data.ts - Ошибка чтения photo_album_cache.json:`, e);
        }
    }
};

// Первичная загрузка кэша при старте бота
let albumCache = loadPhotoCache();
let docCache: Record<string, string> = {};

// Безопасно считываем вручную заполненный кэш документов
if (fs.existsSync(docCachePath)) {
    try {
        docCache = JSON.parse(fs.readFileSync(docCachePath, 'utf-8'));
    } catch (e) {
        console.log(`⚠️ handle_callback_data.ts - Ошибка чтения doc_cache.json:`, e);
    }
}

const addStartButtons = (keyboard: KeyboardType) => {
    return keyboard.row().callbackButton(key_torch)
    .row().callbackButton(key_otryadki)
    .row().callbackButton(key_games)
    .row().callbackButton(key_internal)
//    .row().callbackButton(key_playlists)
    .row().callbackButton(key_motivation)
    .row().callbackButton(key_check_list);
};

const sendMessage = async (api: APIType, peer_id: number, message: string, debug_string: string, keyboard: KeyboardType | undefined) => {
    try {
        return await api.messages.send({
            peer_id,
            message,
            random_id: rand(RandomSeed),
            keyboard
        });
    } catch (e) {
        console.log(`${debug_string} - send():`, e);
    }
}

const sendMessageChoose = async (api: APIType, peer_id: number, message: string, last_markup_message: number | undefined, debug_string: string, keyboard: KeyboardType) => {
    if (typeof last_markup_message === "number") {
        try {
            await api.messages.edit({
                peer_id,
                message_id: last_markup_message,
                message,
                keyboard
            });
        } catch (e) {
            console.log(`${debug_string} - number - edit():`, e);
            await deleteMessage(api, peer_id, last_markup_message, `${debug_string} - number`);
            return sendMessage(api, peer_id, message, `${debug_string} - number`, keyboard);
        }
    } else {
        return sendMessage(api, peer_id, message, debug_string, keyboard);
    }
}

const deleteMessage = async (api: APIType, peer_id: number, last_markup_message: number | undefined, debug_string: string) => {
    if (last_markup_message) {
        try {
            await api.messages.delete({
                message_ids: [last_markup_message],
                delete_for_all: 1,
                peer_id
            });
        } catch (e) {
            console.log(`${debug_string} - delete():`, e);
        }
    }
}

const sendAttachments = async (api: APIType, peer_id: number, attachments_dir: string, attachments_list: string[], type: "photo" | "file") => {
    let attachment = "";

    try {
        const attachment_strings: string[] = [];

        if (type === "photo") {

            for (const photo of attachments_list) {
                const full_path = path.join(attachments_dir, photo);
                let cacheKey = path.relative(rootDir, full_path);

                // 1. Если картинки нет в текущем кэше памяти
                if (!albumCache[cacheKey]) {
                    console.log(`🔍 Картинка "${cacheKey}" не найдена. Авто-запуск скрипта загрузки в альбом...`);
                    
                    try {
                        albumCache = await smartIndex();
                    } catch (scriptError) {
                        console.error(`❌ Критическая ошибка при выполнении скрипта upload_to_album.ts:`, scriptError);
                    }
                }

                // 2. Проверяем картинку в кэше повторно (уже после возможного обновления)
                if (albumCache[cacheKey]) {
                    attachment_strings.push(albumCache[cacheKey]);
                } else {
                    console.log(`❌ Картинка ${cacheKey} отсутствует даже после принудительной синхронизации альбома!`);
                }
            }
            attachment = attachment_strings.join(',');

        } else {
            // == ОБРАБОТКА РУЧНЫХ ДОКУМЕНТОВ АДМИНИСТРАТОРА ==
            for (const file of attachments_list) {
                const full_path = path.join(attachments_dir, file);
                const cacheKey = path.relative(rootDir, full_path);

                if (docCache[cacheKey]) {
                    attachment_strings.push(docCache[cacheKey]);
                } else {
                    console.log(`⚠️ Документ ${cacheKey} не найден в вашем ручном doc_cache.json!`);
                }
            }
            attachment = attachment_strings.join(',');
        }

        // Мгновенная отправка сообщения со всеми вложениями
        if (attachment) {
            await api.messages.send({
                peer_id,
                attachment,
                random_id: rand(RandomSeed)
            });
        }
    } catch (e) {
        console.log(`handle_callback_data.ts - send_attachments - КРИТИЧЕСКАЯ ОШИБКА:`, e);
    }
}

export = {addStartButtons, sendMessage, sendMessageChoose, deleteMessage, sendAttachments, loadPhotoCache};