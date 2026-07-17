import db from "./config"

// 封装增删改查
export default {
    // 查询
    find: async (table: string, where: any) => {
        const sql = `SELECT * FROM ${table} WHERE ${Object.keys(where).map(key => `${key} = ?`).join(' AND ')}`
        const [rows] = await db.execute(sql, Object.values(where))
        return rows
    },
    // 添加
    add: async (table: string, data: any) => {
        const sql = `INSERT INTO ${table} (${Object.keys(data).join(', ')}) VALUES (${Object.keys(data).map(key => `?`).join(', ')})`
        const [rows] = await db.execute(sql, Object.values(data))
        return rows
    },

    // 删除

    update: async (table: string, data: any, where: any) => {
        const sql = `UPDATE ${table} SET ${Object.keys(data).map(key => `${key} = ?`).join(', ')} WHERE ${Object.keys(where).map(key => `${key} = ?`).join(' AND ')}`
        const [rows] = await db.execute(sql, [...Object.values(data), ...Object.values(where)])
        return rows
    },

    // 修改
    delete: async (table: string, where: any) => {
        const sql = `DELETE FROM ${table} WHERE ${Object.keys(where).map(key => `${key} = ?`).join(' AND ')}`
        const [rows] = await db.execute(sql, Object.values(where))
        return rows
    },
    // 模糊检索
    like: async (table: string, where: any) => {
        const sql = `SELECT * FROM ${table} WHERE ${Object.keys(where).map(key => `${key} LIKE ?`).join(' AND ')}`
        const [rows] = await db.execute(sql, Object.values(where))
        return rows
    }
}

//example
// const data = await crud.select('user', { id: 1 })
// const data = await crud.add('user', { name: 'test', age: 18 })
// const data = await crud.update('user', { name: 'test2' }, { id: 1 })
// const data = await crud.delete('user', { id: 1 })


