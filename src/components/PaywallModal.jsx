import React, { useState } from "react";
import { Lock, Check, Loader2 } from "lucide-react";

// WICHTIG: STRIPE_PAYMENT_LINK musst du durch deinen eigenen Stripe Payment
// Link ersetzen, sobald dein Stripe-Konto eingerichtet ist.
// Anleitung dazu bekommst du separat.
const STRIPE_PAYMENT_LINK = " https://buy.stripe.com/test_eVq00kgdCgs93qY80X6J200";

export default function PaywallModal({ onClose, dismissible }) {
  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {dismissible && (
          <button style={styles.closeBtn} onClick={onClose} aria-label="Schliessen">
            ✕
          </button>
        )}

        <div style={styles.iconWrap}>
          <Lock size={22} color="#E8B339" />
        </div>

        <div style={styles.title}>Deine Testphase ist vorbei</div>
        <div style={styles.subtitle}>
          Schalte HabitQuest dauerhaft frei — einmalig zahlen, für immer nutzen. Kein Abo.
        </div>

        <div style={styles.priceRow}>
          <span style={styles.price}>CHF 9.90</span>
          <span style={styles.priceNote}>einmalig</span>
        </div>

        <ul style={styles.featureList}>
          <Feature text="Unbegrenzt viele Gewohnheiten" />
          <Feature text="Alle Skills & Level-Fortschritt" />
          <Feature text="Synchronisation über alle Geräte" />
        </ul>

        <a href={STRIPE_PAYMENT_LINK} style={styles.payBtn} target="_blank" rel="noopener noreferrer">
          Jetzt freischalten
        </a>
      </div>
    </div>
  );
}

function Feature({ text }) {
  return (
    <li style={styles.featureItem}>
      <Check size={14} color="#5FA777" style={{ marginRight: 8, flexShrink: 0 }} />
      {text}
    </li>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(10,10,12,0.8)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    zIndex: 100,
  },
  modal: {
    position: "relative",
    background: "#1C1C22",
    border: "1px solid #2C2C35",
    borderRadius: 18,
    padding: "28px 24px",
    width: "100%",
    maxWidth: 360,
    textAlign: "center",
    fontFamily: "'Inter', sans-serif",
  },
  closeBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    background: "transparent",
    border: "none",
    color: "#54545F",
    cursor: "pointer",
    fontSize: 14,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    background: "#E8B3391A",
    border: "1px solid #E8B33955",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
  },
  title: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 18,
    fontWeight: 700,
    color: "#EDEDF2",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: "#9A9AA6",
    lineHeight: 1.5,
    marginBottom: 20,
  },
  priceRow: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "center",
    gap: 6,
    marginBottom: 18,
  },
  price: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 28,
    fontWeight: 700,
    color: "#E8B339",
  },
  priceNote: {
    fontSize: 12,
    color: "#6B6B78",
  },
  featureList: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 22px",
    textAlign: "left",
    display: "inline-block",
  },
  featureItem: {
    display: "flex",
    alignItems: "center",
    fontSize: 13,
    color: "#C9C9D2",
    marginBottom: 8,
  },
  payBtn: {
    display: "block",
    width: "100%",
    background: "#E8B339",
    color: "#15151A",
    borderRadius: 10,
    padding: "13px 0",
    fontSize: 14,
    fontWeight: 600,
    textDecoration: "none",
    boxSizing: "border-box",
  },
};

