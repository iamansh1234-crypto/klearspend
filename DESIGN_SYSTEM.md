# 🎨 Klear Spend - Design System Documentation

**Version:** 1.0  
**Last Updated:** April 2026  
**Status:** ✅ Redesign Complete

---

## 🎯 Brand Identity

### **Core Concept**
Klear Spend is a **premium Gen-Z fintech app** that makes money management feel electric, accessible, and empowering. Think: *Stripe meets CRED meets gaming UI*.

**Tagline:** "Money is a superpower."

---

## 🎨 Color Palette

### **Primary Colors**
| Color | Hex | Usage | CSS Class |
|-------|-----|-----|----|
| Cryptic Purple | `#8238eb` | Main UI, buttons, text | `klear-purple` |
| Cypher Yellow | `#ffd60a` | Highlights, CTAs, alerts | `klear-yellow` |
| Off-white | `#fff3d1` | Background, cards | `klear-off-white` |
| Midnight Violet | `#300d35` | Text, depth, contrast | `klear-dark` |

### **Supporting Colors**
- `#672ebf` - `klear-purple-600` (hover states)
- `#6b207a` - `klear-purple-700` (active states)
- `#51175b` - `klear-purple-800` (deep shadows)

### **Usage Rules**
- **Purple** = Main UI elements, primary buttons, text headings
- **Yellow** = Highlights, CTAs, active states, icons
- **Off-white** = Card backgrounds, section separators
- **Dark Violet** = Text, borders, depth/contrast elements

---

## 🔤 Typography

### **Font Stack**

#### **Headings (h1, h2, h3, h4, h5, h6)**
```css
font-family: 'Mortend', 'Poppins', 'Sora', 'Space Grotesk', sans-serif;
font-weight: 700;
letter-spacing: -0.02em;
```

- `h1`: `clamp(2rem, 8vw, 3.5rem)` - Page titles
- `h2`: `clamp(1.75rem, 5vw, 2.5rem)` - Section headers
- `h3`: `clamp(1.25rem, 3vw, 1.75rem)` - Card titles

#### **Body & UI Text**
```css
font-family: 'Cascadia Code', monospace;
font-size: 0.95rem;
line-height: 1.6;
```

**Rules:**
- Big, bold headings
- Short, punchy text (no long paragraphs)
- High readability
- All caps for labels (e.g., "MONTHLY CASH FLOW")

---

## ⚡ Brand Style Guide

### **Visual Identity: Lightning + Energy**

#### **Inspired Elements:**
- ⚡ Lightning bolts (sharp angles)
- ✨ Sparks & star elements
- 🪙 Coin & percentage icons
- → Forward momentum arrows

#### **UI Should Feel:**
- Fast ⏱️
- Electric 🔌
- Bold 💪
- Futuristic 🚀

### **Design Patterns**

#### **Spacing**
- Use generous padding/margins
- Cards: `rounded-xl` to `rounded-2xl`
- Min gap between elements: `24px`

#### **Shadows**
- Soft glows using `box-shadow: 0 8px 32px rgba(130, 56, 235, 0.08)`
- Hover states elevate with larger shadows
- Purple glow on hover/focus

#### **Animations**
- Framer Motion for all interactions
- Subtle spring animations (`duration: 0.3s`)
- Lightning bolt rotate on hover
- Pulse effects on important elements

#### **Borders**
- `2px solid` with `border-opacity-30`
- Rounded corners: `14px` to `18px`
- Gradient borders in special cases

---

## 🧠 Brand Voice

### **Tone: Friendly, Non-corporate, Clear & Smart**

#### **Do's:**
✅ "Money made clear."  
✅ "Save smart."  
✅ "Spend better."  
✅ "Your money, handled right."  
✅ "Small moves. Strong future."  
✅ "Build your safety net."  
✅ "Put your money to work."  

#### **Don'ts:**
❌ "Maximize financial returns"  
❌ "Risk management protocols"  
❌ "Optimize portfolio allocation"  
❌ "Financial risk assessment"

---

## 🧩 Component System

All components are built with **Tailwind CSS + Framer Motion** and located in `/src/components/Klear/`.

### **Core Components**

#### **1. KlearButton**
```tsx
<KlearButton 
  variant="primary" | "secondary" | "outline" | "ghost"
  size="sm" | "md" | "lg"
  showLightning={true}
  disabled={false}
>
  Button Text
</KlearButton>
```

