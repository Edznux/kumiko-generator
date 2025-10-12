# 🎌 Kumiko Pattern Generator - Features Showcase

## ✨ Tessellated Grid System

The Kumiko Pattern Generator creates beautiful **continuous tessellated patterns** where triangles connect seamlessly without gaps, just like traditional Japanese woodworking.

### 🔺 Triangle Tessellation

- **Perfect Edge Alignment**: Triangles share edges with no gaps between them
- **Alternating Orientations**: Up-pointing (▲) and down-pointing (▽) triangles alternate for perfect tessellation
- **Customizable Size**: Adjust triangle size while maintaining perfect connections
- **Grid Line Control**: Toggle visibility of grid lines and customize their color

### 🎨 Pattern Rendering Features

#### Two Render Modes:
1. **Single Triangle**: Preview a pattern in one large triangle
2. **Tessellated Grid**: Fill the entire canvas with connected triangular patterns

#### Advanced Tessellation:
- **Seamless Connections**: Each triangle edge perfectly aligns with its neighbors
- **Orientation Control**: 
  - `Up` orientation: Traditional tessellation with triangles pointing up/down
  - `Sideways` orientation: Rotated 90° for left/right pointing triangles
- **Pattern Clipping**: Patterns are precisely clipped to triangle boundaries
- **Grid Overlay**: Optional grid lines to show the tessellation structure

### 🎯 18 Traditional Patterns

Each pattern tessellates beautifully across the triangular grid:

#### Geometric Patterns
- **Shippo (七宝)**: Seven treasures with interlocking circles
- **Sayagata (紗綾形)**: Interlocking geometric swastika pattern
- **Kikko (亀甲)**: Tortoise shell hexagonal pattern
- **Hishi (菱)**: Diamond patterns
- **Bishamon (毘沙門)**: Chevron armor pattern

#### Nature-Inspired Patterns  
- **Asanoha (麻の葉)**: Hemp leaf star pattern
- **Seigaiha (青海波)**: Blue ocean waves
- **Uroko (鱗)**: Fish scale patterns
- **Yamaji (山路)**: Mountain path zigzags
- **Tsuyushiba (露芝)**: Dew grass patterns

#### Abstract Patterns
- **Yabane (矢羽根)**: Arrow feather zigzags  
- **Gofun (胡粉)**: White powder granular patterns
- **Kanoko (鹿の子)**: Fawn spot patterns

### 🎨 Interactive Controls

#### Color Customization
- **Multi-Color Support**: Up to 6 colors per pattern
- **Color Presets**: Traditional, Ocean, Forest, Sunset, Monochrome, Pastel
- **Background Control**: Solid colors or transparent background
- **Grid Line Colors**: Customize the tessellation grid appearance

#### Size & Orientation
- **Triangle Size**: 20px to 150px with real-time preview
- **Orientation Toggle**: Switch between up/sideways orientations instantly
- **Stroke Width**: 0.5px to 5px line thickness
- **Grid Toggle**: Show/hide tessellation grid lines

#### Pattern Filtering
- **By Complexity**: Simple, Medium, Complex
- **By Category**: Geometric, Nature, Abstract
- **Quick Selection**: Dropdown with Japanese names and descriptions

### 🎲 Generative Features

#### Randomization
- **Random Pattern**: Selects from all 18 patterns
- **Random Colors**: Generates 2-6 random colors
- **Random Orientation**: Chooses up or sideways
- **Random Size**: Between 30-130px
- **Random Stroke**: Varies line thickness

#### Export Options
- **PNG Export**: High-quality raster images
- **Custom Naming**: Files named with pattern names
- **Full Canvas**: Exports the complete tessellated design

### 🔧 Technical Implementation

#### Tessellation Algorithm
- **Equilateral Triangles**: Perfect 60° angles for seamless tiling
- **Row Offset**: Alternating rows offset by half triangle width
- **Efficient Culling**: Only renders visible triangles
- **Pattern Mapping**: Barycentric coordinate transformation

#### Pattern Clipping
- **Precise Boundaries**: Patterns clipped exactly to triangle edges
- **Line Intersection**: Smart line-triangle intersection detection
- **Smooth Rendering**: Anti-aliased lines with round caps/joins

#### Responsive Design
- **Canvas Scaling**: Automatically adjusts to container size
- **Mobile Friendly**: Touch-friendly controls on all devices
- **Performance**: Optimized rendering for smooth real-time updates

### 🌟 Use Cases

- **Digital Art**: Create unique tessellated artworks
- **Pattern Design**: Design wallpapers and backgrounds  
- **Educational**: Learn about traditional Japanese patterns
- **Inspiration**: Generate random combinations for creativity
- **Print Design**: Export high-resolution images for printing

### 🚀 Getting Started

1. **Run the server**: `python3 serve.py`
2. **Open browser**: Navigate to `http://localhost:3000`
3. **Select a pattern**: Choose from 18 traditional designs
4. **Customize**: Adjust colors, size, and orientation
5. **Generate**: Create beautiful tessellated kumiko art!

---

*The tessellated grid system ensures that every triangle connects perfectly with its neighbors, creating the seamless, continuous patterns that are the hallmark of traditional kumiko woodworking.*