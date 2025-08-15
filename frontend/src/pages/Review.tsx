import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'

export default function Review() {
  const { submissionId } = useParams()
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    if (submissionId) api.getSubmission(submissionId).then(setData)
  }, [submissionId])

  if (!data) return <p>Loading...</p>

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Your Submission #{data.submission.id}</h2>
      <p className="text-sm text-gray-600 mb-4">Submitted at {data.submission.createdAt}</p>
      <div className="space-y-4">
        {data.items.map((item: any) => (
          <div key={item.questionId} className="border rounded p-3 bg-white">
            <p className="font-semibold">{item.title}</p>
            {item.description && <p className="text-xs text-gray-600">{item.description}</p>}
            <p className="mt-2"><span className="text-gray-600">Answer:</span> {item.answer || '—'}</p>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <Link to="/" className="underline">Back to survey</Link>
      </div>
    </div>
  )
}
