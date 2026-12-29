/* global Deno */
import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const DELETE_ACCOUNT_WINDOW_MS = 10 * 60 * 1000
const DELETE_ACCOUNT_MAX_ATTEMPTS = 5
const deleteAttemptsByUser = new Map<string, number[]>()

function checkDeleteAccountRateLimit(userId: string): number | null {
  const now = Date.now()
  const cutoff = now - DELETE_ACCOUNT_WINDOW_MS
  const recent = (deleteAttemptsByUser.get(userId) ?? []).filter((ts) => ts > cutoff)

  if (recent.length >= DELETE_ACCOUNT_MAX_ATTEMPTS) {
    const oldest = recent[0] ?? now
    deleteAttemptsByUser.set(userId, recent)
    return Math.max(1, Math.ceil((oldest + DELETE_ACCOUNT_WINDOW_MS - now) / 1000))
  }

  recent.push(now)
  deleteAttemptsByUser.set(userId, recent)
  return null
}

function jsonResponse(body: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  })
}

async function listAllPathsUnderPrefix(
  adminClient: SupabaseClient,
  bucket: string,
  prefix: string,
): Promise<string[]> {
  const paths: string[] = []
  let offset = 0
  const limit = 100

  while (true) {
    const { data, error } = await adminClient.storage
      .from(bucket)
      .list(prefix, { limit, offset })

    if (error) {
      const message = error.message.toLowerCase()
      if (message.includes('not found') || message.includes('does not exist')) {
        return []
      }
      throw new Error(`Falha ao listar arquivos do bucket ${bucket}: ${error.message}`)
    }

    const items = data ?? []
    for (const item of items) {
      const itemPath = `${prefix}/${item.name}`
      if (item.id === null) {
        const nested = await listAllPathsUnderPrefix(adminClient, bucket, itemPath)
        paths.push(...nested)
      } else {
        paths.push(itemPath)
      }
    }

    if (items.length < limit) break
    offset += limit
  }

  return paths
}

async function removeUserBucketFiles(
  adminClient: SupabaseClient,
  bucket: string,
  userId: string,
): Promise<void> {
  const paths = await listAllPathsUnderPrefix(adminClient, bucket, userId)
  if (paths.length === 0) return

  const chunkSize = 100
  for (let i = 0; i < paths.length; i += chunkSize) {
    const chunk = paths.slice(i, i + chunkSize)
    const { error } = await adminClient.storage.from(bucket).remove(chunk)
    if (error) {
      throw new Error(`Falha ao remover arquivos do bucket ${bucket}: ${error.message}`)
    }
  }
}

async function deleteUserRows(
  adminClient: SupabaseClient,
  userId: string,
): Promise<void> {
  const userOwnedTables = [
    'study_sessions',
    'activities',
    'books',
    'courses',
    'goals',
    'study_goal_history',
    'user_settings',
  ] as const

  for (const table of userOwnedTables) {
    const { error } = await adminClient.from(table).delete().eq('user_id', userId)
    if (error) {
      throw new Error(`Falha ao excluir registros de ${table}: ${error.message}`)
    }
  }

  const { error: profileError } = await adminClient
    .from('profiles')
    .delete()
    .eq('id', userId)

  if (profileError) {
    throw new Error(`Falha ao excluir perfil: ${profileError.message}`)
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      { code: 'method_not_allowed', error: 'Método não permitido.' },
      405,
    )
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return jsonResponse(
      { code: 'server_misconfigured', error: 'Configuração do servidor incompleta.' },
      500,
    )
  }

  const authHeader = req.headers.get('Authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!token) {
    return jsonResponse(
      { code: 'unauthorized', error: 'Sessão inválida ou expirada.' },
      401,
    )
  }

  let password = ''
  try {
    const payload = (await req.json()) as { password?: unknown }
    if (typeof payload.password === 'string') {
      password = payload.password
    }
  } catch {
    return jsonResponse(
      { code: 'invalid_payload', error: 'Requisição inválida.' },
      400,
    )
  }

  if (!password.trim()) {
    return jsonResponse(
      {
        code: 'missing_password',
        error: 'Informe sua senha atual para confirmar a exclusão.',
      },
      400,
    )
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const {
    data: { user },
    error: userError,
  } = await adminClient.auth.getUser(token)

  if (userError || !user || !user.email) {
    return jsonResponse(
      { code: 'unauthorized', error: 'Sessão inválida ou expirada.' },
      401,
    )
  }

  const retryAfterSeconds = checkDeleteAccountRateLimit(user.id)
  if (retryAfterSeconds !== null) {
    return jsonResponse(
      {
        code: 'rate_limited',
        error: 'Muitas tentativas seguidas. Aguarde alguns minutos antes de tentar novamente.',
      },
      429,
      { 'Retry-After': String(retryAfterSeconds) },
    )
  }

  const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { error: signInError } = await anonClient.auth.signInWithPassword({
    email: user.email,
    password,
  })

  if (signInError) {
    return jsonResponse(
      {
        code: 'invalid_password',
        error: 'Senha atual incorreta. Verifique e tente novamente.',
      },
      401,
    )
  }

  try {
    await removeUserBucketFiles(adminClient, 'avatars', user.id)
    await removeUserBucketFiles(adminClient, 'course-covers', user.id)
    await removeUserBucketFiles(adminClient, 'book-covers', user.id)
    await deleteUserRows(adminClient, user.id)

    const { error: deleteUserError } = await adminClient.auth.admin.deleteUser(user.id)
    if (deleteUserError) {
      throw new Error(deleteUserError.message)
    }

    return jsonResponse({ deleted: true }, 200)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Não foi possível excluir a conta agora.'
    return jsonResponse(
      {
        code: 'delete_failed',
        error: message,
      },
      500,
    )
  }
})
