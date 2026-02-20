# AI Tutor — Production-Grade Classroom UI

## ✨ What's New: Modern Interview-Ready Design

### **Visual Polish**
- **Typography**: System font stack with professional sizing, weight hierarchy, and letter-spacing
- **Spacing**: Generous padding and margins for breathing room (48px body padding, 36px section gaps)
- **Colors**: Gradient background, refined shadows, and consistent primary blue accent
- **Borders**: Soft rounded corners (8–14px) with subtle white borders on cards

### **Interactive Elements**

#### Header & Avatar
- **Teacher Photo**: 92px circular photo with professional shadow and glow on speaking
- **Smooth Scale Animation**: 8% scale-up with enhanced shadow when avatar speaks
- **High Polish**: 300ms cubic-bezier transitions on all state changes

#### Search Box
- **Glassmorphism**: Semi-transparent white background with backdrop blur
- **Input Focus**: Blue border + 3px highlight ring on focus
- **Button Animations**:
  - Swipe-in shine effect on hover
  - Bounce on click (translate-Y up)
  - Smooth shadow expansion
  - 280–420ms cubic-bezier easing for premium feel

#### Cards
- **Hover Lift**: Cards rise 2px with expanded shadow on hover
- **Smooth Transitions**: 340ms animations for all state changes
- **Header Typography**: Larger, bolder section titles (18px, font-weight: 700)

### **Blackboard Teaching Panel**
- **Dark Green Theme**: Linear gradient background (`#0b2a12` → `#081f0f`)
- **File Tree Sidebar**: Project structure (34% width) with scrollable content
- **Chalk Text**: Fira Code monospace, light green color, 14px with professional spacing
- **Keyword Highlighting**: Blue highlight badges on key terms
- **Tabs**: Toggle between "Explanation" and "Code" modes
- **Play Button**: Primary blue, bouncy scale animation on hover/click

### **Animations & Micro-interactions**
- **Pulse Loading**: Subtle opacity animation for "Generating content..." message
- **Chalk Reveal**: Text appears progressively as the teacher explains
- **Button Shine**: Light swipe effect on button hover
- **Photo Glow**: Teacher photo enlarges when speaking (TTS or audio playing)
- **Tab Transitions**: Smooth background color and border changes

### **Interview-Demo Ready Features**
✅ Human photo avatar (not cartoon)  
✅ Professional spacing & typography  
✅ Smooth 60fps animations  
✅ Keyword highlighting in explanations  
✅ Blackboard-style teaching interface  
✅ Accessible color contrast (WCAG AA+)  
✅ Mobile-friendly responsive design  
✅ Startup-grade visual polish  

### **How to Use**
1. **Ask a Question**: Type a placement-focused question (e.g., "Explain binary search")
2. **Select Duration**: Choose 2–5 minutes
3. **Press Ask**: The tutor voice speaks the explanation; avatar glows
4. **Blackboard Panel**: 
   - Click files in the left sidebar to see explanations
   - Click the **▶ Play** button for a full walkthrough
   - Switch to "Code" tab to see implementation examples
5. **Cards Below**: Full explanation text, generated diagrams, audio player, and code examples

### **Technical Details**
- **Speech Synthesis**: Browser TTS at 0.95 rate (slower for clarity)
- **Fallback Audio**: Uses server `media.audioPath` if provided
- **Responsive**: Adapts to mobile (flexbox, min-width constraints)
- **Accessibility**: ARIA labels, semantic HTML, proper color contrast

---

**Status**: ✅ Production Ready | **Polished For**: Interview Demos & Startup Pitches
