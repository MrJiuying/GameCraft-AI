const fs = require('fs');
const path = require('path');

// 1. 自动生成 tailwind.config.js
const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f1115',
          node: '#1e2128',
          accent: '#3b82f6'
        }
      }
    },
  },
  plugins: [],
}`;

// 2. 自动生成 postcss.config.js
const postcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

console.log("🚀 开始自动化配置环境...");

try {
  fs.writeFileSync(path.join(__dirname, '../tailwind.config.js'), tailwindConfig);
  console.log("✅ tailwind.config.js 已生成");
  
  fs.writeFileSync(path.join(__dirname, '../postcss.config.js'), postcssConfig);
  console.log("✅ postcss.config.js 已生成");
  
  console.log("\n🎉 环境配置完成！请运行 'npm run dev' 启动项目。");
} catch (err) {
  console.error("❌ 配置失败:", err);
}