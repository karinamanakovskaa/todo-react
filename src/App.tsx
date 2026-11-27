import { useState, useEffect } from "react";
import "./App.css";                                              // ← подключить стили

type Todo = {
  id: number;
  title: string;
  done: boolean;
};

type Filter = "all" | "active" | "done";

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      return JSON.parse(saved);
    }
    return [
      { id: 1, title: "Buy milk", done: false },
      { id: 2, title: "Charge the car", done: true },
      { id: 3, title: "Do the dishes", done: false },
    ];
  });
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  function addTodo() {
    if (text.trim() === "") return;
    const newTodo: Todo = {
      id: Date.now(),
      title: text,
      done: false,
    };

    setTodos([...todos, newTodo]);
    setText("");
  }

  function toggleTodo(id: number) {
    setTodos(
      todos.map(todo =>
        todo.id === id ? { ...todo, done: !todo.done } : todo
      )
    );
  }

  function deleteTodo(id: number) {
    setTodos(todos.filter(todo => todo.id !== id));
  }

  function startEdit(todo: Todo) {
    setEditingId(todo.id);
    setEditText(todo.title);
  }

  function saveEdit(id: number) {
    if (editText.trim() === "") return;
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

      {todos.length === 0 && <p className="info">No tasks yet</p>}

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