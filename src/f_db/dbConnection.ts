import config = require("../../config");
import pkg = require("pg");

const { Pool } = pkg;

type PoolType = InstanceType<typeof Pool>;

const createDBPool = async () => {
  try {
    const pool = new Pool({
      connectionString: config.DatabaseURL,
      ssl: { rejectUnauthorized: false },
    });
    console.log(`createDBPool пул создан`);
    return pool;
  } catch (e) {
    console.log(`error createDBPool`, e);
  }
}

const makeDBRequest = async (sql_string: string, pool: PoolType | undefined) => {
  try {
    if (!pool) {
      pool = await createDBPool();
    }
    if (pool) {
      let res = await pool.query(sql_string);
      return res;
    }
  } catch (e) {
    console.log(`error createPool`, e);
  }
}

export = {createDBPool, makeDBRequest}