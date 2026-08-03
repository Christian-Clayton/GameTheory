// Abstract diagram: two anonymous players connected through a 2x2 grid of strategy nodes,
// with one path highlighted gold as the settled equilibrium.
export default function HeroIllustration({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 560 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Abstract diagram of two players connected through a strategic equilibrium"
    >
      <circle cx="70" cy="180" r="34" stroke="#2d2d2d" strokeWidth="1.5" />
      <circle cx="490" cy="180" r="34" stroke="#2d2d2d" strokeWidth="1.5" />

      <line x1="104" y1="180" x2="220" y2="120" stroke="#2d2d2d" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="104" y1="180" x2="220" y2="240" stroke="#2d2d2d" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="456" y1="180" x2="340" y2="120" stroke="#2d2d2d" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="456" y1="180" x2="340" y2="240" stroke="#2d2d2d" strokeOpacity="0.25" strokeWidth="1" />

      <line x1="220" y1="120" x2="340" y2="120" stroke="#b89a57" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="220" y1="240" x2="340" y2="240" stroke="#b89a57" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="220" y1="120" x2="220" y2="240" stroke="#b89a57" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="340" y1="120" x2="340" y2="240" stroke="#b89a57" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="220" y1="120" x2="340" y2="240" stroke="#b89a57" strokeWidth="1.75" />

      <circle cx="280" cy="180" r="16" fill="#b89a57" fillOpacity="0.14" />
      <circle cx="280" cy="180" r="4" fill="#b89a57" />

      <circle cx="220" cy="120" r="3.5" fill="#2d2d2d" />
      <circle cx="340" cy="120" r="3.5" fill="#2d2d2d" />
      <circle cx="220" cy="240" r="3.5" fill="#2d2d2d" />
      <circle cx="340" cy="240" r="3.5" fill="#2d2d2d" />
    </svg>
  );
}
