import { useEffect, useMemo, useState } from 'react'
import './App.css'

const TASKS_STORAGE_KEY = 'todo-react-tasks-v1'
const THEME_STORAGE_KEY = 'todo-react-theme-v1'

const PRIORITY_OPTIONS = ['low', 'medium', 'high']

const loadInitialTasks = () => {
  try {
    const stored = localStorage.getItem(TASKS_STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const loadInitialTheme = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function App() {
  const [tasks, setTasks] = useState(loadInitialTasks)
  const [newTask, setNewTask] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [newPriority, setNewPriority] = useState('medium')
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [filter, setFilter] = useState('all')
  const [theme, setTheme] = useState(loadInitialTheme)
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [confettiBurstKey, setConfettiBurstKey] = useState(0)

  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  const addTask = (event) => {
    event.preventDefault()
    const title = newTask.trim()
    if (!title) return

    const task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      dueDate: newDueDate || null,
      priority: newPriority,
    }

    setTasks((currentTasks) => [task, ...currentTasks])
    setNewTask('')
    setNewDueDate('')
    setNewPriority('medium')
  }

  const deleteTask = (taskId) => {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
    if (editingId === taskId) {
      setEditingId(null)
      setEditValue('')
    }
  }

  const toggleTask = (taskId) => {
    setTasks((currentTasks) => {
      let shouldCelebrate = false
      const updated = currentTasks.map((task) => {
        if (task.id !== taskId) return task
        const completed = !task.completed
        if (completed) shouldCelebrate = true
        return { ...task, completed }
      })

      if (shouldCelebrate) {
        setConfettiBurstKey((current) => current + 1)
      }

      return updated
    })
  }

  const startEditing = (task) => {
    setEditingId(task.id)
    setEditValue(task.title)
  }

  const saveEdit = (taskId) => {
    const title = editValue.trim()
    if (!title) {
      deleteTask(taskId)
      return
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, title } : task)),
    )
    setEditingId(null)
    setEditValue('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditValue('')
  }

  const clearCompleted = () => {
    setTasks((currentTasks) => currentTasks.filter((task) => !task.completed))
  }

  const reorderTasks = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return

    setTasks((currentTasks) => {
      const sourceIndex = currentTasks.findIndex((task) => task.id === fromId)
      const targetIndex = currentTasks.findIndex((task) => task.id === toId)

      if (sourceIndex === -1 || targetIndex === -1) return currentTasks

      const reordered = [...currentTasks]
      const [moved] = reordered.splice(sourceIndex, 1)
      reordered.splice(targetIndex, 0, moved)
      return reordered
    })
  }

  const formatDueDate = (isoDate) => {
    if (!isoDate) return 'No due date'
    const date = new Date(`${isoDate}T00:00:00`)
    return Number.isNaN(date.getTime()) ? 'No due date' : date.toLocaleDateString()
  }

  const remainingCount = useMemo(
    () => tasks.filter((task) => !task.completed).length,
    [tasks],
  )

  const completedCount = tasks.length - remainingCount

  const visibleTasks = useMemo(() => {
    if (filter === 'active') {
      return tasks.filter((task) => !task.completed)
    }
    if (filter === 'completed') {
      return tasks.filter((task) => task.completed)
    }
    return tasks
  }, [filter, tasks])

  return (
    <main className={`app ${theme}`}>
      <div className="floating-icons" aria-hidden="true">
        <span className="icon icon-star">⭐</span>
        <span className="icon icon-book">📘</span>
        <span className="icon icon-pencil">✏️</span>
      </div>

      <section className="todo-card">
        {confettiBurstKey > 0 && (
          <div key={confettiBurstKey} className="confetti-burst" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        )}
        <header>
          <div className="header-row">
            <h1>React Todo App</h1>
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </button>
          </div>
          <p>Add, edit, complete, and remove tasks quickly.</p>
        </header>

        <form className="todo-form" onSubmit={addTask}>
          <input
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            type="text"
            placeholder="Add a new task..."
            aria-label="New task"
          />
          <input
            value={newDueDate}
            onChange={(event) => setNewDueDate(event.target.value)}
            type="date"
            aria-label="Due date"
          />
          <select
            value={newPriority}
            onChange={(event) => setNewPriority(event.target.value)}
            aria-label="Task priority"
          >
            {PRIORITY_OPTIONS.map((priority) => (
              <option key={priority} value={priority}>
                {priority[0].toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
          <button type="submit">Add</button>
        </form>

        <div className="todo-filters">
          <button
            type="button"
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={filter === 'active' ? 'active' : ''}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            type="button"
            className={filter === 'completed' ? 'active' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        <ul className="todo-list">
          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className={`${task.completed ? 'completed' : ''} priority-${task.priority}`}
              draggable
              onDragStart={() => setDraggedTaskId(task.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                reorderTasks(draggedTaskId, task.id)
                setDraggedTaskId(null)
              }}
              onDragEnd={() => setDraggedTaskId(null)}
            >
              <label>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                />
              </label>

              {editingId === task.id ? (
                <input
                  className="edit-input"
                  value={editValue}
                  onChange={(event) => setEditValue(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') saveEdit(task.id)
                    if (event.key === 'Escape') cancelEdit()
                  }}
                  autoFocus
                />
              ) : (
                <div className="task-meta">
                  <span>{task.title}</span>
                  <small>
                    Due: {formatDueDate(task.dueDate)} | Priority:{' '}
                    {task.priority[0].toUpperCase() + task.priority.slice(1)}
                  </small>
                </div>
              )}

              <div className="actions">
                {editingId === task.id ? (
                  <>
                    <button type="button" onClick={() => saveEdit(task.id)}>
                      Save
                    </button>
                    <button type="button" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => startEditing(task)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => deleteTask(task.id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>

        {tasks.length === 0 && <p className="empty-state">No tasks yet. Add your first one.</p>}

        <footer className="todo-footer">
          <span>
            {remainingCount} remaining, {completedCount} completed
          </span>
          <button
            type="button"
            onClick={clearCompleted}
            disabled={completedCount === 0}
          >
            Clear completed
          </button>
        </footer>
      </section>
    </main>
  )
}

export default App
