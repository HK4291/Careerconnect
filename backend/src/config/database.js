import sql from 'mssql'
import dotenv from 'dotenv'
dotenv.config()

const config = {
  server:   process.env.DB_SERVER || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME   || 'HRConnectPro',
  user:     process.env.DB_USER   || 'sa',
  password: process.env.DB_PASSWORD,
  options: {
    encrypt:              true,
    trustServerCertificate: true,
    enableArithAbort:     true,
  },
  pool: { max: 20, min: 2, idleTimeoutMillis: 30000 },
}

let pool = null

export async function getPool() {
  if (!pool) {
    pool = await sql.connect(config)
    console.log('✅ SQL Server connected to', process.env.DB_NAME)
  }
  return pool
}

export { sql }
export default getPool
