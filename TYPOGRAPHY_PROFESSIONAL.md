# 🎨 Professional Typography System - Banking App Style

**Updated:** April 2026  
**Style:** Premium Banking App (Clean, Formal, Professional)

---

## 🔤 Font Stack

### **Headings**
- Family: `Mortend`, `Poppins`, `Sora`, `Space Grotesk`, sans-serif
- Weight Range: 600 - 700
- Style: Professional, clean, no gradients

### **Body & UI Text**  
- Family: `Poppins`, `Sora`, sans-serif
- Weight: 400 - 600
- Size: 0.95rem (base)
- Line Height: 1.6

---

## 📏 Typography Hierarchy

### **H1 - Page Titles**
- Size: `clamp(2rem, 6vw, 3.5rem)`
- Weight: 700
- Line Height: 1.1
- Letter Spacing: -0.02em
- Color: `#e8e4f3` (clean off-white)

### **H2 - Section Headers**
- Size: `clamp(1.5rem, 4vw, 2.5rem)`
- Weight: 700
- Line Height: 1.2
- Letter Spacing: -0.015em

### **H3 - Card Titles**
- Size: `clamp(1.125rem, 2.5vw, 1.75rem)`
- Weight: 600
- Line Height: 1.3
- Letter Spacing: -0.01em

### **H4, H5, H6 - Subsections**
- Weight: 600
- Clean typography, proper hierarchy
- No text shadows or gradient effects

---

## 📝 Professional Text Classes

### **Labels** (`.stat-label`, `label`)
- Size: 0.8-0.85rem
- Weight: 600
- Letter Spacing: 0.3-0.5px
- Text Transform: UPPERCASE
- Color: `#b4ade5` (muted purple)

### **Stat Values** (`.stat-value`)
- Size: 1.75rem
- Weight: 700
- Family: `Poppins`, `Sora`
- Color: `#ffd60a` (yellow highlight)

### **Card Titles** (`.card-title`)
- Size: 1.15rem
- Weight: 600
- Letter Spacing: -0.01em

### **Card Subtitles** (`.card-subtitle`)
- Size: 0.9rem
- Weight: 500
- Color: `#b4ade5`

### **Info Text** (`.info-text`)
- Size: 0.9rem
- Color: `#b4ade5`
- Line Height: 1.6

### **Small Text** (`.text-small`)
- Size: 0.85rem
- Color: `#b4ade5`

### **Tiny Text** (`.text-tiny`)
- Size: 0.75rem
- Color: `#8b82b3`
- Letter Spacing: 0.3px

### **Status Text**
- `.error-text` → Red (`#f87171`)
- `.warning-text` → Yellow (`#fbbf24`)
- `.success-text` → Green (`#10b981`)
- All: Size 0.85rem, Weight 500

---

## ✨ Design Principles

### **What Changed**
❌ Removed gradient text overlays  
❌ Removed glowing text shadows  
✅ Clean solid colors  
✅ Professional font weights  
✅ Better letter spacing for readability  
✅ Proper line heights (1.1 - 1.6)  
✅ Banking app aesthetic

### **What Stayed**
✅ Poppins, Sora, Space Grotesk fonts  
✅ Color palette (purple, yellow, off-white)  
✅ Background gradients (now more subtle)  
✅ Professional animations

---

## 🎯 Usage Guidelines

### **For Headings**
```jsx
<h1>Page Title</h1>                    // 700 weight, bold
<h2>Section Header</h2>                // 700 weight
<h3>Card Title</h3>                    // 600 weight
```

### **For Body Text**
```jsx
<p className="info-text">Description</p>
<p className="text-small">Secondary text</p>
<p className="text-muted">Muted support text</p>
```

### **For Stats**
```jsx
<div>
  <p className="stat-label">TOTAL BALANCE</p>
  <p className="stat-value">₹45,200</p>
</div>
```

### **For Labels**
```jsx
<label>Email Address</label>           // Uppercase, 0.85rem
<input type="email" />
```

---

## 💡 Professional Banking App Feel

✨ **Clean Typography** - No decorative text effects  
✨ **Proper Hierarchy** - Clear distinction between elements  
✨ **Readable** - Excellent letter spacing and line heights  
✨ **Premium** - Subtle colors and refined spacing  
✨ **Trustworthy** - Professional like actual banking apps  

---

## 🔧 Tailwind Extensions

New Tailwind utilities added:
- `font-poppins`, `font-sora` - Professional fonts
- `tracking-wide`, `tracking-wider`, `tracking-widest` - Professional spacing
- `leading-tight`, `leading-snug`, `leading-normal` - Professional line heights
- `text-xs`, `text-lg`, `text-xl` - Professional font sizes
