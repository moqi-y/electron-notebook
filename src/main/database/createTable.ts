import db from "./config";


export async function createKnowledgesTable() {
    // 创建知识库表
    db.exec(`
        CREATE TABLE IF NOT EXISTS 
        knowledges (
            id INTEGER PRIMARY KEY, 
            name TEXT,
            description TEXT,
            createdAt TEXT,
            updatedAt TEXT
        )
        `)
}

export async function createQuestionsTable() {
    // 创建知识库内容表
    db.exec(`
        CREATE TABLE IF NOT EXISTS
        knowledge_contents(
            id INTEGER PRIMARY KEY,
            knowledge_id INTEGER,
            content TEXT,
            createdAt TEXT,
            updatedAt TEXT,
            FOREIGN KEY (knowledge_id) REFERENCES knowledges
        `)
}