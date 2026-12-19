# Restore HouseSea on Windows

The .env.age snapshot contains the main local configuration encrypted with [age](https://github.com/FiloSottile/age). It excludes the secondary configuration, the database, uploaded files, uncommitted source edits or the Vercel account. Keep the passphrase in a password manager outside this repository. Anyone can download the ciphertext. Losing the passphrase means losing access to that snapshot.

## 1. Get the tools and source

Install Git and Node.js 24. Install age with the following command in PowerShell, then reopen PowerShell so that the new executable is on PATH.

~~~powershell
winget install --id FiloSottile.age -e --source winget
~~~

~~~powershell
git clone https://github.com/HVietHub/Motel-Manager-Platform.git
Set-Location Motel-Manager-Platform
age --version
~~~

## 2. Restore the main configuration

Use a fresh clone. Enter the primary passphrase only when age prompts. Do not put it in the command, a script or a chat message.

~~~powershell
if (Test-Path -LiteralPath .env) { throw "Existing .env found. Back it up before restoring." }
age -d -o .env .env.age
if ($LASTEXITCODE -ne 0) { throw "Decryption failed. Stop here." }
git check-ignore -- .env
~~~

The last command should print the ignored path. Never force-add the decrypted file. Compare the configuration with .env.example privately. Replace retired credentials and set NEXTAUTH_URL to http://localhost:3000 for local development. Use an isolated development database and sandbox services. Decrypting a snapshot does not restore provider access or rotate previously exposed credentials.

## 3. Run the application

~~~powershell
npm ci
if ($LASTEXITCODE -ne 0) { throw "Dependency installation failed." }
npm run dev
~~~

Open http://localhost:3000. Do not run seed, reset or schema migration commands against a live database.
