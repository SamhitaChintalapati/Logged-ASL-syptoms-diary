export type SessionUser = { userId: string; firstName: string }

export type AuthResult =
  { ok: true; user: SessionUser } | { ok: false; response: Response }
