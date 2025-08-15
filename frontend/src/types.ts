export type Question = {
  id: number
  title: string
  description?: string
  type: 'text' | 'number'
  required: 0 | 1
}

export type Answer = { questionId: number; answer: string | number }
