═══════════════════════════════════════════════════════
  CHECKLIST PARA SALIR A PRODUCCIÓN
  Todo Listo
═══════════════════════════════════════════════════════

Antes de abrir la app al público, revisá esto:


1. DATOS DE PRUEBA — Backend
   ───────────────────────────

   El archivo backend/seed.js tiene 13 comercios de prueba
   (pizzería, parrilla, sushi, etc.). Cuando estés listo:

      rm backend/data.db backend/data.db-shm backend/data.db-wal

   Esto borra TODOS los comercios, pedidos e invitaciones.
   Cuando el backend arranque de nuevo, crea la DB vacía.

   Después tenés que generar invitaciones reales para que
   los comercios se registren solos mediante el link.


2. DATOS DE PRUEBA — Frontend
   ───────────────────────────

   src/data/mockBusinesses.ts   →   Datos de prueba del frontend.
   src/data/mockUser.ts         →   Usuario mock.

   IMPORTANTE: Con el backend corriendo estos archivos NO se usan.
   Solo cargan si el API no responde. No hace falta tocarlos,
   pero si querés estar 100% seguro, vacialos:

      export const mockBusinesses: MockBusiness[] = [];


3. VARIABLES DE ENTORNO — Backend (backend/.env)
   ─────────────────────────────────────────────

   ☐ JWT_SECRET            →  Cambiarlo por uno nuevo y seguro
   ☐ JWT_BUSINESS_SECRET   →  DIFERENTE al de arriba (obligatorio)
   ☐ ADMIN_TOKEN           →  Cambiarlo
   ☐ ADMIN_EMAIL           →  El que uses para admin
   ☐ FRONTEND_URL          →  La URL donde esté hosteado el frontend
                              (ej: https://todolisto.com)
   ☐ NODE_ENV              →  production
   ☐ DEV_EMAIL             →  false   (para no mostrar códigos en consola)

   Si hay proxy (nginx, Cloudflare, etc):
   ☐ TRUST_PROXY_COUNT     →  1 (o la cantidad que corresponda)


4. EMAIL (SMTP)
   ─────────────

   ☐ SMTP_HOST / SMTP_PORT  →  Verificar que el servidor SMTP funcione
   ☐ SMTP_USER / SMTP_PASS  →  Credenciales válidas
   ☐ SMTP_FROM              →  Dirección de envío
   ☐ DEV_EMAIL = false      →  Para que realmente mande los mails
                               (en dev muestra el código en consola)


5. MERCADO PAGO
   ─────────────

   ☐ MP_ACCESS_TOKEN        →  Token de PRODUCCIÓN (no TEST)
   ☐ MP_PUBLIC_KEY          →  Public key de PRODUCCIÓN
   ☐ MP_CLIENT_ID / MP_CLIENT_SECRET  →  Los de la app en prod
   ☐ MP_REDIRECT_URI        →  URL real, no la de pinggy/tunnel


6. VARIABLES DE ENTORNO — Frontend (.env)
   ──────────────────────────────────────

   ☐ VITE_FF_NETLIFY        →  false   (desactiva modo mock frontend)
   ☐ VITE_API_URL           →  URL del backend en prod
                              (ej: https://api.todolisto.com)
                              Dejalo VACÍO si front y backend
                              comparten el mismo dominio


7. CLOUDINARY (imágenes de comercios)
   ──────────────────────────────────

   ☐ CLOUDINARY_URL         →  Verificar que la cuenta de Cloudinary
                              esté activa y tenga crédito disponible


8. IMÁGENES DE CATEGORÍAS (cartas de filtro)
   ──────────────────────────────────────────

   Las imágenes de las categorías (src/components/BusinessDirectory/
   businessDirectory.types.ts → CATEGORIES) usan URLs de Unsplash.

   Algunas URLs de Unsplash pueden morir con el tiempo. Si pasa,
   hay que actualizarlas. Son imágenes chicas (120x120), no
   críticas, pero conviene revisarlas antes de lanzar.


9. SEGURIDAD RÁPIDA
   ─────────────────

   ☐ No exponer backend/.env en el repositorio (ya está en .gitignore?)
   ☐ No exponer backend/data.db (contiene datos reales)
   ☐ Verificar que CORS en backend no permita cualquier origen
      (backend/server.js debería usar FRONTEND_URL como origin permitido)
   ☐ JWT_SECRET y JWT_BUSINESS_SECRET rotados antes de prod


═══  Checklist lista. ¿Algo que quieras agregar/modificar?  ═══
