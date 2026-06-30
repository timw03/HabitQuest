import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { ensureProfile, fetchProfile, trialDaysLeft } from "./lib/db";
import Auth from "./components/Auth";
import HabitTracker from "./components/HabitTracker";
import PaywallModal from "./components/PaywallModal";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = noch nicht geprüft
  const [profile, setProfile] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  // Session beobachten
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) {
        setProfile(null);
        setProfileLoaded(false);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Profil laden/anlegen, sobald eingeloggt
  useEffect(() => {
    if (!session) return;
    (async () => {
      await ensureProfile(session.user.id);
      const p = await fetchProfile(session.user.id);
      setProfile(p);
      setProfileLoaded(true);
    })();
  }, [session]);

  if (session === undefined) {
    return <FullScreenLoading />;
  }

  if (!session) {
    return <Auth />;
  }

  if (!profileLoaded) {
    return <FullScreenLoading />;
  }

  const daysLeft = trialDaysLeft(profile);
  const isPaid = !!profile?.is_paid;
  const locked = !isPaid && daysLeft <= 0;

  return (
    <>
      <HabitTracker userId={session.user.id} trialDaysLeft={daysLeft} isPaid={isPaid} />
      {locked && <PaywallModal dismissible={false} />}
    </>
  );
}

function FullScreenLoading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#15151A",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#6B6B78",
        fontFamily: "'Inter', sans-serif",
        fontSize: 14,
      }}
    >
      Lädt …
    </div>
  );
}
