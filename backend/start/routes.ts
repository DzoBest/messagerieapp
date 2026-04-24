/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

const UsersController = () => import('#controllers/users_controller')
const MessagesController = () => import('#controllers/messages_controller')

router
  .group(() => {
    // --- AUTHENTIFICATION ---
    router
      .group(() => {
        router.post('register', [UsersController, 'register'])
        router.post('login', [UsersController, 'login'])
        router.post('logout', [UsersController, 'logout']).use(middleware.auth())
      })
      .prefix('auth')
      .as('auth')

    // --- MESSAGES ---
    router
      .group(() => {
        router.post('/', [MessagesController, 'send'])
        router.get('/', [MessagesController, 'index'])
        router.get('/:id', [MessagesController, 'show'])
        router.put('/:id/read', [MessagesController, 'markAsRead'])
      })
      .prefix('messages')
      .use(middleware.auth())
      .as('messages')
  })
  .prefix('/api/v1')
