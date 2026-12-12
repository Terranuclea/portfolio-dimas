# 🚀 GitHub Pages Deployment - Final Steps

## ✅ What's Done

1. ✅ Static export configured (`next.config.ts`)
2. ✅ GitHub Actions workflow created (`.github/workflows/deploy.yml`)
3. ✅ Build successful → `/out` directory ready
4. ✅ Workflow pushed to repo

---

## 🔧 Enable GitHub Pages (Manual - 2 menit)

### Step 1: Buka Repo Settings
1. Buka: https://github.com/Terranuclea/portfolio-dimas/settings/pages
2. Atau navigasi:
   - Buka repo: https://github.com/Terranuclea/portfolio-dimas
   - Click **Settings** (tab kanan atas)
   - Sidebar kiri: scroll ke **Pages**

### Step 2: Configure Source
1. **Source**: Pilih `GitHub Actions` (bukan "Deploy from a branch")
2. Save/Apply

### Step 3: Trigger Workflow
1. Workflow otomatis trigger dari push tadi
2. Atau manual trigger:
   - Buka: https://github.com/Terranuclea/portfolio-dimas/actions
   - Click workflow "Deploy to GitHub Pages"
   - Click "Run workflow" (kanan atas)
   - Click green "Run workflow" button

### Step 4: Wait for Deploy (~2-3 menit)
1. Monitor progress: https://github.com/Terranuclea/portfolio-dimas/actions
2. Status akan berubah:
   - 🟡 Yellow (in progress)
   - ✅ Green (success)

### Step 5: Access Live Site
**URL**: https://terranuclea.github.io/portfolio-dimas/

---

## 🎯 Alternative: Make Repo Public (Optional)

Kalau mau GitHub Pages tanpa upgrade GitHub Pro:

1. Buka: https://github.com/Terranuclea/portfolio-dimas/settings
2. Scroll ke paling bawah → **Danger Zone**
3. Click **Change visibility** → Make public
4. Confirm

**Note**: Private repos butuh GitHub Pro untuk Pages. Public repos free.

---

## 🔍 Troubleshooting

### Workflow gagal?
- Check logs: https://github.com/Terranuclea/portfolio-dimas/actions
- Error "pages not enabled"? → Set Source ke "GitHub Actions" (Step 2)

### 404 setelah deploy?
- Wait 2-3 menit untuk DNS propagation
- Check workflow selesai dengan ✅ green checkmark

### basePath issue?
- URL harus: `https://terranuclea.github.io/portfolio-dimas/`
- (Note trailing slash `/`)

---

## 📝 Next Steps After Deploy

1. **Custom Domain** (Optional):
   - Settings → Pages → Custom domain
   - Add: `portfolio.yourdomain.com`
   - Configure DNS CNAME

2. **Update Content**:
   - Edit components
   - `git push` → auto redeploy via Actions

3. **LinkedIn Integration**:
   - Coordinate dengan Hikaru untuk certification data
   - Update `CertificationsSection.tsx`

---

**Current Status**: ⏳ Waiting for manual GitHub Pages activation

**Next**: Buka https://github.com/Terranuclea/portfolio-dimas/settings/pages
