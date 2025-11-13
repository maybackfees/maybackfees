# Mayback Design Guidelines

## Visual Identity

**Color Palette:**
- Primary Background: #FFFFFF (white, dominant)
- Mayhem Red: #FF1744 or #FF0033 (accents, headings, buttons, highlights)
- Dark Text: #0B0B0F or #111111
- Secondary Grey: #E5E5E5 / #B0B0B0 (borders, secondary text)

**Typography:**
- Headings: Bold geometric sans-serif (SF Pro/Inter style), uppercase for logo and section titles
- Body: Smooth sans-serif, lighter weight
- Logo treatment: "MAY" in Mayhem Red, "BACK" in dark/black

**Design Aesthetic:** Clean, minimal degen-themed style — modern, sharp, "mayhem but controlled", highly readable, not cluttered

## Layout System

**Spacing:** Use Tailwind units 2, 4, 8, 12, 16, 20, 24 for consistent rhythm
**Containers:** Max-width containers with generous padding on desktop, stacked single-column on mobile
**Responsive:** Full mobile optimization with center-aligned content, adjusted spacing

## Hero Section (Full-Width, Vertically Centered)

**Animated Logo:**
- Large "MAYBACK" centered, all caps
- Staggered letter slide-up animation on load
- Soft red glow pulse (2x) then fades to subtle
- Single subtle glitch/flicker effect on load

**Tagline:**
- Below logo: "10-minute fee rounds for the traders who move the market."
- Fade in after logo, character-by-character typing animation

**Central Timer Visual:**
- Circular countdown ring (red stroke on grey circle)
- Center shows: 07:23 (minutes:seconds remaining)
- Animated ring decreasing clockwise
- Below timer:
  - Current Round: #128
  - Fee Pool (mock): 3.42 SOL
  - Active Traders: 47

**CTAs:**
- Primary: "Launch App" (red bg, white text, bold, rounded)
- Secondary: "How Mayback Works" (red outline, white bg)
- Hover: slight scale up, brighter red, stronger shadow

## Navigation Bar (Sticky)

- Left: Mini "Mayback" wordmark
- Right: "How It Works" | "Live Rounds" | "Why Traders Care" | "FAQ" | "Follow on X" (red pill button)
- White background, thin bottom grey border
- Transparent initially, opaque on scroll
- Smooth scroll anchors to sections

## How It Works Section

**Layout:** Three horizontal cards (stacked mobile)
- White background, soft shadow, thin grey border, red accent line at top
- Hover: lift effect (translateY(-4px)) with stronger shadow

**Cards:**
1. **Trade** - Red arrow/candlestick icon - "Trade in the Mayback window"
2. **Climb** - Rising bar chart icon - "Climb the volume leaderboard"
3. **Collect** - Red coin stack/SOL icon - "Collect fee rewards automatically"

## Live Rounds Section (Dashboard Preview)

**Two-Column Layout (stacked mobile):**

**Left - Round Info Panel:**
- Round: #128
- Time Left: 07:23 (with red progress bar)
- Total Volume: 142.8 SOL
- Fee Pool: 3.42 SOL
- Red text for numbers, emphasized

**Right - Leaderboard Table:**
- Columns: Rank | Wallet | Volume (SOL) | % of Pool | Expected Reward (SOL)
- Mock truncated addresses (e.g., "8xJf…92Qa")
- Top row: faint red background strip
- Hover: subtle row animation (scale/shadow)

## Why Traders Care Section

**Three Feature Blocks:**
1. **"Earn While You Trade"** - Red icon/abstract shape
2. **"Short, Addictive 10-Minute Rounds"** - Red icon/abstract shape
3. **"Pure On-Chain Performance"** - Red icon/abstract shape

## Optional Ecosystem Strip

Two side-by-side mini cards:
- For Traders: "Get back a share of the fees you generate."
- For Builders: "Incentivise real volume on your token..."

## FAQ Section

**Accordion Style:**
- Red chevrons for expand/collapse
- Smooth open/close animations
- Questions: "Does Mayback hold my funds?" | "How are rounds calculated?" | "What if low volume?" | "Is this live on mainnet?"

## Footer

Minimal design:
- Left: © Mayback 2025
- Right: Docs (coming soon) · X · Contact
- Light grey text

## Animations & Interactions

- Hero logo intro (once on load)
- Timer ring countdown (continuous loop)
- Smooth scroll navigation
- Button hover transitions (0.2s ease)
- Card hover lifts
- Table row micro-interactions

## Icons & Assets

Use icon libraries (Heroicons/Font Awesome) for:
- Arrow/candlestick (Trade card)
- Bar chart (Climb card)
- Coin stack/SOL icon (Collect card)
- Feature block icons

**No hero images needed** - the circular countdown timer serves as the central visual element.