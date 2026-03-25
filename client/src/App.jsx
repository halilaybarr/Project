import { useState } from "react";
import TicketForm from "./components/TicketForm.jsx";
import StatusBanner from "./components/StatusBanner.jsx";
import KBResults from "./components/KBResults.jsx";
import ResponsePanel from "./components/ResponsePanel.jsx";

export default function App() {
  // The ticket that was just submitted – drives the right-side panels
  const [activeTicket, setActiveTicket] = useState(null);

  return (
    <div
      style={{
        fontFamily: "sans-serif",
        maxWidth: 960,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1>🛠 Support Playbook</h1>

      {/* Status banner always visible at the top */}
      <StatusBanner />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          marginTop: 24,
        }}
      >
        {/* Left: create ticket */}
        <TicketForm onTicketCreated={setActiveTicket} />

        {/* Right: context panels, shown once a ticket exists */}
        {activeTicket && (
          <div>
            <KBResults query={activeTicket.description} />
            <ResponsePanel ticket={activeTicket} />
          </div>
        )}
      </div>
    </div>
  );
}
