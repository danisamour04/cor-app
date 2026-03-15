import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const HamburgerMenu = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { role, signOut } = useAuth();

  // Lock body scroll when menu is open (fixes mobile scroll-through bug)
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const goTo = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed right-6 top-8 z-50 flex h-10 w-10 flex-col items-center justify-center gap-[5px] transition-opacity hover:opacity-70"
        aria-label="Abrir menú"
      >
        <span className="block h-px w-5 bg-foreground/40" />
        <span className="block h-px w-5 bg-foreground/40" />
      </button>

      {/* Overlay — touch-action: none prevents scroll on iOS */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm animate-in fade-in duration-300"
          style={{ touchAction: "none" }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-72 flex-col bg-background border-l border-border px-8 pt-10 pb-12 transition-transform duration-500 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Close */}
        <button
          onClick={() => setOpen(false)}
          className="self-end text-[11px] uppercase tracking-[0.25em] text-muted-foreground/40 hover:text-muted-foreground/60 transition-colors"
        >
          Cerrar
        </button>

        {/* Logo */}
        <p className="mt-10 font-serif-display text-lg font-light tracking-[0.3em] text-foreground/50">
          COR
        </p>

        {/* Nav links */}
        <nav className="mt-12 flex flex-col gap-8">
          <MenuLink label="Inicio" onClick={() => goTo("/today")} />
          <MenuLink label="Sobre COR" onClick={() => goTo("/about")} />
          <MenuLink label="Mi perfil" onClick={() => goTo("/profile")} />
          {role === "admin" && (
            <MenuLink label="Administración" onClick={() => goTo("/admin")} />
          )}
        </nav>

        {/* Spacer + sign out */}
        <div className="mt-auto">
          <div className="mb-8 h-px w-8 bg-foreground/10" />
          <button
            onClick={handleSignOut}
            className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground/30 transition-colors hover:text-muted-foreground/50"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </>
  );
};

const MenuLink = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="text-left font-serif-display text-[15px] font-light tracking-[0.1em] text-foreground/55 transition-colors hover:text-foreground/80"
  >
    {label}
  </button>
);

export default HamburgerMenu;
