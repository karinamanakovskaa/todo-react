import { useState, useEffect } from "react";
import "./App.css";
import { supabase } from "./supabase";

type Todo = {
  id: number;
  title: string;
  done: boolean;
};

type Filter = "all" | "active" | "done";

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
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
      .insert({ title: text })
      .select()
      .single();

    if (error) {
      console.error(error);
      return;
    }

    setTodos([...todos, data]);
    setText("");
  }

  /* ← ИЗМЕНЕНО: галочка через базу */
  async function toggleTodo(id: number) {
    const todo = todos.find(t => t.id === id);   // найти задачу, чтобы узнать текущий done
    if (!todo) return;

    const { error } = await supabase
      .from("todos")
      .update({ done: !todo.done })              // поменять done на противоположное
      .eq("id", id);                             // у строки с этим id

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

  /* ← ИЗМЕНЕНО: удаление через базу */
  async function deleteTodo(id: number) {
    const { error } = await supabase
      .from("todos")
      .delete()                                  // удалить
      .eq("id", id);                             // строку с этим id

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

  /* ← ИЗМЕНЕНО: сохранение названия через базу */
  async function saveEdit(id: number) {
    if (editText.trim() === "") return;

    const { error } = await supabase
      .from("todos")
      .update({ title: editText })               // поменять название
      .eq("id", id);                             // у строки с этим id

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

  const visible = todos.filter(todo => {
    if (filter === "active") return !todo.done;
    if (filter === "done") return todo.done;
    return true;
  });

  return (
    <div className="app">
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

export default App;