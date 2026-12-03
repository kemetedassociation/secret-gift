// Génère le QR code de la carte : node tools/qr.mjs
import QRCode from 'qrcode'

const URL = 'https://kemetedassociation.github.io/secret-gift/'
// Modules noirs sur fond clair, correction d'erreur élevée : lisible même imprimé petit.
const opts = { errorCorrectionLevel: 'H', margin: 4, color: { dark: '#08090D', light: '#FFFFFF' } }

await QRCode.toFile('qr/qr-secret-gift.png', URL, { ...opts, width: 1200 })
await QRCode.toFile('qr/qr-secret-gift.svg', URL, { ...opts, type: 'svg' })
console.log('QR →', URL)
