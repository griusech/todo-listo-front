export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  surname?: string;
  avatar?: string;
}

export interface AuthResponse {
  ok?: boolean;
  accessToken?: string;
  user: User;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  surname: string;
  phone?: string;
}
