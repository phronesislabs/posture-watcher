# Posture Coach Design Guidelines

## Design Approach: Utility-First Dashboard System
**Rationale:** This is a monitoring tool for technical users prioritizing functionality, privacy, and performance over visual flair. Using a streamlined dashboard approach inspired by productivity tools like Linear and developer tools like GitHub.

**Key Principles:**
- Transparency and trust through clear visual feedback
- Information hierarchy for quick glancing
- Minimal resource usage (runs on old devices)
- Professional yet approachable aesthetic

## Typography
- **Primary Font:** Inter or System UI (-apple-system, BlinkMacSystemFont) via CDN
- **Headings:** Font weight 600-700, sizes: text-2xl (main), text-lg (sections)
- **Body:** Font weight 400, text-base for primary content, text-sm for secondary
- **Monospace:** For technical info (camera IDs, FPS), use mono font stack

## Layout System
**Spacing Units:** Use Tailwind units of 2, 4, 6, and 8 consistently
- Component padding: p-4 to p-6
- Section gaps: gap-4 to gap-6
- Page margins: px-6 to px-8

**Grid Structure:**
- Main dashboard: 2-column layout (lg:grid-cols-3) - Camera feed(s) left/center, controls/stats right
- Mobile: Single column stack
- Container: max-w-7xl centered

## Component Library

### Core Dashboard Elements
**Camera Feed Display:**
- Large video preview with overlay indicators showing detected posture zones
- Real-time posture score meter (green/yellow/red states)
- Multi-camera support: Grid view (grid-cols-2) when multiple feeds active
- Corner badges showing: camera status, FPS, device type

**Control Panel:**
- Sensitivity slider with live preview
- Alert volume control with test button
- Session timer display (large, prominent)
- Quick actions: Start/Stop, Calibrate Posture, Settings

**Statistics Cards:**
- Grid of metric cards (grid-cols-2 lg:grid-cols-4)
- Each card: Icon, metric value (text-3xl font-bold), label (text-sm)
- Metrics: Session time, Alerts triggered, Good posture %, Average score

**Alert Configuration:**
- Expandable sections for edge case handling
- Toggle switches for: Stretch detection, Room exit detection, Multi-angle mode
- Threshold adjustments with visual feedback

**Privacy Indicators:**
- Persistent "100% Local" badge with lock icon
- Network status indicator (explicitly showing "Offline Mode Active")
- Camera permissions status

### Navigation
**Simple Top Bar:**
- Logo/app name (left)
- Session status indicator (center) - "Active Session: 2h 34m"
- Settings icon button (right)

### Forms & Inputs
- Consistent h-10 height for buttons and inputs
- Rounded corners: rounded-lg for cards, rounded-md for buttons/inputs
- Button hierarchy: Primary (solid), Secondary (outline), Tertiary (ghost)
- Toggle switches for boolean settings

### Data Visualization
- Simple line chart for posture score over time (last hour/day view)
- Circular progress indicators for real-time metrics
- Timeline view showing alert history with timestamps

## Icons
**Library:** Heroicons via CDN (outline for UI, solid for status indicators)
- Camera, Bell, Settings, Chart, Lock, Check Circle, Alert Triangle

## Animations
**Minimal, Purposeful Only:**
- Smooth transitions on posture score changes (transition-all duration-300)
- Pulse effect on alert triggers
- Fade in/out for notifications
- No decorative animations (performance consideration)

## Images
**No hero image needed.** This is a functional dashboard application.

**Camera Feed Placeholder:** When no camera connected, show:
- Centered icon (camera-off icon)
- Instructions: "Connect camera to begin monitoring"
- Device compatibility list

**Calibration Visual:** Diagram showing correct posture position for initial setup (simple line illustration, not photo)

## Responsive Behavior
- Desktop (lg): 3-column layout with camera feed + stats + controls
- Tablet (md): 2-column with camera feed spanning full width above
- Mobile: Single column stack, camera feed first, collapsible sections

## Accessibility
- High contrast mode support for alert states
- Keyboard shortcuts for Start/Stop, Mute alerts
- Screen reader announcements for posture alerts
- Focus indicators on all interactive elements (ring-2 ring-offset-2)

## Performance Considerations
- Lazy load camera streams
- Debounced settings updates
- Minimal DOM updates during monitoring
- CSS-based animations only (no JavaScript animation libraries)