# 🚀 Boba Royal - Quick Start Guide

## Welcome to Boba Royal!

This guide will help you get the application running in under 5 minutes.

## 📋 Prerequisites

- ✅ Modern web browser (Chrome, Firefox, Safari, Edge)
- ✅ No installation required!
- ✅ No build tools needed!

## 🏃 Running the Application

### Method 1: Open Directly (Simplest)

1. Navigate to the project folder: `C:\Users\EUGENE\Downloads\BOBA ROYAL`
2. Double-click `index.html`
3. The application will open in your default browser

**Note**: Some features (like module imports) may not work due to CORS restrictions.

### Method 2: Using a Local Server (Recommended)

#### Option A: Node.js http-server
```powershell
# Navigate to project directory
cd "C:\Users\EUGENE\Downloads\BOBA ROYAL"

# Run http-server (install if needed)
npx http-server -p 8000 -o

# Browser will open automatically to http://localhost:8000
```

#### Option B: Python Server
```powershell
# Navigate to project directory
cd "C:\Users\EUGENE\Downloads\BOBA ROYAL"

# Python 3
python -m http.server 8000

# Then open browser to: http://localhost:8000
```

#### Option C: PHP Server
```powershell
# Navigate to project directory
cd "C:\Users\EUGENE\Downloads\BOBA ROYAL"

# Start PHP server
php -S localhost:8000

# Then open browser to: http://localhost:8000
```

#### Option D: VS Code Live Server
1. Open project folder in VS Code
2. Install "Live Server" extension (if not installed)
3. Right-click `index.html`
4. Select "Open with Live Server"
5. Browser opens automatically

## 🎯 Quick Tour

### 1. Homepage
- View hero section with featured products
- See "How It Works" section
- Click "Shop Starter Kits" to browse products

### 2. Shop Page
- Browse 20+ premium boba products
- Use filters (category, flavor, price)
- Add products to cart
- Watch cart badge update in real-time

### 3. Shopping Cart
- View cart items
- Adjust quantities
- See free shipping progress
- Proceed to checkout

### 4. Checkout
- Fill in shipping information
- Select payment method
- Review order
- Complete purchase

### 5. Admin Dashboard
**Login Credentials**:
- Email: `admin@bobaroval.com`
- Password: `admin123`

**Features**:
- View all products
- Add new products
- Track inventory
- Search products

## 🧪 Test the Application

### Test Cart Functionality
1. Go to Shop page
2. Click "Add" on any product
3. Cart badge should increment
4. You'll be redirected to cart page
5. Adjust quantity using +/- buttons
6. Verify totals update correctly

### Test Filters
1. On Shop page, check a category filter
2. Products should filter immediately
3. Click a flavor button
4. Results should update
5. Click "Reset All" to clear filters

### Test Checkout Flow
1. Add products to cart
2. Click "Proceed to Checkout"
3. If not logged in, you'll be redirected to login
4. Fill in shipping information
5. Select payment method
6. Review and complete order
7. See success page

### Test Admin Features
1. Go to `/src/pages/auth.html`
2. Login with admin credentials
3. Navigate to `/src/pages/admin.html`
4. View product list
5. Try adding a new product
6. Search for products

## 🎨 Features to Explore

### Dark Mode
- Toggle dark mode (if implemented in UI)
- Or manually add `dark` class to `<html>` element in browser DevTools

### Responsive Design
- Resize browser window
- Test on mobile device
- Check tablet breakpoint

### Animations
- Hover over product cards
- Watch add-to-cart button animations
- See smooth transitions

## 📱 Mobile Testing

### Using Browser DevTools
1. Open DevTools (F12)
2. Click device toolbar icon (Ctrl+Shift+M)
3. Select device (iPhone, iPad, etc.)
4. Test touch interactions

### Using Real Device
1. Find your computer's local IP address:
   ```powershell
   ipconfig
   ```
2. Look for "IPv4 Address" (e.g., 192.168.1.100)
3. On mobile device, navigate to: `http://192.168.1.100:8000`
4. Test the application

## 🔧 Troubleshooting

### Issue: Cart not updating
**Solution**: Check browser console for errors. Ensure `cartService.js` is loading correctly.

### Issue: Images not loading
**Solution**: Check internet connection. Images are loaded from external CDN.

### Issue: Filters not working
**Solution**: Ensure JavaScript is enabled in browser.

### Issue: Can't login
**Solution**: Check credentials. Admin: `admin@bobaroval.com` / `admin123`

### Issue: CORS errors
**Solution**: Use a local server instead of opening files directly.

## 📊 Browser Console

### Check for Errors
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. All should be green (no errors)

### Expected Console Messages
```
DOMContentLoaded fired
cartService defined? true
Cart service initialized
Subscribed to cart updates
Added handlers to X buttons
```

## 🎯 Key URLs

- **Homepage**: `/index.html`
- **Shop**: `/src/pages/shop.html`
- **Cart**: `/src/pages/cart.html`
- **Checkout**: `/src/pages/checkout.html`
- **Login**: `/src/pages/auth.html`
- **Admin**: `/src/pages/admin.html`
- **Profile**: `/src/pages/profile.html`

## 📝 Test Accounts

### Admin Account
```
Email: admin@bobaroval.com
Password: admin123
```

### Create Customer Account
1. Go to `/src/pages/auth.html`
2. Click "Sign Up"
3. Enter any email and password
4. Account is created in LocalStorage

## ✅ Verification Checklist

Run through this checklist to verify everything works:

- [ ] Homepage loads without errors
- [ ] Navigation links work
- [ ] Shop page displays products
- [ ] Add to cart works
- [ ] Cart badge updates
- [ ] Cart page shows items
- [ ] Quantity controls work
- [ ] Totals calculate correctly
- [ ] Checkout form validates
- [ ] Login works
- [ ] Admin dashboard accessible
- [ ] Responsive on mobile
- [ ] No console errors

## 🎉 You're Ready!

The application is now running and ready to use. Explore all the features and enjoy building your boba tea empire!

## 📞 Need Help?

- Check `README.md` for detailed documentation
- Review `PROJECT_STATUS.md` for feature list
- Check browser console for error messages
- Verify all files are in correct locations

---

**Happy Brewing! 🧋**
