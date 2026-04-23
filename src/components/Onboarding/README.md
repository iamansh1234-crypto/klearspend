# Klear Spend Onboarding Flow

A modern, premium fintech-style onboarding experience for the Klear Spend app.

## Features

✨ **Modern UI**
- Full-screen swipeable carousel with 5 screens
- Smooth slide transitions with spring animations
- Gradient backgrounds (blue, cyan, purple, emerald, orange themes)
- Glassmorphism design with backdrop blur effects

🎯 **Interactive Controls**
- Swipeable screens (keyboard arrows, button clicks)
- Pagination dots indicator with smooth animations
- Skip button to jump to signup
- Back/Next navigation buttons
- Desktop arrow navigation (hidden on mobile)

🎨 **Premium Design**
- Animated background elements
- Rounded gradient buttons
- Modern typography and spacing
- Responsive design for all screen sizes
- Visual feedback on interactions

📱 **Screens Included**

1. **Welcome to Klear Spend** (💰)
   - Eye-catching intro screen
   - Sets the tone for the app

2. **Smart Expense Tracking** (📊)
   - Explains tracking capabilities
   - Automatic categorization

3. **Invest & Grow** (📈)
   - Investment features
   - Growth opportunities

4. **Stay in Control** (🎯)
   - Alert and limit features
   - Financial discipline

5. **Ready to Start?** (🚀)
   - Call-to-action screen
   - Dual action buttons (Sign In / Create Account)

## Installation & Usage

### 1. Navigate to Onboarding Page
```jsx
// Go to /onboarding route
window.location.href = '/onboarding';
// or use Next.js router
router.push('/onboarding');
```

### 2. Use in Middleware or Layout
To show onboarding on first launch:

```jsx
// middleware.ts
import { getSession } from 'next-auth/react';

export async function middleware(request: NextRequest) {
  const session = await getSession({ req: request });
  
  // Redirect unauthenticated users to onboarding
  if (!session && !request.nextUrl.pathname.startsWith('/onboarding')) {
    return NextResponse.redirect(new URL('/onboarding', request.url));
  }
}
```

### 3. Store Onboarding Completion Status
```jsx
// Save in localStorage
localStorage.setItem('onboarding_completed', 'true');

// Check before showing
const hasCompletedOnboarding = localStorage.getItem('onboarding_completed');
```

### 4. Component Structure
```
src/components/Onboarding/
├── OnboardingFlow.tsx       (Main orchestrator component)
├── OnboardingScreen.tsx     (Individual screen component)
├── PaginationIndicator.tsx  (Dots indicator)
└── index.ts                 (Exports)
```

## Customization

### Change Screen Content
Edit `onboardingSlides` array in `OnboardingFlow.tsx`:

```jsx
const onboardingSlides = [
  {
    title: 'Your Title',
    subtitle: 'Your subtitle',
    icon: '🎯', // Use any emoji
    gradient: 'bg-gradient-to-br from-blue-600 to-purple-600',
  },
  // Add more slides...
];
```

### Modify Colors
```jsx
// Change gradient classes in onboardingSlides
gradient: 'bg-gradient-to-br from-YOUR_COLOR-600 via-OTHER_COLOR-500 to-FINAL_COLOR-600'
```

### Adjust Button Behavior
```jsx
// In OnboardingFlow.tsx
const handleSkip = () => {
  // Customize skip behavior
  router.push('/signup'); // or wherever you want
};
```

## Animation Customization

### Slide Transition Speed
```jsx
transition={{
  x: { type: 'spring', stiffness: 300, damping: 30 }, // Adjust stiffness/damping
  opacity: { duration: 0.4 },
}}
```

### Icon Animation
```jsx
// In OnboardingScreen.tsx
initial={{ scale: 0, rotateZ: -180 }}
animate={{ scale: 1, rotateZ: 0 }}
transition={{ duration: 0.6, delay: 0.2 }}
```

## Keyboard Navigation
- **Arrow Left**: Previous slide
- **Arrow Right**: Next slide
- **Esc/Skip Button**: Go to signup

## Browser Support
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## Performance
- Uses `framer-motion` for smooth GPU-accelerated animations
- Lazy loads next slide content
- Efficient re-renders with React hooks
- Minimal bundle impact

## Integration Tips

1. **First-time Users Only**
   - Check if user has completed onboarding before showing landing page
   - Store completion status in user profile or localStorage

2. **Skip Analytics**
   - Track how many users skip onboarding
   - Optimize screens based on skip patterns

3. **A/B Testing**
   - Experiment with different screen order
   - Test different button copy
   - Measure conversion to signup

4. **Localization**
   - Easily translate screen text
   - Adapt content for different regions

## Next Steps
1. Test on mobile devices
2. Gather user feedback
3. Customize colors and content
4. Set up analytics tracking
5. Deploy to production

---

Made with ❤️ for fintech apps
