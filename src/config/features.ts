/* ===========================================
   Feature Flags
   Uso: import { FF_NETLIFY } from "../config/features";
   =========================================== */

/** Cuando está en true, la app funciona sin backend:
 *  - Usuario hardcodeado (test@ucacha.com.ar)
 *  - Comercios mockeados
 *  - Sin llamadas a la API real
 *  Ideal para deployear a Netlify y probar el front.
 *  Setear VITE_FF_NETLIFY=true en las env vars del deploy.
 */
export const FF_NETLIFY =
  import.meta.env.VITE_FF_NETLIFY === "false"
