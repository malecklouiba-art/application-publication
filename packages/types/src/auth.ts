export interface UserDto {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

export interface AuthTokensDto {
  accessToken: string;
  refreshToken: string;
}
