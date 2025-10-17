
import { createVuetify } from 'vuetify'
import { mdi } from 'vuetify/iconsets/mdi'
import 'vuetify/styles'

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    sets: { mdi },
  },
})
