# 🎌 Kumiko Pattern Generator

A beautiful, interactive web application for generating traditional Japanese kumiko woodworking patterns as generative art. Built with TypeScript and HTML5 Canvas.

## ✨ Features

- **18 Traditional Patterns**: Authentic kumiko designs including Shippo, Asanoha, Seigaiha, and more
- **Interactive Controls**: Real-time customization of colors, sizes, and orientations
- **Triangle Orientations**: Choose between upward-pointing and sideways triangles
- **Color Customization**: Multi-color support with preset palettes
- **Pattern Filtering**: Filter by complexity (simple/medium/complex) or category (geometric/nature/abstract)
- **Export Options**: Save your creations as PNG images
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Randomizer**: Generate random combinations for inspiration

## 🚀 Quick Start

### Prerequisites

- Python 3.x (for the local server)
- A modern web browser

### Installation

1. Clone or download this repository
2. Navigate to the project directory:
   ```bash
   cd kumiko-generator
   ```

3. Start the local server:
   ```bash
   python3 serve.py
   ```

4. Open your browser and navigate to `http://localhost:3000`

That's it! The application is ready to use with no build step required.

## 🛠️ Development

### Running the Application

- `python3 serve.py` - Start the local development server
- The server runs on `http://localhost:3000` by default
- All source files are in JavaScript (ES6 modules) for direct browser execution

### Project Structure

```
kumiko-generator/
├── src/                     # TypeScript source files (for reference)
│   ├── kumiko-patterns.ts   # Pattern definitions and utilities
│   ├── kumiko-renderer.ts   # Canvas rendering engine
│   ├── app.ts              # Main application logic
│   └── index.html          # HTML template
├── dist/                   # Ready-to-run JavaScript files
│   ├── kumiko-patterns.js  # Pattern definitions (ES6 modules)
│   ├── kumiko-renderer.js  # Canvas rendering engine
│   ├── app.js             # Main application logic
│   └── index.html         # Complete HTML application
├── serve.py               # Simple Python HTTP server
└── README.md
```

## 🎨 Usage Guide

### Pattern Selection
Choose from 18 traditional kumiko patterns, each with authentic Japanese names and descriptions:
- **Shippo (七宝)** - Seven treasures pattern
- **Asanoha (麻の葉)** - Hemp leaf pattern
- **Seigaiha (青海波)** - Blue ocean waves
- And many more!

### Controls

1. **Pattern**: Select from the dropdown menu
2. **Triangle Size**: Adjust the size of individual pattern triangles
3. **Orientation**: Choose between upward-pointing (▲) or sideways (▶) triangles
4. **Render Mode**: Single large triangle or grid of multiple triangles
5. **Colors**: Customize up to 6 colors or use preset palettes
6. **Background**: Set background color or make it transparent
7. **Line Width**: Adjust stroke thickness
8. **Filters**: Filter patterns by complexity or category

### Tips for Best Results

- **Geometric patterns** work well with bold, contrasting colors
- **Nature patterns** look beautiful with earth tones and greens
- **Abstract patterns** are great for experimentation
- Try the randomizer (🎲) for unexpected combinations
- Use single mode for detailed viewing, grid mode for wallpapers

## 🎯 Pattern Categories

### By Complexity
- **Simple**: Basic geometric shapes, perfect for beginners
- **Medium**: More intricate designs with moderate detail
- **Complex**: Highly detailed patterns with many elements

### By Theme
- **Geometric**: Mathematical and architectural patterns
- **Nature**: Inspired by plants, animals, and natural phenomena
- **Abstract**: Stylized and symbolic designs

## 🔧 Customization

### Adding New Patterns

To add a new kumiko pattern, edit `dist/kumiko-patterns.js`:

```javascript
PATTERN_NAME: {
  name: 'English Name',
  nameJapanese: '日本語名',
  description: 'Pattern description',
  complexity: 'simple' | 'medium' | 'complex',
  category: 'geometric' | 'nature' | 'abstract',
  lines: [
    // Define lines using normalized coordinates (0-1)
    createLine(x1, y1, x2, y2, strokeWidth?)
  ]
}
```

### Modifying Colors

Color presets can be customized in `dist/app.js` in the `showColorPresets()` method.

## 📸 Export Options

- **PNG Export**: High-quality raster images suitable for printing and digital use
- **SVG Export**: Coming soon for vector graphics

## 🌍 Browser Compatibility

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers with HTML5 Canvas support

## 🎨 Inspiration

Kumiko (組子) is a traditional Japanese woodworking technique that involves intricate interlocking wooden pieces without nails or glue. These patterns have been used in:
- Shoji screens
- Furniture decoration
- Architectural elements
- Traditional crafts

This digital interpretation allows you to explore these beautiful patterns in new creative ways.

## 🤝 Contributing

Contributions are welcome! Areas for improvement:
- Additional traditional patterns
- SVG export functionality
- Animation features
- Pattern combination tools
- 3D visualization

## 📄 License

MIT License - feel free to use this code for your own projects!

## 🙏 Acknowledgments

- Traditional Japanese craftspeople who developed these timeless patterns
- The kumiko woodworking community for preserving these techniques
- Open source contributors and the TypeScript community

---

**Enjoy creating beautiful kumiko patterns! 🎌✨**