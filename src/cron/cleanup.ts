import postgres = require("../f_db/dbConnection");
import postgresQueries = require("../f_db/queries");

const {createDBPool} = postgres;
const {deleteOldMessages} = postgresQueries;

async function run() {
    console.log('[System Cron] Начало очистки...');
    const pool = await createDBPool();
    try {
        if (pool) {
            await deleteOldMessages(pool);
            console.log('[System Cron] Успешно завершено.');
            await pool.end();
            process.exit(0); // Обязательно завершаем процесс с кодом успеха
        } else {
            console.error('[System Cron] Не удалось инициализировать пул подключений.');
            process.exit(1);
        }
    } catch (e) {
        console.error('[System Cron] Ошибка:', e);
        pool?.end();
        process.exit(1); // Завершаем с кодом ошибки
    }
}

run();