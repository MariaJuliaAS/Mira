import {
  Award,
  Briefcase,
  Cross,
  GraduationCap,
  Landmark,
  Tag,
} from 'lucide-react'

interface CategoryIconProps {
  category: string
  className?: string
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const normalized = category
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  if (
    normalized.includes('processo') ||
    normalized.includes('vestibular') ||
    normalized.includes('enem')
  ) {
    return <GraduationCap className={className} />
  }
  if (
    normalized.includes('vaga') ||
    normalized.includes('emprego') ||
    normalized.includes('carreira')
  ) {
    return <Briefcase className={className} />
  }
  if (normalized.includes('residencia') || normalized.includes('medica')) {
    return <Cross className={className} />
  }
  if (normalized.includes('certific') || normalized.includes('exame')) {
    return <Award className={className} />
  }
  if (normalized.includes('concurso')) {
    return <Landmark className={className} />
  }
  return <Tag className={className} />
}
