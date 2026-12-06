const THEME_SCRIPT = `(function(){try{var stored=localStorage.getItem("devsync-theme");var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;var dark=stored==="dark"||((!stored||stored==="system")&&prefersDark);var root=document.documentElement;root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";}catch(error){}})();`;

export function ThemeScript() {
  return (
    <script
      // Runs before first paint to avoid a light flash on dark preferences.
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}
