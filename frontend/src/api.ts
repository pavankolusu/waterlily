import axios from 'axios'
const API_BASE = 'http://localhost:4000/api'

export const api = {
  async health() { return (await axios.get(`${API_BASE}/health`)).data },
  async getQuestions() { return (await axios.get(`${API_BASE}/questions`)).data },
  async submit(answers: { questionId: number; answer: string | number }[]) {
    return (await axios.post(`${API_BASE}/submissions`, { answers })).data as { submissionId: number }
  },
  async getSubmission(submissionId: string | number) {
    return (await axios.get(`${API_BASE}/submissions/${submissionId}`)).data
  }
}
