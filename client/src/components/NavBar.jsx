const LINKS = [
  { id: 'splash', label: 'Home' },
  { id: 'setup', label: 'Play' },
  { id: 'learn', label: 'Learn' },
];

export default function NavBar({ view, onNavigate }) {
  return (
    <nav className="nav">
      <div className="nav-links">
        {LINKS.map((link) => (
          <button
            key={link.id}
            type="button"
            className={`nav-link${view === link.id ? ' active' : ''}`}
            onClick={() => onNavigate(link.id)}
          >
            {link.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
