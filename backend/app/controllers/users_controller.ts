import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { signupValidator, loginValidator } from '#validators/user'

export default class UsersController {
  // --- INSCRIPTION (Register) ---
  async register({ request, response }: HttpContext) {
    try {
      // Validation des données (la règle unique gère déjà les doublons d'email)
      const { passwordConfirmation, ...userData } = await request.validateUsing(signupValidator)

      // Création du compte (on utilise userData qui ne contient pas passwordConfirmation)
      const user = await User.create(userData)

      return response.created({ message: 'Inscription réussie', user })
    } catch (error) {
      return response.badRequest({
        message: "Erreur lors de l'inscription",
        error: error.messages || error.message,
      })
    }
  }

  // --- CONNEXION (Login) ---
  async login({ request, response }: HttpContext) {
    try {
      const { email, password } = await request.validateUsing(loginValidator)

      // Tentative de connexion via le mixin AuthFinder
      const user = await User.verifyCredentials(email, password)

      // Génération du token d'accès
      const token = await User.accessTokens.create(user)

      return response.ok({ message: 'Connexion réussie', user, token })
    } catch (error) {
      return response.badRequest({
        message: 'Email ou mot de passe incorrect',
        error: error.message,
      })
    }
  }

  // --- DECONNEXION (Logout) ---
  async logout({ auth, response }: HttpContext) {
    try {
      const user = auth.getUserOrFail()

      // Suppression du token actuel
      if (user.currentAccessToken) {
        await User.accessTokens.delete(user, user.currentAccessToken.identifier)
      }

      return response.ok({ message: 'Déconnexion réussie' })
    } catch (error) {
      return response.internalServerError({
        message: 'Erreur lors de la déconnexion',
        error: error.message,
      })
    }
  }
}
