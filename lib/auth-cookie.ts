/** 登录态 cookie 名与会话常量，客户端和服务端都可以引用（不含 Node API） */
export const TOKEN_COOKIE = 'travel_token'
export const ROLE_COOKIE = 'travel_role'

/** 与后端 Redis 登录态保持一致：2 小时 */
export const TOKEN_MAX_AGE_SECONDS = 2 * 60 * 60

export const TOKEN_STORAGE_KEY = 'travel:token'
export const ROLE_STORAGE_KEY = 'travel:role'
export const ACCOUNT_STORAGE_KEY = 'travel:lastAccount'
