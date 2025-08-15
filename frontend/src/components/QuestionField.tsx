import { Question } from '../types'

type Props = {
  q: Question
  value: string | number | undefined
  onChange: (val: string) => void
  error?: string
}

export default function QuestionField({ q, value, onChange, error }: Props) {
  return (
    <div className="mb-5">
      <label className="block font-semibold mb-1">{q.title}{q.required ? ' *' : ''}</label>
      {q.description && <p className="text-xs text-gray-600 mb-2">{q.description}</p>}
      <input
        type={q.type === 'number' ? 'number' : 'text'}
        className="w-full rounded border px-3 py-2 focus:outline-none focus:ring"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={q.type === 'number' ? 'Enter a number' : 'Type here'}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
