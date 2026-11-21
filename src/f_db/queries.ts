import pkg = require("pg");

type PoolType = InstanceType<typeof pkg.Pool>;

import postgres = require("./dbConnection");
const {makeDBRequest} = postgres;

const saveLastMarkupMessage = async (pool: PoolType | undefined, peerId: number, lastMarkupMessage: number) => {
  const sql = `
        INSERT INTO user_messages (user_id, message_id, updated_at)
        VALUES (${peerId}, ${lastMarkupMessage}, NOW())
        ON CONFLICT (user_id) 
        DO UPDATE SET message_id = ${lastMarkupMessage}, updated_at = NOW();
    `;
    await makeDBRequest(sql, pool);
}

const getLastMarkupMessage = async (pool: PoolType | undefined, peerId: number): Promise<number | undefined> => {
  const sql = `SELECT message_id FROM user_messages WHERE user_id = ${peerId};`;
    const result = await makeDBRequest(sql, pool);
    
    // Если база вернула строки, берем message_id из первой строки
    if (result && result.rows && result.rows.length > 0) {
        return result.rows[0].message_id;
    }
    return undefined;
}

const deleteOldMessages = async (pool: PoolType | undefined): Promise<void> => {
  // NOW() - INTERVAL '1 year' вычисляет временную точку ровно год назад.
  // Все записи, у которых updated_at меньше этой точки, будут удалены.
  const sql = `
      DELETE FROM user_messages 
      WHERE updated_at < NOW() - INTERVAL '1 year';
  `;
  
  try {
      const result = await makeDBRequest(sql, pool);
      // Опционально логгируем количество удаленных строк
      if (result && typeof result.rowCount === 'number') {
          console.log(`[БД] Очистка завершена. Удалено устаревших записей: ${result.rowCount}`);
      }
  } catch (error) {
      console.error('❌ Ошибка при автоматической очистке старых записей:', error);
  }
};

export = {saveLastMarkupMessage, getLastMarkupMessage, deleteOldMessages };
