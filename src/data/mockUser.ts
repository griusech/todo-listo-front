import type { User } from "../types/user";

export const MOCK_USER: User = {
  id: "mock-user-1",
  email: "test@ucacha.com.ar",
  phone: "+54 9 2964 123456",
  name: "Usuario",
  surname: "Prueba",
};

/** Credencial con la que se puede iniciar sesión en modo mock */
export const MOCK_CREDENTIALS = {
  email: "test@ucacha.com.ar",
  password: "test123",
};
