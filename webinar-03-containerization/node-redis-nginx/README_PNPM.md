# 📦 Package Manager: pnpm

This project uses **pnpm** instead of npm for faster installs and better disk space efficiency.

## Quick Start

### 1. Install pnpm (if not already installed)

**Using corepack (recommended, comes with Node.js 16.13+):**
```bash
corepack enable
```

**Or install globally:**
```bash
npm install -g pnpm
```

### 2. Install dependencies

**Backend:**
```bash
cd backend
pnpm install
```

**Frontend:**
```bash
cd frontend
pnpm install
```

### 3. Run development servers

**Backend:**
```bash
cd backend
pnpm run dev
```

**Frontend:**
```bash
cd frontend
pnpm run dev
```

## Why pnpm?

✅ **2-3x faster** than npm  
✅ **Saves disk space** - shared dependencies across projects  
✅ **Strict dependency resolution** - better security  
✅ **Fully compatible** with npm packages  

## Docker Usage

The Dockerfiles automatically use pnpm via corepack - no additional setup needed!

## Commands Quick Reference

| Task | Command |
|------|---------|
| Install dependencies | `pnpm install` |
| Add dependency | `pnpm add <package>` |
| Add dev dependency | `pnpm add -D <package>` |
| Remove dependency | `pnpm remove <package>` |
| Run script | `pnpm run <script>` |
| Update dependencies | `pnpm update` |
| Clean cache | `pnpm store prune` |

## More Information

See [PNPM_GUIDE.md](PNPM_GUIDE.md) for detailed documentation.

---

**Note**: All documentation and commands in this project use pnpm syntax. If you see any npm commands, they should be replaced with pnpm equivalents.

