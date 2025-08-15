import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { Answer, Question } from '../types'
import { useNavigate } from 'react-router-dom'
import QuestionField from '../components/QuestionField'

export default function Survey() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [errors, setErrors] = useState<Record<number, string>>({})
  const [idx, setIdx] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    api.getQuestions().then(setQuestions)
  }, [])

  const total = questions.length
  const current = questions[idx]

  const progressPct = useMemo(() => total ? Math.round(((idx+1)/total)*100) : 0, [idx, total])

  const handleChange = (qid: number, val: string) => {
    setAnswers(a => ({ ...a, [qid]: val }))
    setErrors(e => ({ ...e, [qid]: '' }))
  }

  const validateCurrent = () => {
    if (!current) return true
    const val = answers[current.id]
    if (current.required && (!val || String(val).trim() === '')) {
      setErrors(e => ({ ...e, [current.id]: 'This field is required' }))
      return false
    }
    if (current.type === 'number' && val && isNaN(Number(val))) {
      setErrors(e => ({ ...e, [current.id]: 'Please enter a valid number' }))
      return false
    }
    return true
  }

  const next = () => {
    if (!validateCurrent()) return
    setIdx(i => Math.min(i+1, total-1))
  }

  const prev = () => setIdx(i => Math.max(i-1, 0))

  const submit = async () => {
    const errs: Record<number, string> = {}
    for (const q of questions) {
      const val = answers[q.id]
      if (q.required && (!val || String(val).trim() === '')) errs[q.id] = 'This field is required'
      if (q.type === 'number' && val && isNaN(Number(val))) errs[q.id] = 'Please enter a valid number'
    }
    setErrors(errs)
    if (Object.keys(errs).length) return

    const payload: Answer[] = questions.map(q => ({
      questionId: q.id,
      answer: answers[q.id] ?? ''
    }))
    const { submissionId } = await api.submit(payload)
    navigate(`/review/${submissionId}`)
  }

  if (!current) return <p>Loading...</p>

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-1">
          <span>Question {idx+1} of {total}</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded">
          <div className="h-2 bg-blue-500 rounded" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <QuestionField
        q={current}
        value={answers[current.id]}
        onChange={(v) => handleChange(current.id, v)}
        error={errors[current.id]}
      />

      <div className="flex gap-2">
        <button onClick={prev} disabled={idx === 0} className="px-4 py-2 rounded border disabled:opacity-50">Previous</button>
        {idx < total - 1 ? (
          <button onClick={next} className="px-4 py-2 rounded bg-blue-600 text-white">Next</button>
        ) : (
          <button onClick={submit} className="px-4 py-2 rounded bg-green-600 text-white">Submit</button>
        )}
      </div>
    </div>
  )
}
