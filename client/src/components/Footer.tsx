export default function Footer() {
  return (
    <footer className="py-12 bg-background border-t border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-muted-foreground" data-testid="text-copyright">
            © Mayback 2025
          </div>
          
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <button className="hover:text-foreground transition-colors" data-testid="link-docs">
              Docs (coming soon)
            </button>
            <span>·</span>
            <button className="hover:text-foreground transition-colors" data-testid="link-x">
              X
            </button>
            <span>·</span>
            <button className="hover:text-foreground transition-colors" data-testid="link-contact">
              Contact
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
