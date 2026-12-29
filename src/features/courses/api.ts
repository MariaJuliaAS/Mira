import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import type {
  Course,
  CourseRow,
  CourseStatus,
  CreateCourseInput,
  UpdateCourseInput,
} from './types'

const COURSE_COLUMNS =
  'id, user_id, goal_id, title, platform, description, access_url, start_date, expected_end_date, total_hours, total_lessons, completed_lessons, cover_path, cover_color, cover_icon, status, position, started_at, completed_at, deleted_at, created_at, updated_at'

const COVER_BUCKET = 'course-covers'
const SIGNED_URL_TTL_SECONDS = 3600

function normalizeCourse(row: CourseRow): Course {
  const status = (
    ['not_started', 'in_progress', 'completed'].includes(row.status)
      ? row.status
      : 'not_started'
  ) as CourseStatus

  return {
    ...row,
    status,
    signedCoverUrl: null,
  }
}

function getCourseErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }
  return fallback
}

export async function getSignedCoverUrl(coverPath: string | null): Promise<string | null> {
  if (!coverPath) return null
  const { data, error } = await supabase.storage
    .from(COVER_BUCKET)
    .createSignedUrl(coverPath, SIGNED_URL_TTL_SECONDS)

  if (error || !data?.signedUrl) return null
  return data.signedUrl
}

async function attachSignedCovers(courses: Course[]): Promise<Course[]> {
  const paths = courses
    .map((c) => c.cover_path)
    .filter((p): p is string => Boolean(p))

  if (paths.length === 0) return courses

  const { data, error } = await supabase.storage
    .from(COVER_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS)

  if (error || !data) return courses

  const urlMap = new Map<string, string>()
  for (const item of data) {
    if (item.path && item.signedUrl) {
      urlMap.set(item.path, item.signedUrl)
    }
  }

  return courses.map((course) => ({
    ...course,
    signedCoverUrl: course.cover_path
      ? (urlMap.get(course.cover_path) ?? null)
      : null,
  }))
}

export async function listCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .is('deleted_at', null)
    .order('position', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(getCourseErrorMessage(error, 'Não foi possível carregar seus cursos.'))
  }

  const normalized = (data ?? []).map(normalizeCourse)
  return attachSignedCovers(normalized)
}

export async function listCoursesByGoal(goalId: string): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .eq('goal_id', goalId)
    .is('deleted_at', null)
    .order('position', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(
      getCourseErrorMessage(error, 'Não foi possível carregar os cursos deste objetivo.'),
    )
  }

  return (data ?? []).map(normalizeCourse)
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .eq('id', courseId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    throw new Error(getCourseErrorMessage(error, 'Não foi possível carregar este curso.'))
  }

  if (!data) return null

  const normalized = normalizeCourse(data)
  normalized.signedCoverUrl = await getSignedCoverUrl(normalized.cover_path)
  return normalized
}

export async function createCourse(input: CreateCourseInput): Promise<Course> {
  assertRateLimit('courses:create', { maxRequests: 15, windowMs: 60_000 })
  const { data, error } = await supabase
    .from('courses')
    .insert({
      goal_id: input.goal_id || null,
      title: input.title.trim(),
      platform: input.platform?.trim() || null,
      description: input.description?.trim() || null,
      access_url: input.access_url?.trim() || null,
      start_date: input.start_date || null,
      expected_end_date: input.expected_end_date || null,
      total_hours: input.total_hours ?? null,
      total_lessons: input.total_lessons ?? null,
      completed_lessons: input.completed_lessons ?? 0,
      cover_color: input.cover_color || 'butter',
      cover_icon: input.cover_icon || 'monitor-play',
    })
    .select(COURSE_COLUMNS)
    .single()

  if (error) {
    throw new Error(getCourseErrorMessage(error, 'Não foi possível cadastrar o curso.'))
  }

  return normalizeCourse(data)
}

