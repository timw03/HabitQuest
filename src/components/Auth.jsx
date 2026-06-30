import React, { useState } from "react";
import { Swords, Mail, Lock, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function Auth() {
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setInfo("Konto erstellt. Falls Bestätigung aktiviert ist, check deine E-Mails.");
      }
    } catch (err) {
      setError(translateError(err.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        <div style={styles.logoRow}>
          <Swords size={26} color="#E8B339" />
          <span style={styles.logoText}>HabitQuest</span>
        </div>
        <div style={styles.subtitle}>
          {mode === "signin" ? "Willkommen zurück, Held." : "Erstelle deinen Charakter."}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={styles.inputWrap}>
            <Mail size={16} color="#6B6B78" style={styles.inputIcon} />
            <input
              type="email"
              required
              placeholder="E-Mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputWrap}>
            <Lock size={16} color="#6B6B78" style={styles.inputIcon} />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Passwort"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}
          {info && <div style={styles.info}>{info}</div>}

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? (
              <Loader2 size={16} className="spin" style={{ animation: "spin 1s linear infinite" }} />
            ) : mode === "signin" ? (
              "Anmelden"
            ) : (
              "Konto erstellen"
            )}
          </button>
        </form>

        <div style={styles.switchRow}>
          {mode === "signin" ? (
            <>
              Noch kein Konto?{" "}
              <button style={styles.linkBtn} onClick={() => setMode("signup")}>
                Jetzt registrieren
              </button>
            </>
          ) : (
            <>
              Schon ein Konto?{" "}
              <button style={styles.linkBtn} onClick={() => setMode("signin")}>
                Anmelden
              </button>
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function translateError(msg) {
  if (!msg) return "Etwas ist schiefgelaufen. Versuch's nochmal.";
  if (msg.includes("Invalid login credentials")) return "E-Mail oder Passwort ist falsch.";
  if (msg.includes("already registered")) return "Diese E-Mail ist bereits registriert.";
  if (msg.includes("Password should be")) return "Passwort muss mindestens 6 Zeichen haben.";
  return msg;
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#15151A",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Inter', sans-serif",
    padding: 20,
  },
  card: {
    background: "#1C1C22",
    border: "1px solid #26262E",
    borderRadius: 16,
    padding: 28,
    width: "100%",
    maxWidth: 360,
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  logoText: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 20,
    fontWeight: 700,
    color: "#EDEDF2",
  },
  subtitle: {
    color: "#6B6B78",
    fontSize: 13,
    marginBottom: 22,
  },
  inputWrap: {
    position: "relative",
    marginBottom: 12,
  },
  inputIcon: {
    position: "absolute",
    left: 12,
    top: "50%",
    transform: "translateY(-50%)",
  },
  input: {
    width: "100%",
    background: "#15151A",
    border: "1px solid #2C2C35",
    borderRadius: 10,
    padding: "11px 12px 11px 36px",
    color: "#EDEDF2",
    fontSize: 14,
    boxSizing: "border-box",
    fontFamily: "'Inter', sans-serif",
  },
  error: {
    color: "#D4607A",
    fontSize: 13,
    marginBottom: 12,
  },
  info: {
    color: "#5FA777",
    fontSize: 13,
    marginBottom: 12,
  },
  submitBtn: {
    width: "100%",
    background: "#E8B339",
    border: "none",
    color: "#15151A",
    borderRadius: 10,
    padding: "12px 0",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Inter', sans-serif",
  },
  switchRow: {
    marginTop: 18,
    fontSize: 13,
    color: "#6B6B78",
    textAlign: "center",
  },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#E8B339",
    cursor: "pointer",
    fontSize: 13,
    padding: 0,
    fontFamily: "'Inter', sans-serif",
  },
};
