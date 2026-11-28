# 🔗 Linkify

<p align="center">
  <strong>A Simple, Fast & Powerful URL Shortener</strong>
</p>

<p align="center">
  <a href="https://linkifypro.ethiodeploy.app">🌐 Live Demo</a> •
  <a href="https://github.com/MRcodad/linkify">📦 GitHub Repository</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License">
</p>

---

## 🌍 Language / زبان

**[🇮🇷 فارسی](#-معرفی-linkify) | [🇬🇧 English](#-about-linkify)**

---

# 🇮🇷 معرفی Linkify

**Linkify** یک ابزار کوتاه‌کننده لینک مدرن، سریع و کاربردی است که به شما امکان می‌دهد لینک‌های طولانی خود را به آدرس‌هایی کوتاه و قابل اشتراک‌گذاری تبدیل کنید.

با رابط کاربری ساده و پنل مدیریت، می‌توانید لینک‌های خود را مدیریت کرده و آمار بازدید آن‌ها را بررسی کنید.

### ✨ امکانات

- 🔗 کوتاه کردن لینک‌های طولانی
- 📊 مشاهده آمار کلیک و بازدید لینک‌ها
- 📱 طراحی واکنش‌گرا برای موبایل و دسکتاپ
- 🔐 پنل مدیریت اختصاصی
- 📱 ساخت QR Code برای لینک‌ها
- ⏳ امکان تعیین زمان انقضای لینک‌ها
- ⚡ رابط کاربری سریع و ساده
- 🐳 پشتیبانی از Docker
- 💾 ذخیره‌سازی اطلاعات با SQLite

### 🚀 نسخه آنلاین

می‌توانید بدون نصب برنامه از نسخه آنلاین Linkify استفاده کنید:

**[ورود به Linkify](https://linkifypro.ethiodeploy.app/)**

### 🛠️ تکنولوژی‌های استفاده‌شده

| فناوری | کاربرد |
|---|---|
| Node.js | محیط اجرای برنامه |
| Express.js | مدیریت سرور و API |
| SQLite | ذخیره اطلاعات |
| HTML / CSS / JavaScript | رابط کاربری |
| Docker | استقرار و اجرای برنامه |

### 💻 نصب و اجرا

ابتدا پروژه را دریافت کنید:

```bash
git clone https://github.com/MRcodad/linkify.git
cd linkify
```

وابستگی‌ها را نصب کنید:

```bash
npm install
```

فایل تنظیمات را از روی نمونه بسازید:

```bash
cp .env.example .env
```

سپس مقادیر موردنیاز را در فایل `.env` تنظیم کنید:

```env
SESSION_SECRET=your_random_secret
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_secure_password
BASE_URL=http://localhost:3000
```

برنامه را اجرا کنید:

```bash
npm start
```

حالا برنامه در آدرس زیر در دسترس خواهد بود:

`http://localhost:3000`

### 🐳 اجرای پروژه با Docker

```bash
docker compose up -d --build
```

### 🔒 امنیت

- اطلاعات محرمانه خود را در مخزن GitHub قرار ندهید.
- از رمز عبور قوی برای پنل مدیریت استفاده کنید.
- برای اجرای عمومی، از HTTPS استفاده کنید.
- برای حفظ اطلاعات SQLite در استقرار Docker، فضای ذخیره‌سازی دائمی تنظیم کنید.

### 👨‍💻 توسعه‌دهنده

**MRcodad**

ساخته‌شده با ❤️ برای ساده‌تر کردن اشتراک‌گذاری لینک‌ها.

---

# 🇬🇧 About Linkify

**Linkify** is a modern, fast, and easy-to-use URL shortener that transforms long URLs into short, shareable links.

With its clean interface and administration dashboard, you can manage your shortened URLs and monitor their performance.

### ✨ Features

- 🔗 Shorten long URLs
- 📊 Track link clicks and visits
- 📱 Responsive design for mobile and desktop
- 🔐 Dedicated admin dashboard
- 📱 Generate QR codes for shortened URLs
- ⏳ Set expiration dates for links
- ⚡ Fast and user-friendly interface
- 🐳 Docker support
- 💾 SQLite database storage

### 🚀 Live Demo

Try Linkify online:

**[Open Linkify](https://linkifypro.ethiodeploy.app/)**

### 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js | Backend framework |
| SQLite | Database |
| HTML / CSS / JavaScript | Frontend |
| Docker | Deployment |

### 💻 Installation

Clone the repository:

```bash
git clone https://github.com/MRcodad/linkify.git
cd linkify
```

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the required environment variables:

```env
SESSION_SECRET=your_random_secret
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_secure_password
BASE_URL=http://localhost:3000
```

Start the application:

```bash
npm start
```

The application will be available at:

`http://localhost:3000`

### 🐳 Docker Deployment

```bash
docker compose up -d --build
```

### 🔒 Security

- Never commit sensitive credentials to GitHub.
- Use a strong password for the admin dashboard.
- Enable HTTPS for production deployments.
- Configure persistent storage to protect SQLite data across deployments.

### 👨‍💻 Developer

**MRcodad**

Built with ❤️ to make link sharing easier.

---

<p align="center">
  <strong>Linkify — Short Links. Simple Sharing.</strong>
</p>

<p align="center">
  🌐 <a href="https://linkifypro.ethiodeploy.app/">Website</a> •
  💻 <a href="https://github.com/MRcodad/linkify">GitHub</a>
</p>