export async function updateCourse(
  courseId: string,
  input: UpdateCourseInput,
): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .update({
      goal_id: input.goal_id ?? null,
      title: input.title.trim(),
      platform: input.platform?.trim() || null,
      description: input.description?.trim() || null,
      access_url: input.access_url?.trim() || null,
      start_date: input.start_date || null,
      expected_end_date: input.expected_end_date || null,
      total_hours: input.total_hours ?? null,
      total_lessons: input.total_lessons ?? null,
      completed_lessons: input.completed_lessons ?? 0,
      cover_color: input.cover_color || 'butter',
      cover_icon: input.cover_icon || 'monitor-play',
      ...(input.cover_path !== undefined ? { cover_path: input.cover_path } : {}),
    })
    .eq('id', courseId)
    .select(COURSE_COLUMNS)
    .single()

  if (error) {
    throw new Error(getCourseErrorMessage(error, 'Não foi possível salvar as alterações.'))
  }

  const normalized = normalizeCourse(data)
  normalized.signedCoverUrl = await getSignedCoverUrl(normalized.cover_path)
  return normalized
}

export async function updateCourseStatus(
  courseId: string,
  status: CourseStatus,
): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .update({ status })
    .eq('id', courseId)
    .select(COURSE_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getCourseErrorMessage(error, 'Não foi possível atualizar o status do curso.'),
    )
  }

  const normalized = normalizeCourse(data)
  normalized.signedCoverUrl = await getSignedCoverUrl(normalized.cover_path)
  return normalized
}

export async function updateCourseCompletedLessons(
  courseId: string,
  completedLessons: number,
): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .update({ completed_lessons: Math.max(0, completedLessons) })
    .eq('id', courseId)
    .select(COURSE_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getCourseErrorMessage(error, 'Não foi possível atualizar o progresso das aulas.'),
    )
  }

  const normalized = normalizeCourse(data)
  normalized.signedCoverUrl = await getSignedCoverUrl(normalized.cover_path)
  return normalized
}

export async function uploadCourseCover(
  userId: string,
  courseId: string,
  file: File,
): Promise<Course> {
  assertRateLimit('storage:upload-course-cover', { maxRequests: 5, windowMs: 60_000 })
  const extMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }
  const ext = extMap[file.type] ?? 'jpg'
  const path = `${userId}/${courseId}/cover.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(COVER_BUCKET)
    .upload(path, file, {
      upsert: true,
      contentType: file.type,
    })

  if (uploadError) {
    throw new Error(
      getCourseErrorMessage(uploadError, 'Não foi possível enviar a imagem de capa.'),
    )
  }

  const { data, error: updateError } = await supabase
    .from('courses')
    .update({ cover_path: path })
    .eq('id', courseId)
    .select(COURSE_COLUMNS)
    .single()

  if (updateError) {
    throw new Error(
      getCourseErrorMessage(updateError, 'Não foi possível vincular a capa ao curso.'),
    )
  }

  const normalized = normalizeCourse(data)
  normalized.signedCoverUrl = await getSignedCoverUrl(normalized.cover_path)
  return normalized
}

export async function removeCourseCover(
  courseId: string,
  currentCoverPath: string | null,
): Promise<Course> {
  if (currentCoverPath) {
    await supabase.storage.from(COVER_BUCKET).remove([currentCoverPath])
  }

  const { data, error } = await supabase
    .from('courses')
    .update({ cover_path: null })
    .eq('id', courseId)
    .select(COURSE_COLUMNS)
    .single()

  if (error) {
    throw new Error(
      getCourseErrorMessage(error, 'Não foi possível remover a capa do curso.'),
    )
  }

  return normalizeCourse(data)
}

export async function softDeleteCourse(
  courseId: string,
  deleteOpenActivities = false,
): Promise<boolean> {
  const { data, error } = await supabase.rpc('soft_delete_course', {
    p_course_id: courseId,
    p_delete_open_activities: deleteOpenActivities,
  })

  if (error) {
    throw new Error(getCourseErrorMessage(error, 'Não foi possível excluir o curso.'))
  }

  return Boolean(data)
}

export async function reorderCourses(courseIds: string[]): Promise<void> {
  const { error } = await supabase.rpc('reorder_courses', {
    p_course_ids: courseIds,
  })

  if (error) {
    throw new Error(getCourseErrorMessage(error, 'Não foi possível reordenar os cursos.'))
  }
}
