# HelpDesk-Pro

A local full-stack help-desk application built with Java 21, Spring Boot 3, Spring Security, JWT, MySQL, React and Vite.

## Features
- Ticket dashboard: create, view, search, filter, edit and update ticket status
- User registration and login
- BCrypt password hashing
- Signed JWT access tokens (24-hour expiry)
- `ADMIN` and `AGENT` roles
- All ticket endpoints require authentication; only Admin can delete tickets
- React login/register UI; token kept in browser `sessionStorage`

## Requirements
- JDK 21
- Maven 3.9+
- MySQL 8+
- Node.js 20+ and npm

## 1. Create the database and application user
Run in MySQL as an administrator. Replace the password locally; do not commit it or share it.

```sql
CREATE DATABASE IF NOT EXISTS helpdesk_pro_db;
CREATE USER IF NOT EXISTS 'helpdesk_user'@'localhost' IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON helpdesk_pro_db.* TO 'helpdesk_user'@'localhost';
FLUSH PRIVILEGES;
```

## 2. Start the backend (PowerShell)
Open PowerShell in the project directory:

```powershell
cd backend
# Database username: helpdesk_user
$secure = Read-Host 'Enter the MySQL application-user password' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
$bytes = New-Object byte[] 64
$rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $rng.Dispose()
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
mvn spring-boot:run
```

Keep this terminal open. The generated JWT key is for this local run. Generate a new key in the same way after opening a new backend terminal. Changing the key invalidates previously issued tokens.

Backend URL: `http://localhost:8080`

## 3. Start the frontend
Open a second PowerShell window:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## 4. Create the first Admin
1. Register through the UI. Public registration always creates an `AGENT`; users cannot choose their own role.
2. In MySQL Workbench, connect as a database administrator and run this for the email you just registered:

```sql
UPDATE helpdesk_pro_db.users
SET role = 'ADMIN'
WHERE email = 'YOUR_REGISTERED_EMAIL';
```

3. Sign out and sign in again. The new JWT will contain the Admin role.

Do not expose database administrator credentials to the application. Only trusted administrators should be able to run this SQL. Additional users registering through the UI receive the Agent role.

## API overview

### Public
- `POST /api/auth/register` — `{ "name": "Your Name", "email": "you@example.com", "password": "at-least-8-chars" }`
- `POST /api/auth/login` — `{ "email": "you@example.com", "password": "your-password" }`

Both return a bearer token and user details. Registration assigns `AGENT` by default.

### Authenticated (send `Authorization: Bearer <token>`)
- `GET /api/tickets`
- `GET /api/tickets/{id}`
- `GET /api/tickets/stats`
- `POST /api/tickets`
- `PUT /api/tickets/{id}`
- `PATCH /api/tickets/{id}/status`

### Admin only
- `DELETE /api/tickets/{id}`

## Configuration
The backend reads database credentials from `DB_PASSWORD`, and the Base64 JWT signing key from `JWT_SECRET`. Never put real secrets in source control. The frontend API URL can be overridden with `VITE_API_BASE_URL`.

## Security notes
This is a learning/portfolio project, not a production-hardened service. For production, use HTTPS, secure token storage (prefer HttpOnly Secure cookies with CSRF protections), rate limiting, audit logging, stronger account lifecycle controls, secret management, and automated security tests. The browser currently keeps the bearer token in `sessionStorage`, which is vulnerable to token theft if an XSS flaw is introduced.

