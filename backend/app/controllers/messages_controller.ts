import type { HttpContext } from '@adonisjs/core/http'
import Message from '#models/message'
import { send } from '#validators/message'
import { DateTime } from 'luxon'

export default class MessagesController {
  /**
   * Envoyer un message (POST)
   * Endpoint : POST /api/v1/messages
   */
  async send({ request, auth, response }: HttpContext) {
    try {
      const user = auth.getUserOrFail()

      // Validation des données (on utilise le validator que nous allons créer)
      const { content, receiverId } = await request.validateUsing(send)

      // Création du message
      const message = await Message.create({
        senderId: user.id,
        receiverId,
        content,
      })

      return response.created(message)
    } catch (error) {
      if (error.code === 'E_VALIDATION_ERROR') {
        return response.badRequest({ errors: error.messages })
      }
      return response.badRequest({ error: error.message })
    }
  }

  /**
   * Obtenir les conversations (GET)
   * Endpoint : GET /api/v1/messages
   * Optimisation : Jointure pour récupérer les infos des contacts et le dernier message
   */
  async index({ auth, response }: HttpContext) {
    try {
      const userId = auth.user?.id

      // Requête optimisée avec jointures
      const conversations = await Message.query()
        .where((query) => {
          query.where('sender_id', userId!).where('receiver_id', userId!)
        })
        .preload('sender', (s) => s.select('fullName', 'email'))
        .preload('receiver', (r) => r.select('fullName', 'email'))
        .orderBy('created_at', 'desc')
        .limit(50)

      return response.ok(conversations)
    } catch (error) {
      return response.internalServerError({ error: error.message })
    }
  }

  /**
   * Obtenir les messages d'une conversation (GET)
   * Endpoint : GET /api/v1/messages/:id
   * Note : On utilise le paramètre receiverId pour identifier la conversation
   */
  async show({ params, auth, response }: HttpContext) {
    try {
      const userId = auth.user?.id

      // Validation de l'ID du contact
      const receiverId = params.id

      // Récupération des messages entre les deux utilisateurs
      const messages = await Message.query()
        .where((query) => {
          query.where('sender_id', userId!).where('receiver_id', receiverId)
        })
        .orWhere((query) => {
          query.where('sender_id', receiverId).where('receiver_id', userId!)
        })
        .preload('sender', (s) => s.select('fullName', 'email'))
        .preload('receiver', (r) => r.select('fullName', 'email'))
        .orderBy('created_at', 'asc') // Tri chronologique

      return response.ok(messages)
    } catch (error) {
      return response.internalServerError({ error: error.message })
    }
  }

  /**
   * Marquer une conversation comme lue (PUT)
   * Endpoint : PUT /api/v1/messages/:id/read
   */
  async markAsRead({ params, auth, response }: HttpContext) {
    try {
      const userId = auth.user?.id
      const receiverId = params.id

      // On cherche les messages non lus de l'utilisateur concerné
      await Message.query()
        .where('receiver_id', userId!)
        .where('sender_id', receiverId)
        .whereNull('read_at')
        .update({ readAt: DateTime.now() })

      return response.ok({ success: true, message: 'Conversation marquée comme lue' })
    } catch (error) {
      return response.internalServerError({ error: error.message })
    }
  }
}
