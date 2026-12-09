# Landing · Dr. Daniel Valderrama Mora

Sitio estático (HTML/CSS/JS + Three.js local en `vendor/`). Sin build.

- **Configurar:** `config.js` (WhatsApp, enlaces de agendamiento por centro, Instagram).
  Mientras `bookingUrl` esté vacío, "Agendar" abre WhatsApp con el centro indicado.
- **Probar local:** `python3 -m http.server -d landing 8000` y abrir http://localhost:8000
- **Publicar (GitHub Pages):** Settings → Pages → Deploy from a branch → rama + carpeta `/ (root)`.
  URL final: https://luisvidel2012-ship-it.github.io/dr.-Valderrama/landing/
- **QR:** `../QR-landing-dr-valderrama.png` (1024 px) y `img/qr.svg`. Apuntan a la URL anterior.
  Si cambia el dominio, regenerar con la librería `qrcode` (corrección de errores H).
- Modelos 3D: procedurales y estilizados (no anatómicamente exactos). Retrato: del currículum del Dr.
