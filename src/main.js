import { rota, baslat } from './lib/router.js'
import { anaSayfa } from './views/ana-sayfa.js'
import { cekilisSayfasi } from './views/cekilis.js'
import { yetkiliSayfasi } from './views/yetkili.js'

rota('/', anaSayfa)
rota('/c/:id', cekilisSayfasi)
rota('/yetkili', yetkiliSayfasi)

baslat()
