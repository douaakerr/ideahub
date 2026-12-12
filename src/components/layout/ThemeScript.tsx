export function ThemeScript({ nonce }: { nonce?: string }) {
  const script = `(function(){try{var r=localStorage.getItem("ideahub-theme");var p=r?JSON.parse(r):null;var t=p&&p.state?p.state.theme:null;var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

  return (
    <script
      id="ideahub-theme-init"
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
