export interface User {
  userid: number;
  gid: number;
  account: string;
  token?: string;
}

export interface LoginRequest {
  gid: number;
  account: string;
  password: string;
}

export interface LoginResponse {
  userid: number;
  gid: number;
  account: string;
  token: string;
}
