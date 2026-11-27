import { useState } from "react";
import { supabase } from "./supabase";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Account created!");
    }
  }

  async function logIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage(error.message);
    }
  }

  return (
    <div className="app">
      <h1>My Todo List</h1>

      <form
        className="login-form"
        onSubmit={(e) => {
          e.preventDefault();
          logIn();
        }}
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 characters)"
        />

        <div className="login-buttons">
          <button type="submit">Log in</button>
          <button type="button" className="edit-btn" onClick={signUp}>
            Sign up
          </button>
        </div>
      </form>

      {message && <p className="info">{message}</p>}
    </div>
  );
}

export default LoginForm;