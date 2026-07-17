import db from "./config"

// 封装增删改查
export default {
    // 查询多条
    find: (table, where = {}) => {
        const keys = Object.keys(where)
        if (keys.length === 0) {
            const sql = `SELECT * FROM ${table}`
            const stmt = db.prepare(sql)
            return stmt.all()
        }

        const conditions = keys.map(key => `${key} = ?`).join(' AND ')
        const sql = `SELECT * FROM ${table} WHERE ${conditions}`
        const stmt = db.prepare(sql)
        return stmt.all(...Object.values(where))
    },

    // 查询单条
    findOne: (table, where = {}) => {
        const keys = Object.keys(where)
        if (keys.length === 0) {
            const sql = `SELECT * FROM ${table} LIMIT 1`
            const stmt = db.prepare(sql)
            return stmt.get()
        }

        const conditions = keys.map(key => `${key} = ?`).join(' AND ')
        const sql = `SELECT * FROM ${table} WHERE ${conditions} LIMIT 1`
        const stmt = db.prepare(sql)
        return stmt.get(...Object.values(where))
    },

    // 添加（返回插入的ID）
    add: (table, data) => {
        const keys = Object.keys(data)
        const placeholders = keys.map(() => '?').join(', ')
        const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`
        const stmt = db.prepare(sql)
        const result = stmt.run(...Object.values(data))
        return { id: result.lastInsertRowid, changes: result.changes }
    },

    // 批量添加
    addMany: (table, dataArray) => {
        if (dataArray.length === 0) return { changes: 0 }

        const keys = Object.keys(dataArray[0])
        const placeholders = keys.map(() => '?').join(', ')
        const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`
        const stmt = db.prepare(sql)

        const insertMany = db.transaction((items) => {
            for (const item of items) {
                stmt.run(...Object.values(item))
            }
        })

        insertMany(dataArray)
        return { changes: dataArray.length }
    },

    // 修改
    update: (table, data, where) => {
        const dataKeys = Object.keys(data)
        const whereKeys = Object.keys(where)

        if (dataKeys.length === 0 || whereKeys.length === 0) {
            throw new Error('Data and where conditions are required')
        }

        const setClause = dataKeys.map(key => `${key} = ?`).join(', ')
        const whereClause = whereKeys.map(key => `${key} = ?`).join(' AND ')
        const sql = `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`
        const stmt = db.prepare(sql)
        const result = stmt.run(...Object.values(data), ...Object.values(where))
        return { changes: result.changes }
    },

    // 删除
    delete: (table, where) => {
        const keys = Object.keys(where)
        if (keys.length === 0) {
            throw new Error('Where conditions are required for delete')
        }

        const conditions = keys.map(key => `${key} = ?`).join(' AND ')
        const sql = `DELETE FROM ${table} WHERE ${conditions}`
        const stmt = db.prepare(sql)
        const result = stmt.run(...Object.values(where))
        return { changes: result.changes }
    },

    // 模糊检索
    like: (table, where) => {
        const keys = Object.keys(where)
        if (keys.length === 0) {
            throw new Error('Where conditions are required for like search')
        }

        // ✅ 自动添加 % 通配符
        const conditions = keys.map(key => `${key} LIKE ?`).join(' AND ')
        const sql = `SELECT * FROM ${table} WHERE ${conditions}`
        const stmt = db.prepare(sql)
        // 为每个值添加 % 通配符
        const values = Object.values(where).map(value => `%${value}%`)
        return stmt.all(...values)
    },

    // 分页查询
    page: (table, where = {}, page = 1, pageSize = 10) => {
        const offset = (page - 1) * pageSize
        const keys = Object.keys(where)

        let sql = `SELECT * FROM ${table}`
        const values: any[] = []

        if (keys.length > 0) {
            const conditions = keys.map(key => `${key} = ?`).join(' AND ')
            sql += ` WHERE ${conditions}`
            values.push(...Object.values(where))
        }

        // 获取总数
        const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total')
        const countStmt = db.prepare(countSql)
        const { total } = countStmt.get(...values)

        // 获取分页数据
        sql += ` LIMIT ? OFFSET ?`
        const stmt = db.prepare(sql)
        const data = stmt.all(...values, pageSize, offset)

        return {
            data,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize)
        }
    },

    // 执行原始SQL（谨慎使用）
    raw: (sql, params = []) => {
        const stmt = db.prepare(sql)
        return stmt.all(...params)
    }
}

// ============ 使用示例 ============
// const crud = require('./crud')

// // 查询
// const users = crud.find('users', { age: 18 })
// const user = crud.findOne('users', { id: 1 })
// const allUsers = crud.find('users')

// // 添加
// const result = crud.add('users', { name: '测试', age: 18 })
// console.log('新增ID:', result.id)

// // 批量添加
// crud.addMany('users', [
//     { name: '张三', age: 20 },
//     { name: '李四', age: 22 }
// ])

// // 修改
// const updateResult = crud.update('users', { age: 19 }, { id: 1 })
// console.log('修改行数:', updateResult.changes)

// // 删除
// const deleteResult = crud.delete('users', { id: 1 })
// console.log('删除行数:', deleteResult.changes)

// // 模糊搜索
// const results = crud.like('users', { name: '测试' })
// console.log('搜索结果:', results)

// // 分页
// const pageData = crud.page('users', { age: 18 }, 1, 10)
// console.log('分页数据:', pageData)