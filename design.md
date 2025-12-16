# Randomizer Wheel - Mobile App Design Plan

## App Overview

A mobile app for spinning a customizable wheel to randomly select from user-defined options. The app features smooth animations, haptic feedback, confetti celebrations, and the ability to save/load multiple wheel configurations.

## Target Platform

**Mobile-first design** with portrait orientation (9:16 aspect ratio) optimized for one-handed usage.

## Screen List

### 1. Main Wheel Screen (Primary)
- **Purpose**: Display the spinning wheel and allow users to spin it
- **Content**: 
  - Editable question/prompt at the top
  - Large animated wheel in the center
  - Spin button below the wheel
  - Result display after spinning
  - Action buttons (Save, Load, New)
- **Functionality**:
  - Tap question to edit
  - Tap spin button to animate wheel
  - Display confetti and result after spin
  - Access save/load modals

### 2. Options Management Section
- **Purpose**: Add, edit, and remove wheel options
- **Content**:
  - Scrollable list of current options (2-12 max)
  - Input field to add new options
  - Edit/delete buttons for each option
- **Functionality**:
  - Add new options with text input
  - Tap option to edit inline
  - Swipe or tap to delete options
  - Minimum 2 options enforced

### 3. Save Wheel Modal
- **Purpose**: Save current wheel configuration
- **Content**:
  - Text input for wheel name
  - Save/Cancel buttons
- **Functionality**:
  - Auto-populate with question text
  - Save to AsyncStorage
  - Update existing wheel if already saved

### 4. Load Wheel Modal
- **Purpose**: Browse and load saved wheels
- **Content**:
  - List of saved wheels with names and dates
  - New wheel button
  - Delete button for each saved wheel
- **Functionality**:
  - Tap to load a saved wheel
  - Delete with confirmation
  - Create new blank wheel

## Key User Flows

### Primary Flow: Spin the Wheel
1. User views main screen with wheel and options
2. User taps "SPIN" button
3. Wheel animates with rotation and haptic ticks
4. Wheel stops on random option
5. Confetti animation plays
6. Result displays prominently with scale animation
7. User can spin again or modify options

### Secondary Flow: Customize Wheel
1. User taps question text to edit
2. User adds new options via input field
3. User taps existing option to edit
4. User removes unwanted options
5. Wheel updates visually with new segments

### Tertiary Flow: Save/Load Wheels
1. User taps "Save" button
2. Modal appears with name input
3. User enters name and confirms
4. Success message shows
5. Later, user taps "Load" button
6. List of saved wheels appears
7. User selects a wheel to load
8. Wheel configuration updates

## Visual Design

### Color Palette
- **Wheel Segments**: Vibrant, diverse colors from predefined palette
  - Primary: `#FF6B6B` (coral red)
  - Secondary: `#4ECDC4` (turquoise)
  - Accent: `#FFE66D` (yellow)
  - Additional: `#95E1D3`, `#F38181`, `#AA96DA`, `#FCBAD3`, `#A8D8EA`, `#FF9F43`, `#6C5CE7`, `#00CEC9`, `#FD79A8`
- **Background**: Clean white/light gray
- **Text**: Dark gray for readability
- **Buttons**: 
  - Primary action (Spin): Bold, eye-catching color with gradient
  - Secondary actions: Subtle, outlined style

### Typography
- **Title (Question)**: 24-28pt, bold, centered
- **Body (Options)**: 16-18pt, regular weight
- **Result**: 32-36pt, extra bold, centered
- **Buttons**: 16-18pt, semi-bold

### Spacing & Layout
- **8pt grid system** for consistent spacing
- **Wheel size**: Responsive, max 300pt diameter
- **Touch targets**: Minimum 44pt for all interactive elements
- **Padding**: 16-20pt around main content
- **Safe areas**: Respected for notches and home indicators

### Border Radius
- **Buttons**: 12pt for rounded, friendly appearance
- **Modals**: 16pt for sheet-style presentation
- **Input fields**: 8pt for subtle rounding

### Icons & Graphics
- **Wheel pointer**: Triangle/arrow pointing to selected segment
- **Confetti**: Colorful particles with rotation animation
- **No complex icons**: Focus on clear labels and simple shapes

## Animations

### Wheel Spin Animation
- **Duration**: 4 seconds
- **Easing**: Bezier curve for natural deceleration
- **Rotation**: 5-10 full rotations plus random offset
- **Haptic feedback**: Light ticks during spin, strong impact on result

### Confetti Animation
- **Trigger**: On spin result
- **Particles**: 30 pieces with random colors
- **Motion**: Fall from top with random X translation and rotation
- **Duration**: 2-3 seconds with fade out

### Result Display
- **Scale**: Spring animation from 0 to 1
- **Timing**: Appears immediately after wheel stops

### Button Interactions
- **Idle state**: Gentle bounce animation loop
- **Press**: Scale down to 0.95 with opacity change
- **Release**: Spring back to normal

## Navigation Structure

**Single-screen app** with modal overlays:
- Main screen (always visible)
- Save modal (overlay)
- Load modal (overlay)

No tab navigation needed - all features accessible from main screen.

## Technical Considerations

### Performance
- Use `useNativeDriver: true` for all animations
- Optimize wheel rendering with SVG
- Limit confetti particles for smooth performance

### Data Persistence
- AsyncStorage for local wheel configurations
- JSON serialization for wheel data
- Auto-save on modifications

### Haptic Feedback
- Light impact for button taps
- Medium impact for option edits
- Heavy impact for spin start
- Success notification for results

### Accessibility
- Sufficient color contrast for text
- Large touch targets (44pt minimum)
- Clear visual feedback for all interactions
- Readable font sizes (minimum 16pt for body)

## Component Breakdown

1. **WheelDisplay**: SVG-based wheel with colored segments and labels
2. **SpinButton**: Large, prominent button with animation
3. **OptionsList**: Scrollable list with add/edit/delete functionality
4. **ResultDisplay**: Animated result overlay
5. **ConfettiLayer**: Particle animation overlay
6. **SaveModal**: Modal with text input
7. **LoadModal**: Modal with list of saved wheels
8. **QuestionEditor**: Inline editable text component

## Success Criteria

- Smooth 60fps animations on mid-range devices
- Intuitive one-handed operation
- Clear visual hierarchy
- Delightful micro-interactions
- Reliable save/load functionality
- No dead ends or broken flows
