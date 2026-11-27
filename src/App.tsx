import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import "./App.css";
import { supabase } from "./supabase";
import LoginForm from "./LoginForm";
import TodoList from "./TodoList";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // 1. При открытии: вошёл ли уже кто-то?
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    // 2. Подписка: сообщай о каждом входе и выходе
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // 3. Отписаться, когда App исчезнет
    return () => data.subscription.unsubscribe();
  }, []);

  if (checking) {
    return <p className="info">Loading...</p>;
  }

  if (!session) {
    return <LoginForm />;
  }

  return <TodoList email={session.user.email ?? ""} />;
}

export default App;