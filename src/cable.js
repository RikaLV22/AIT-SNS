
import { createConsumer } from '@rails/actioncable'

const createCable = () => {
  const token = localStorage.getItem('token')

  if (!token) {
    return null
  }

  return createConsumer(
    `ws://localhost:3000/cable?token=${encodeURIComponent(token)}`
  )
}

export default createCable
