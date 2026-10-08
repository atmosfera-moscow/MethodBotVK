import VKModule = require('vk-io');
import fs = require('fs');
import path = require('path');
// Подключаем dotenv, указывая жесткий путь до корня проекта относительно текущего файла
import dotenv = require('dotenv');

const { VK } = VKModule;

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// === НАСТРОЙКИ ВК ИЗ ENV ===
const VKBotToken = process.env.VKBotToken;

// Валидация: проверяем, что все переменные окружения успешно считались
if (!VKBotToken) {
    console.log('❌ Ошибка: Не все переменные окружения (VK_BOT_TOKEN) заданы в .env файле или имеют неверный формат.');
    console.log(`Считанные значения:\nTOKEN: ${VKBotToken ? "Задан" : "undefined"}`);
    process.exit(1);
}

const vk = new VK({ token: VKBotToken });

// Корень проекта (поднимаемся на 2 уровня вверх из src/utils)
const rootDir = path.resolve(__dirname, '../../');

// Пути к файлам кэша сохраняем в корень проекта, чтобы бот имел к ним легкий доступ
const photoCachePath = path.resolve(rootDir, 'photo_album_cache.json');

// Структуры для сохранения результатов (загружаются из файлов ниже)
let photoCache: Record<string, string> = {};

// Счётчики для красивого вывода в консоль
let uploadedPhotosCount = 0;
let skippedPhotosCount = 0;

// Инициализация (считываем старый кэш, если он существует)
if (fs.existsSync(photoCachePath)) {
    try {
        photoCache = JSON.parse(fs.readFileSync(photoCachePath, 'utf-8'));
    } catch (e) {
        console.log(`⚠️ Не удалось прочитать старый кэш фото, создаем новый.`);
    }
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Рекурсивный обход папок и загрузка файлов
 */
async function scanAndUploadPhotos(baseDir: string) {
    if (!fs.existsSync(baseDir)) return;

    const items = fs.readdirSync(baseDir);

    for (const item of items) {
        const fullPath = path.join(baseDir, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            // ЛОГИКА ДЛЯ КАРТИНОК (папки заканчиваются на 'i')
            if (item.endsWith('i')) {
                const images = fs.readdirSync(fullPath);

                for (const img of images) {
                    const imgPath = path.join(fullPath, img);
                    
                    // Вычисляем относительный ключ (например: "data/torches/some_folderi/img.jpg")
                    const cacheKey = path.relative(rootDir, imgPath);

                    // ИГНОРИРОВАНИЕ: если ключ уже есть в кэше, пропускаем загрузку
                    if (photoCache[cacheKey]) {
                        skippedPhotosCount++;
                        continue;
                    }

                    try {
                        console.log(`📸 Загрузка новой картинки (метод сообщества): ${img}...`);
                        
                        // 1. Получаем сервер загрузки для СООБЩЕНИЙ (доступен для групп)
                        const uploadServer = await vk.api.photos.getMessagesUploadServer({
                            // peer_id необязателен для получения сервера группой, но можно передать 0
                        });
                    
                        // 2. Формируем Multipart Form Data
                        const formData = new FormData();
                        const fileBuffer = fs.readFileSync(imgPath);
                        const blob = new Blob([fileBuffer]);
                        formData.append('photo', blob, img); // Для сообщений поле называется 'photo', а не 'file1'
                    
                        // 3. Отправляем файл
                        const response = await fetch(uploadServer.upload_url, { method: 'POST', body: formData });
                        const uploadResult = await response.json();
                    
                        // 4. Сохраняем фотографию как фото для сообщений
                        const savedPhotos = await vk.api.photos.saveMessagesPhoto({
                            server: uploadResult.server,
                            photo: uploadResult.photo,
                            hash: uploadResult.hash
                        });
                    
                        const firstPhoto = savedPhotos[0];
                        if (firstPhoto) {
                            // ID будет иметь вид photo-<GROUP_ID>_<PHOTO_ID>
                            photoCache[cacheKey] = `photo${firstPhoto.owner_id}_${firstPhoto.id}`;
                            uploadedPhotosCount++;
                        }
                        await sleep(350);
                    } catch (e) {
                        console.error(`❌ Ошибка загрузки картинки ${img}:`, e);
                    }
                    
                }
            }
            // Обычная папка — углубляемся в структуру
            else {
                await scanAndUploadPhotos(fullPath);
            }
        }
    }
}

async function smartIndex() {
    console.log('🚀 Скрипт умной индексации картинок запущен...');
    
    // Явно указываем абсолютные пути ко всем трем папкам с данными от корня проекта
    const torchesPath = path.resolve(rootDir, 'data/torches');
    const otryadkiPath = path.resolve(rootDir, 'data/otryadki');
    const internalPath = path.resolve(rootDir, 'data/internal');

    // Запускаем сканирование поочередно для каждого раздела
    await scanAndUploadPhotos(torchesPath);
    await scanAndUploadPhotos(otryadkiPath);
    await scanAndUploadPhotos(internalPath); // Если внутри data/internal тоже есть папки картинок

    // Сохраняем обновленный JSON-файл кэша в корень
    fs.writeFileSync(photoCachePath, JSON.stringify(photoCache, null, 4), 'utf-8');

    console.log('\n=========================================');
    console.log('✨ Синхронизация картинок с ВК завершена!');
    console.log(`📸 Загружено новых: ${uploadedPhotosCount}`);
    console.log(`⏭️ Пропущено старых (уже были в кэше): ${skippedPhotosCount}`);
    console.log(`📁 Файл кэша обновлен: photo_album_cache.json`);
    console.log('=========================================');
    return photoCache;
}

export = {smartIndex}

if (require.main === module) {
    console.log("Умная индексация запущена.");
    smartIndex();
}
