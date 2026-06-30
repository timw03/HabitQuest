import React, { useState, useEffect } from "react";
import { Flame, Plus, Trash2, Dumbbell, BookOpen, Droplet, Moon, Brain, Heart, X, Check, Sparkles, LogOut } from "lucide-react";
import { fetchHabits, insertHabit, updateHabit, deleteHabitRow } from "../lib/db";
import { supabase } from "../lib/supabase";

const SKILL_TEMPLATES = [
  { key: "sport", label: "Sport", icon: Dumbbell, color: "#5FA777" },
  { key: "reading", label: "Lesen", icon: BookOpen, color: "#5B8DBE" },
  { key: "water", label: "Wasser", icon: Droplet, color: "#4FB8B0" },
  { key: "sleep", label: "Schlaf", icon: Moon, color: "#8B7FC7" },
  { key: "mind", label: "Fokus", icon: Brain, color: "#C77F5F" },
  { key: "health", label: "Gesundheit", icon: Heart, color: "#D4607A" },
];

const XP_PER_CHECK = 15;
const LEVEL_BASE = 60;

function xpForLevel(level) {
  return Math.round(LEVEL_BASE * Math.pow(1.18, level - 1));
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function HabitTracker({ userId, trialDaysLeft, isPaid }) {
  const [habits, setHabits] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSkill, setNewSkill] = useState("sport");
  const [celebrate, setCelebrate] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await fetchHabits(userId);
      setHabits(data);
      setLoaded(true);
    })();
  }, [userId]);

  const today = todayKey();
  const totalLevel = habits.reduce((sum, h) => sum + h.level, 0);
  const totalXp = habits.reduce((sum, h) => sum + h.xp, 0);
  const overallLevel = Math.max(1, Math.round(totalLevel / Math.max(1, habits.length)));

  function computeStreak(log, refDay) {
    let streak = 0;
    let cursor = new Date(refDay);
    while (true) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      if (log[key]) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  async function toggleHabit(id) {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    const didToday = !!habit.log[today];
    const newLog = { ...habit.log };

    let updated;
    if (didToday) {
      delete newLog[today];
      const newXp = Math.max(0, habit.xp - XP_PER_CHECK);
      updated = { ...habit, log: newLog, xp: newXp, streak: computeStreak(newLog, today) };
    } else {
      newLog[today] = true;
      let newXp = habit.xp + XP_PER_CHECK;
      let newLevel = habit.level;
      let leveledUp = false;
      let needed = xpForLevel(newLevel);
      while (newXp >= needed) {
        newXp -= needed;
        newLevel += 1;
        leveledUp = true;
        needed = xpForLevel(newLevel);
      }
      updated = { ...habit, log: newLog, xp: newXp, level: newLevel, streak: computeStreak(newLog, today) };

      setTimeout(() => {
        setCelebrate({ id, type: leveledUp ? "levelup" : "check", level: newLevel });
        setTimeout(() => setCelebrate(null), leveledUp ? 1600 : 700);
      }, 10);
    }

    setHabits((prev) => prev.map((h) => (h.id === id ? updated : h)));
    await updateHabit(id, updated);
  }

  async function addHabit() {
    const name = newName.trim();
    if (!name) return;
    const created = await insertHabit(userId, {
      name,
      skillKey: newSkill,
      level: 1,
      xp: 0,
      streak: 0,
      log: {},
    });
    if (created) setHabits((prev) => [...prev, created]);
    setNewName("");
    setNewSkill("sport");
    setShowAdd(false);
  }

  async function deleteHabit(id) {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setConfirmDelete(null);
    await deleteHabitRow(id);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  if (!loaded) {
    return (
      <div style={styles.root}>
        <div style={{ ...styles.center, color: "#8A8A99", fontFamily: "'Space Grotesk', sans-serif" }}>
          Lade deinen Fortschritt …
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div>
            <div style={styles.eyebrow}>CHARAKTER-LEVEL</div>
            <div style={styles.bigLevel}>{overallLevel}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
            <div style={styles.headerStat}>
              <Sparkles size={16} color="#E8B339" style={{ marginRight: 6 }} />
              <span style={{ color: "#E8B339", fontWeight: 600 }}>{totalXp}</span>
              <span style={{ color: "#6B6B78", marginLeft: 4 }}>Gesamt-XP</span>
            </div>
            <button onClick={handleSignOut} style={styles.signOutBtn}>
              <LogOut size={12} style={{ marginRight: 4 }} />
              Abmelden
            </button>
          </div>
        </div>
        <div style={styles.headerSub}>
          {habits.length} aktive Skills
          {!isPaid && trialDaysLeft > 0 && (
            <span style={styles.trialBadge}>• Noch {trialDaysLeft} Tag{trialDaysLeft === 1 ? "" : "e"} Testphase</span>
          )}
        </div>
      </div>

      <div style={styles.list}>
        {habits.map((h) => {
          const tmpl = SKILL_TEMPLATES.find((t) => t.key === h.skillKey) || SKILL_TEMPLATES[0];
          const Icon = tmpl.icon;
          const needed = xpForLevel(h.level);
          const pct = Math.min(100, Math.round((h.xp / needed) * 100));
          const didToday = !!h.log[today];
          const isCelebrating = celebrate && celebrate.id === h.id;

          return (
            <div
              key={h.id}
              style={{
                ...styles.card,
                borderColor: isCelebrating ? tmpl.color : "#26262E",
                boxShadow: isCelebrating ? `0 0 0 1px ${tmpl.color}55, 0 0 24px ${tmpl.color}33` : "none",
                transition: "border-color .25s ease, box-shadow .25s ease",
              }}
            >
              <button onClick={() => setConfirmDelete(h.id)} style={styles.deleteBtn} aria-label="Gewohnheit löschen">
                <X size={14} color="#54545F" />
              </button>

              <div style={styles.cardTop}>
                <div style={{ ...styles.iconWrap, background: `${tmpl.color}1A`, borderColor: `${tmpl.color}55` }}>
                  <Icon size={20} color={tmpl.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={styles.habitName}>{h.name}</div>
                  <div style={styles.habitMeta}>
                    <span style={{ color: tmpl.color, fontWeight: 600 }}>Lvl {h.level}</span>
                    {h.streak > 0 && (
                      <span style={styles.streakPill}>
                        <Flame size={12} color="#E8B339" style={{ marginRight: 3 }} />
                        {h.streak}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => toggleHabit(h.id)}
                  style={{
                    ...styles.checkBtn,
                    background: didToday ? tmpl.color : "transparent",
                    borderColor: didToday ? tmpl.color : "#3A3A44",
                  }}
                  aria-pressed={didToday}
                  aria-label={didToday ? "Heute erledigt, antippen um zurückzusetzen" : "Als heute erledigt markieren"}
                >
                  {didToday && <Check size={18} color="#15151A" strokeWidth={3} />}
                </button>
              </div>

              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.barFill,
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${tmpl.color}99, ${tmpl.color})`,
                  }}
                />
              </div>
              <div style={styles.xpLabel}>
                {h.xp} / {needed} XP
              </div>

              {isCelebrating && celebrate.type === "levelup" && (
                <div style={{ ...styles.levelUpToast, color: tmpl.color, borderColor: tmpl.color }}>
                  Level Up → {celebrate.level}
                </div>
              )}
            </div>
          );
        })}

        {habits.length === 0 && (
          <div style={styles.emptyState}>Noch keine Gewohnheiten. Leg deine erste an und sammle XP.</div>
        )}
      </div>

      <button style={styles.addBtn} onClick={() => setShowAdd(true)}>
        <Plus size={18} style={{ marginRight: 6 }} />
        Neue Gewohnheit
      </button>

      {showAdd && (
        <div style={styles.modalOverlay} onClick={() => setShowAdd(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Neue Gewohnheit</div>
            <input
              autoFocus
              style={styles.input}
              placeholder="z.B. 10 Min Meditation"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addHabit();
              }}
            />
            <div style={styles.skillGrid}>
              {SKILL_TEMPLATES.map((t) => {
                const Icon = t.icon;
                const active = newSkill === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setNewSkill(t.key)}
                    style={{
                      ...styles.skillOption,
                      borderColor: active ? t.color : "#2C2C35",
                      background: active ? `${t.color}1A` : "transparent",
                    }}
                  >
                    <Icon size={16} color={t.color} style={{ marginRight: 6 }} />
                    <span style={{ color: active ? "#EDEDF2" : "#9A9AA6", fontSize: 13 }}>{t.label}</span>
                  </button>
                );
              })}
            </div>
            <div style={styles.modalActions}>
              <button style={styles.btnGhost} onClick={() => setShowAdd(false)}>
                Abbrechen
              </button>
              <button style={styles.btnPrimary} onClick={addHabit}>
                Hinzufügen
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div style={styles.modalOverlay} onClick={() => setConfirmDelete(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Gewohnheit löschen?</div>
            <div style={{ color: "#9A9AA6", fontSize: 14, marginBottom: 18 }}>
              Levelfortschritt und Streak gehen dabei verloren.
            </div>
            <div style={styles.modalActions}>
              <button style={styles.btnGhost} onClick={() => setConfirmDelete(null)}>
                Abbrechen
              </button>
              <button style={styles.btnDanger} onClick={() => deleteHabit(confirmDelete)}>
                <Trash2 size={14} style={{ marginRight: 6 }} />
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100%",
    background: "#15151A",
    color: "#EDEDF2",
    fontFamily: "'Inter', sans-serif",
    padding: "20px 16px 90px",
    maxWidth: 480,
    margin: "0 auto",
    boxSizing: "border-box",
  },
  center: { display: "flex", justifyContent: "center", alignItems: "center", height: 200 },
  header: { marginBottom: 22, paddingBottom: 18, borderBottom: "1px solid #26262E" },
  headerTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-end" },
  eyebrow: {
    fontSize: 11,
    letterSpacing: "0.12em",
    color: "#6B6B78",
    fontFamily: "'Space Grotesk', sans-serif",
    marginBottom: 2,
  },
  bigLevel: { fontFamily: "'Space Grotesk', sans-serif", fontSize: 44, fontWeight: 700, color: "#E8B339", lineHeight: 1 },
  headerStat: { display: "flex", alignItems: "center", fontSize: 14 },
  headerSub: { marginTop: 6, fontSize: 13, color: "#6B6B78" },
  trialBadge: { color: "#E8B339", marginLeft: 6 },
  signOutBtn: {
    display: "flex",
    alignItems: "center",
    background: "transparent",
    border: "1px solid #2C2C35",
    color: "#6B6B78",
    borderRadius: 8,
    padding: "4px 8px",
    fontSize: 11,
    cursor: "pointer",
    fontFamily: "'Inter', sans-serif",
  },
  list: { display: "flex", flexDirection: "column", gap: 12 },
  card: { position: "relative", background: "#1C1C22", border: "1px solid #26262E", borderRadius: 14, padding: "14px 16px 12px" },
  deleteBtn: { position: "absolute", top: 10, right: 10, background: "transparent", border: "none", cursor: "pointer", padding: 4, display: "flex" },
  cardTop: { display: "flex", alignItems: "center", gap: 12, marginBottom: 10 },
  iconWrap: { width: 38, height: 38, borderRadius: 10, border: "1px solid", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  habitName: { fontSize: 15, fontWeight: 600, color: "#EDEDF2", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  habitMeta: { display: "flex", alignItems: "center", gap: 8, marginTop: 2, fontSize: 12, fontFamily: "'Space Grotesk', sans-serif" },
  streakPill: { display: "inline-flex", alignItems: "center", color: "#C9C9D2", background: "#26262E", borderRadius: 20, padding: "2px 8px 2px 6px" },
  checkBtn: { width: 32, height: 32, borderRadius: "50%", border: "2px solid", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, transition: "background .15s ease, border-color .15s ease" },
  barTrack: { height: 7, borderRadius: 4, background: "#0F0F13", overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4, transition: "width .35s ease" },
  xpLabel: { marginTop: 5, fontSize: 11, color: "#54545F", fontFamily: "'Space Grotesk', sans-serif" },
  levelUpToast: { position: "absolute", top: -10, right: 14, background: "#1C1C22", border: "1px solid", borderRadius: 20, padding: "3px 12px", fontSize: 11, fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif" },
  emptyState: { textAlign: "center", color: "#54545F", fontSize: 14, padding: "40px 20px", border: "1px dashed #2C2C35", borderRadius: 14 },
  addBtn: { position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", width: "calc(100% - 32px)", maxWidth: 448, background: "#E8B339", color: "#15151A", border: "none", borderRadius: 12, padding: "13px 0", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontFamily: "'Inter', sans-serif" },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(10,10,12,0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 50 },
  modal: { background: "#1C1C22", border: "1px solid #2C2C35", borderRadius: 16, padding: 20, width: "100%", maxWidth: 360 },
  modalTitle: { fontSize: 16, fontWeight: 600, marginBottom: 14, fontFamily: "'Space Grotesk', sans-serif" },
  input: { width: "100%", background: "#15151A", border: "1px solid #2C2C35", borderRadius: 10, padding: "11px 12px", color: "#EDEDF2", fontSize: 14, marginBottom: 14, boxSizing: "border-box", fontFamily: "'Inter', sans-serif" },
  skillGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 },
  skillOption: { display: "flex", alignItems: "center", border: "1px solid", borderRadius: 10, padding: "8px 10px", cursor: "pointer", background: "transparent" },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: 8 },
  btnGhost: { background: "transparent", border: "1px solid #2C2C35", color: "#9A9AA6", borderRadius: 10, padding: "9px 16px", fontSize: 13, cursor: "pointer", fontFamily: "'Inter', sans-serif" },
  btnPrimary: { background: "#E8B339", border: "none", color: "#15151A", borderRadius: 10, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" },
  btnDanger: { display: "flex", alignItems: "center", background: "#D4607A", border: "none", color: "#15151A", borderRadius: 10, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" },
};
