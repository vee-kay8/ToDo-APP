import { useEffect, useMemo, useState } from 'react'
import { createTask, deleteTask, getTasks, updateTask } from './api'
import './App.css'

const initialForm = {
  title: '',
  description: '',
}

function App() {
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  )

  async function loadTasks(options = { withLoading: true }) {
    if (options.withLoading) {
      setLoading(true)
    }
    setError('')
    try {
      const data = await getTasks()
      setTasks(data)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks({ withLoading: false })
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      setError('Please enter a task title.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const newTask = await createTask(form)
      setTasks((currentTasks) => [newTask, ...currentTasks])
      setForm(initialForm)
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(task) {
    setError('')
    try {
      const updatedTask = await updateTask(task.id, {
        completed: !task.completed,
      })
      setTasks((currentTasks) =>
        currentTasks.map((item) => (item.id === task.id ? updatedTask : item))
      )
    } catch (toggleError) {
      setError(toggleError.message)
    }
  }

  async function handleDelete(taskId) {
    setError('')
    try {
      await deleteTask(taskId)
      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId)
      )
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Software Team Delivery</p>
        <h1>Daily Mission Board</h1>
        <p className="subtitle">
          A multi-tier ToDo app ready for cloud deployment.
        </p>
      </header>

      <section className="status-grid" aria-label="Task summary">
        <article className="status-card">
          <h2>Total Tasks</h2>
          <p>{tasks.length}</p>
        </article>
        <article className="status-card">
          <h2>Completed</h2>
          <p>{completedCount}</p>
        </article>
        <article className="status-card">
          <h2>Open</h2>
          <p>{tasks.length - completedCount}</p>
        </article>
      </section>

      <section className="panel">
        <h2>Create a task</h2>
        <form onSubmit={handleSubmit} className="task-form">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={(event) =>
              setForm((currentForm) => ({
                ...currentForm,
                title: event.target.value,
              }))
            }
            placeholder="Write deployment checklist"
            maxLength={140}
          />

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={(event) =>
              setForm((currentForm) => ({
                ...currentForm,
                description: event.target.value,
              }))
            }
            rows={4}
            placeholder="Add context, acceptance criteria, or next action"
            maxLength={500}
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Add Task'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <h2>Task queue</h2>
          <button
            type="button"
            className="ghost"
            onClick={() => loadTasks({ withLoading: true })}
          >
            Refresh
          </button>
        </div>

        {error ? <p className="error-message">{error}</p> : null}
        {loading ? <p className="loading">Loading tasks...</p> : null}

        {!loading && !tasks.length ? (
          <p className="empty-state">
            No tasks yet. Create one to start your deployment workflow.
          </p>
        ) : null}

        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={task.completed ? 'done' : ''}>
              <div className="task-content">
                <h3>{task.title}</h3>
                {task.description ? <p>{task.description}</p> : null}
              </div>
              <div className="task-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => handleToggle(task)}
                >
                  {task.completed ? 'Reopen' : 'Complete'}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDelete(task.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default App