#### **2. KlearCard**
Premium card wrapper with gradient background and hover states.
```tsx
<KlearCard hoverable={true}>
  Card content here
</KlearCard>
```

#### **3. KlearStat**
Display metric with icon, trend, and accent color.
```tsx
<KlearStat
  label="Total Spent"
  value="₹5,000"
  icon={<Wallet />}
  trend="up"
  trendValue="+12% vs last month"
  accentColor="purple"
/>
```

#### **4. KlearProgress**
Animated progress bar with variants.
```tsx
<KlearProgress
  label="Savings Rate"
  value={75}
  max={100}
  variant="default" | "success" | "warning" | "danger"
/>
```

#### **5. KlearLoader**
Loading states with multiple variants.
```tsx
<KlearLoader 
  text="Loading..." 
  variant="lightning" | "pulse" | "spinner"
/>
```

#### **6. KlearHeader**
Sticky header with logo and navigation.
```tsx
<KlearHeader 
  showLogo={true}
  sticky={true}
  rightContent={<Nav />}
/>
```

#### **7. KlearEmptyState**
Friendly empty state messaging.
```tsx
<KlearEmptyState
  icon={<Icon />}
  title="No transactions yet"
  description="Add your first transaction to get started!"
  cta={{ text: "Add Now", onClick: () => {} }}
/>
```

---

## 📱 Responsive Design

- **Mobile-first approach**
- Breakpoints: `xs (320px)`, `sm (640px)`, `md (768px)`, `lg (1024px)`, `xl (1280px)`
- Cards stack vertically on mobile
- Touch-friendly buttons (min 48x48px)
- Readable text hierarchy on all screen sizes

---

## 🎯 Screen Redesigns

### **1. Authentication Screens**
✅ Signin  
✅ Signup  
✅ Verify Email  

**Features:**
- Purple/yellow gradient cards
- Klear logo animation
- Friendly, encouraging copy
- Lightning accent lines

### **2. Dashboard**
✅ Main dashboard with stats  
✅ Category breakdown  
✅ Recent transactions  
✅ Quick actions

**Features:**
- Welcome message ("hey {name}! 👋")
- 3-column stat cards
- Interactive progress bars
- Recent activity list

### **3. Additional Pages**
- Profile page with account settings
- Future: Savings goals, Investments, Analytics

---

## 🚀 Implementation Guidelines

### **DO:**
✅ Use the Klear component system  
✅ Follow the color palette strictly  
✅ Use Framer Motion for interactions  
✅ Mobile-first responsive design  
✅ Generous spacing & breathing room  
✅ Lightning/spark elements for emphasis  

### **DON'T:**
❌ Use generic/bootstrap components  
❌ Grey-heavy UI  
❌ Tables without styling  
❌ Inline messy styles  
❌ Corporate language  
❌ Boring loading states  

---

## 📝 Tailwind Configuration

Key custom classes in `tailwind.config.ts`:

```js
colors: {
  klear: {
    purple: '#8238eb',
    yellow: '#ffd60a',
    'off-white': '#fff3d1',
    dark: '#300d35',
    'purple-600': '#672ebf',
    'purple-700': '#6b207a',
    'purple-800': '#51175b',
  }
}
```

---

## 🎨 Global CSS Classes

### **Utility Classes**
- `.gradient-text` - Purple gradient text
- `.klear-card` - Premium card styling
- `.klear-btn-primary` - Primary button
- `.lightning-accent` - Animated line

### **Animations**
- `.animate-lightning` - Rotating lightning effect
- `.animate-spark` - Spark/twinkle effect
- `.animate-bounce-subtle` - Gentle bounce

---

## 🔄 Future Enhancements

- Dark mode variant
- Additional brand illustrations
- Mascot character (Kash - lightning bolt character)
- Interactive onboarding animations
- Micro-interactions on hover/tap

---

## 📌 Brand Philosophy

**Klear Spend** isn't just a fintech app—it's an **empowerment tool** for Gen-Z. Every interaction should feel:

1. **Intelligent** - Smart insights, not noise
2. **Energetic** - Electric, fast, responsive
3. **Accessible** - Clear language, easy to use
4. **Rewarding** - Celebrate small wins
5. **Trustworthy** - Professional, secure

**Remember:** *"Money is a superpower. You're using it wisely."*

