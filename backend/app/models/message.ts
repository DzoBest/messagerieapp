import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, computed } from '@adonisjs/lucid/orm'
import User from './user.ts'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Message extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column({ columnName: 'sender_id', serializeAs: null })
  declare senderId: string

  @column({ columnName: 'receiver_id', serializeAs: null })
  declare receiverId: string

  @column()
  declare content: string

  @column()
  declare readAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'senderId' })
  declare sender: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'receiverId' })
  declare receiver: BelongsTo<typeof User>

  // --- Relationships (Lazy Loaded) ---

  // On utilise getRelations() pour éviter les boucles infinies
  // car ces fonctions seront appelées uniquement dans les transformers/serializers
  get getSender() {
    return this.$getRelated('sender')
  }

  get getReceiver() {
    return this.$getRelated('receiver')
  }

  // --- Getters UI ---

  @computed()
  get isRead() {
    return this.readAt !== null
  }

  @computed()
  get relativeTime() {
    return this.createdAt.toRelative()
  }

  @computed()
  get getPreview() {
    if (this.content.length > 20) {
      return this.content.slice(0, 10) + '...'
    }
    return this.content
  }
}
