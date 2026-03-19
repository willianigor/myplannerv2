const themeScript = `
(() => {
  const storageKey = "atto-theme";
  const root = document.documentElement;

  const getPreferredTheme = () => {
    const stored = localStorage.getItem(storageKey);

    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }

    return "system";
  };

  const resolveTheme = (theme) => {
    if (theme === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    return theme;
  };

  const preference = getPreferredTheme();
  root.dataset.themePreference = preference;
  root.dataset.theme = resolveTheme(preference);
})();
`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}

