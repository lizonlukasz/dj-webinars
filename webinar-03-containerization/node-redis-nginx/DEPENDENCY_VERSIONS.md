# Dependency Version Management

This project uses **fixed versions** (no `^` or `~` ranges) for all dependencies to ensure consistent, reproducible builds across all environments.

## Why Fixed Versions?

✅ **Reproducible Builds** - Same code produces identical builds every time  
✅ **No Surprise Updates** - Dependencies won't change unexpectedly  
✅ **Easier Debugging** - Know exactly which versions are in use  
✅ **Security Control** - Explicitly control when to update dependencies  
✅ **CI/CD Consistency** - Same versions in dev, staging, and production  

## Current Versions

### Frontend Dependencies

#### Production Dependencies
```json
{
  "react": "18.3.1",           // Latest React 18.x
  "react-dom": "18.3.1"        // Latest React DOM 18.x
}
```

#### Development Dependencies
```json
{
  "@types/react": "18.3.12",         // React TypeScript types
  "@types/react-dom": "18.3.1",      // React DOM TypeScript types
  "@vitejs/plugin-react": "4.3.3",   // Vite React plugin
  "typescript": "5.6.3",             // TypeScript compiler
  "vite": "7.1.12"                   // Vite 7 (latest version)
}
```

### Backend Dependencies

#### Production Dependencies
```json
{
  "express": "4.21.1",        // Web framework
  "pg": "8.13.1",            // PostgreSQL client
  "redis": "4.7.0",          // Redis client
  "cors": "2.8.5",           // CORS middleware
  "helmet": "8.0.0",         // Security headers
  "compression": "1.7.5",    // Response compression
  "morgan": "1.10.0"         // HTTP logger
}
```

#### Development Dependencies
```json
{
  "nodemon": "3.1.7"         // Auto-restart on file changes
}
```

## Updating Dependencies

### Manual Updates

To update a specific package:

```bash
# Frontend
cd frontend
pnpm add <package>@<version>

# Backend
cd backend
pnpm add <package>@<version>
```

### Checking for Updates

```bash
# Check outdated packages
pnpm outdated

# Interactive update
pnpm update --interactive
```

### Update Strategy

1. **Patch Updates** (e.g., 4.21.0 → 4.21.1)
   - Usually safe, bug fixes only
   - Can update immediately after testing

2. **Minor Updates** (e.g., 4.21.0 → 4.22.0)
   - New features, backward compatible
   - Test thoroughly before updating

3. **Major Updates** (e.g., 4.x.x → 5.0.0)
   - Breaking changes possible
   - Review changelog carefully
   - Test extensively
   - Update gradually

## Version Update Checklist

Before updating any dependency:

- [ ] Check changelog for breaking changes
- [ ] Review security advisories
- [ ] Test locally with `pnpm install`
- [ ] Run all tests
- [ ] Test in Docker: `docker-compose up -d --build`
- [ ] Check for deprecation warnings
- [ ] Update documentation if needed
- [ ] Commit lockfile changes

## Key Changes Made

### 1. Removed Terser Dependency ✅

**Problem**: Build failed with "terser not found" error

**Solution**: Changed Vite minifier from `terser` to `esbuild` (built-in)

**File**: `frontend/vite.config.ts`
```typescript
build: {
  minify: 'esbuild', // Was 'terser' - no longer needed
}
```

**Benefits**:
- No extra dependency required
- Faster build times
- Smaller bundle in production

### 2. Updated to Vite 7 ✅

**Old**: vite ^5.0.8  
**New**: vite 7.1.12

**Why**: Vite 7 includes:
- Better performance
- Improved HMR (Hot Module Replacement)
- Enhanced build optimizations
- Better TypeScript support
- Bug fixes and security updates

### 3. Fixed All Version Ranges ✅

**Before**:
```json
{
  "react": "^18.2.0",
  "vite": "^5.0.8"
}
```

**After**:
```json
{
  "react": "18.3.1",
  "vite": "7.1.12"
}
```

## Security Updates

To check for security vulnerabilities:

```bash
# Check for vulnerabilities
pnpm audit

# Fix vulnerabilities (updates dependencies)
pnpm audit --fix

# Note: With fixed versions, you control when to update
```

## Lockfile Management

The `pnpm-lock.yaml` file locks ALL transitive dependencies:

- **Always commit** `pnpm-lock.yaml` to version control
- **Update lockfile** after changing `package.json`:
  ```bash
  pnpm install
  ```
- **Regenerate lockfile** (if corrupted):
  ```bash
  rm pnpm-lock.yaml
  pnpm install
  ```

## Compatibility Notes

### Node.js Version
- **Required**: Node.js 18.x or 20.x
- **Recommended**: Node.js 20.x LTS
- **Docker**: Uses `node:20-alpine`

### Browser Support
With current Vite 6 and React 18.3 configuration:
- Chrome/Edge: Last 2 versions
- Firefox: Last 2 versions
- Safari: Last 2 versions
- No IE11 support (modern browsers only)

## Breaking Changes Log

### Vite 5 → Vite 7
- ✅ No breaking changes for our configuration
- ✅ Build output remains compatible
- ✅ All plugins work without changes
- ✅ Environment API improvements
- ✅ Better performance and optimization

### React 18.2 → 18.3
- ✅ No breaking changes
- ✅ Bug fixes and performance improvements

### Helmet 7 → 8
- ⚠️ Some default CSP settings changed
- ✅ Our configuration unaffected

## Rollback Instructions

If updates cause issues:

### 1. Revert package.json
```bash
git checkout HEAD -- package.json
```

### 2. Revert lockfile
```bash
git checkout HEAD -- pnpm-lock.yaml
```

### 3. Reinstall
```bash
rm -rf node_modules
pnpm install
```

### 4. Rebuild Docker
```bash
docker-compose up -d --build --force-recreate
```

## Monitoring Dependencies

### Automated Tools (Optional)

For automated dependency monitoring:

1. **Dependabot** (GitHub)
   - Automatic PR for updates
   - Security vulnerability alerts

2. **Renovate** (Multi-platform)
   - More customizable than Dependabot
   - Better for monorepos

3. **Snyk**
   - Security-focused
   - Detailed vulnerability reports

## Best Practices

1. ✅ **Use fixed versions** (no `^` or `~`)
2. ✅ **Always commit lockfiles**
3. ✅ **Update dependencies regularly** (monthly)
4. ✅ **Test thoroughly after updates**
5. ✅ **Read changelogs before updating**
6. ✅ **Update one major dependency at a time**
7. ✅ **Keep Node.js version up to date**

## Resources

- [npm semver calculator](https://semver.npmjs.com/)
- [Vite 6 Release Notes](https://vitejs.dev/blog/)
- [React 18 Changelog](https://react.dev/blog)
- [pnpm versioning](https://pnpm.io/cli/add#--save-exact)

## Last Updated

**Date**: November 3, 2025  
**Vite Version**: 7.1.12  
**React Version**: 18.3.1  
**Node Version**: 20-alpine (Docker)

---

For questions about dependency management, see [PNPM_GUIDE.md](PNPM_GUIDE.md).

