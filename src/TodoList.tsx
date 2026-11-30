import { useState, useEffect } from "react";
import "./App.css";
import { supabase } from "./supabase";

type Priority = "low" | "medium" | "high"; /* ← НОВОЕ */

type Todo = {
  id: number;
  title: string;
  done: boolean;
  priority: Priority; /* ← НОВОЕ */
};

type Filter = "all" | "active" | "done";

/* ← НОВОЕ: порядок сортировки, сначала важные */
const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function TodoList({ email }: { email: string }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium"); /* ← НОВОЕ */
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    async function loadTodos() {
      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("created_at");

      if (error) {
        console.error(error);
      } else {
        setTodos(data);
      }
      setLoading(false);
    }

    loadTodos();
  }, []);

  async function addTodo() {
    if (text.trim() === "") return;

    const { data, error } = await supabase
      .from("todos")
      .insert({ title: text, priority }) /* ← ИЗМЕНЕНО: + priority */
      .select()
      .single();

    if (error) {
      console.error(error);
      return;
    }

    setTodos([...todos, data]);
    setText("");
  }

  async function toggleTodo(id: number) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const { error } = await supabase
      .from("todos")
      .update({ done: !todo.done })
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    setTodos(
      todos.map(t =>
        t.id === id ? { ...t, done: !t.done } : t
      )
    );
  }

  async function deleteTodo(id: number) {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    setTodos(todos.filter(todo => todo.id !== id));
  }

  function startEdit(todo: Todo) {
    setEditingId(todo.id);
    setEditText(todo.title);
  }

  async function saveEdit(id: number) {
    if (editText.trim() === "") return;

    const { error } = await supabase
      .from("todos")
      .update({ title: editText })
      .eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    setTodos(
      todos.map(todo =>
        todo.id === id ? { ...todo, title: editText } : todo
      )
    );
    setEditingId(null);
  }

  const left = todos.filter(todo => !todo.done).length;

  const visible = todos
    .filter(todo => {
      if (filter === "active") return !todo.done;
      if (filter === "done") return todo.done;
      return true;
    })
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]); /* ← НОВОЕ */

  return (
    <div className="app">
      <div className="user-bar">
        <span>{email}</span>
        <button className="edit-btn" onClick={() => supabase.auth.signOut()}>
          Log out
        </button>
      </div>

      <h1>My Todo List</h1>

      <form
        className="add-form"
        onSubmit={(e) => {
          e.preventDefault();
          addTodo();
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="New task"
        />
        {/* ← НОВОЕ: выбор приоритета */}
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <div className="filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          className={filter === "active" ? "active" : ""}
          onClick={() => setFilter("active")}
        >
          Active
        </button>
        <button
          className={filter === "done" ? "active" : ""}
          onClick={() => setFilter("done")}
        >
          Done
        </button>
      </div>

      {loading && <p className="info">Loading...</p>}
      {!loading && todos.length === 0 && <p className="info">No tasks yet</p>}

      <ul className="todo-list">
        {visible.map(todo => (
          <li
            key={todo.id}
            className={todo.done ? "todo-item done" : "todo-item"}
          >
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() => toggleTodo(todo.id)}
            />

            {/* ← НОВОЕ: цветная метка приоритета */}
            <span className={`priority priority-${todo.priority}`}>
              {todo.priority}
            </span>

            {editingId === todo.id ? (
              <>
                <input
                  className="edit-input"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <button onClick={() => saveEdit(todo.id)}>Save</button>
              </>
            ) : (
              <>
                <span className="title">{todo.title}</span>
                <button className="edit-btn" onClick={() => startEdit(todo)}>
                  Edit
                </button>
              </>
            )}

            <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>

      <p className="info">Left: {left}</p>
    </div>
  );
}

export default TodoList;