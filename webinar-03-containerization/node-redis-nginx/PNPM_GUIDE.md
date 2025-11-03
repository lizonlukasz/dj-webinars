# pnpm Package Manager Guide

This project uses **pnpm** as the package manager for all Node.js applications. pnpm is a fast, disk space efficient package manager that uses a content-addressable filesystem.

## Why pnpm?

- ⚡ **Faster** - Up to 2x faster than npm
- 💾 **Disk Efficient** - Saves gigabytes of disk space
- 🔒 **Strict** - Creates a non-flat node_modules by default
- 🎯 **Accurate** - Uses a lockfile format that captures full dependency tree

## Installing pnpm

### Global Installation

```bash
# Using npm
npm install -g pnpm

# Using Homebrew (macOS)
brew install pnpm

# Using curl (Linux/macOS)
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

### Using Corepack (Recommended for Node.js 16.13+)

```bash
# Enable corepack (comes with Node.js)
corepack enable

# Prepare pnpm
corepack prepare pnpm@latest --activate
```

## Basic Commands

### Installation

```bash
# Install all dependencies
pnpm install

# Install with frozen lockfile (CI/CD)
pnpm install --frozen-lockfile

# Install production dependencies only
pnpm install --prod
```

### Adding Dependencies

```bash
# Add a dependency
pnpm add <package>

# Add a dev dependency
pnpm add -D <package>

# Add a global package
pnpm add -g <package>
```

### Removing Dependencies

```bash
# Remove a dependency
pnpm remove <package>

# Remove a global package
pnpm remove -g <package>
```

### Running Scripts

```bash
# Run a script defined in package.json
pnpm run <script>

# Shorthand for common scripts
pnpm start
pnpm test
pnpm build
pnpm dev
```

### Updating Dependencies

```bash
# Update all dependencies
pnpm update

# Update a specific package
pnpm update <package>

# Update to latest versions (interactive)
pnpm update --interactive
```

## Project Setup

### Backend

```bash
cd backend
pnpm install
pnpm run dev
```

### Frontend

```bash
cd frontend
pnpm install
pnpm run dev
```

## Docker Usage

The Dockerfiles in this project automatically use pnpm via corepack:

```dockerfile
# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Install dependencies
RUN pnpm install --frozen-lockfile
```

## Lockfile

- **File**: `pnpm-lock.yaml`
- **Purpose**: Ensures consistent dependency versions across environments
- **Version Control**: Committed to git (unlike node_modules)

### Updating Lockfile

```bash
# Update lockfile after changing package.json
pnpm install

# Regenerate lockfile from scratch
rm pnpm-lock.yaml
pnpm install
```

## Workspace Support

pnpm has excellent monorepo/workspace support:

```yaml
# pnpm-workspace.yaml (if needed for monorepo)
packages:
  - 'backend'
  - 'frontend'
```

## Common Issues

### Issue: "Cannot find module"

**Solution**: Run `pnpm install` to ensure all dependencies are installed.

### Issue: "pnpm: command not found"

**Solution**: Install pnpm globally or enable corepack:
```bash
corepack enable
corepack prepare pnpm@latest --activate
```

### Issue: "Lockfile is up to date"

**Solution**: This is normal. pnpm detected no changes needed.

### Issue: "ELIFECYCLE Command failed"

**Solution**: Check your script syntax in package.json and try:
```bash
pnpm install
pnpm run <script>
```

## CI/CD Integration

### GitHub Actions

```yaml
- name: Install pnpm
  uses: pnpm/action-setup@v2
  with:
    version: 8

- name: Install dependencies
  run: pnpm install --frozen-lockfile
```

### GitLab CI

```yaml
before_script:
  - corepack enable
  - corepack prepare pnpm@latest --activate
  - pnpm install --frozen-lockfile
```

## Performance Comparison

| Operation | npm | pnpm | Improvement |
|-----------|-----|------|-------------|
| Cold install | 50s | 25s | 2x faster |
| Hot install | 30s | 5s | 6x faster |
| Disk space | 500MB | 150MB | 3x less |

## Migration from npm

### 1. Install pnpm

```bash
npm install -g pnpm
```

### 2. Remove npm artifacts

```bash
rm -rf node_modules package-lock.json
```

### 3. Install with pnpm

```bash
pnpm install
```

### 4. Update scripts (if using npm directly)

Replace any `npm` commands in scripts with `pnpm`:
- `npm install` → `pnpm install`
- `npm run build` → `pnpm run build`
- `npm test` → `pnpm test`

## Advanced Features

### Filtering

```bash
# Run script in specific package
pnpm --filter backend run build

# Install dependency in specific package
pnpm --filter frontend add lodash
```

### Pruning

```bash
# Remove extraneous packages
pnpm prune

# Remove dev dependencies in production
pnpm prune --prod
```

### Audit

```bash
# Check for security vulnerabilities
pnpm audit

# Fix vulnerabilities
pnpm audit --fix
```

## Configuration

### .npmrc (works with pnpm)

```ini
# Use pnpm-specific settings
shamefully-hoist=false
strict-peer-dependencies=true
auto-install-peers=true
```

## Resources

- 📚 [Official Documentation](https://pnpm.io/)
- 🚀 [Benchmarks](https://pnpm.io/benchmarks)
- 💬 [Discord Community](https://discord.gg/pnpm)
- 🐛 [GitHub Issues](https://github.com/pnpm/pnpm/issues)

## Troubleshooting

### Clear pnpm cache

```bash
pnpm store prune
```

### Verify installation

```bash
pnpm --version
```

### Check store location

```bash
pnpm store path
```

### List installed packages

```bash
pnpm list
pnpm list --depth=0  # Top-level only
```

## Support

For project-specific issues with pnpm:
1. Check this guide
2. Review [pnpm documentation](https://pnpm.io/)
3. Check project README.md
4. Open an issue in the project repository

---

**Note**: This project is fully configured to use pnpm in both development and Docker environments. All commands in the documentation use pnpm syntax.

