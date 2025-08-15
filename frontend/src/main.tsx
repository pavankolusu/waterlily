import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App'
import Survey from './pages/Survey'
import Review from './pages/Review'

const router = createBrowserRouter([
  { path: '/', element: <App />,
    children: [
      { index: true, element: <Survey /> },
      { path: 'review/:submissionId', element: <Review /> }
    ]
  }
])

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
