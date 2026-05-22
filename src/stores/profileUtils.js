export const PROFILE_NAME_MAX_LENGTH = 50
export const PROFILE_USERNAME_MAX_LENGTH = 30
export const PROFILE_BIO_MAX_LENGTH = 500
export const POST_CAPTION_MAX_LENGTH = 2200

export function normalizeUser(raw) {
  return raw?.data ?? raw ?? null
}

export function defaultAuthor(user = null) {
  return {
    id: user?.id ?? null,
    name: user?.name ?? 'Usuário',
    username: user?.username ?? 'usuario',
    avatar_url: user?.avatar_url ?? null,
  }
}
