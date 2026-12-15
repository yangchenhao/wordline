import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core'
export const progress=sqliteTable('progress',{user:text('user').primaryKey(),rev:integer('rev').notNull(),data:text('data').notNull()})
