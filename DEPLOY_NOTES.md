# Deploy Notes

## Current Context

- Project: `C:\Workspace\socket-web-app-demo`
- App type: Node/NestJS + Socket.IO demo without a database.
- Goal: learn deployment by doing the steps manually.
- AWS CLI `aws configure` was completed.
- EB CLI was installed with `ebcli_installer.py` and works inside this virtual environment:

```powershell
C:\Users\ysm\.ebcli-virtual-env\Scripts\Activate.ps1
```

## Elastic Beanstalk

- Pronunciation: Elastic Beanstalk = "일래스틱 빈스토크"; often shortened to "EB".
- Region used: `ap-northeast-2` Seoul.
- Platform: Node.js.
- CodeCommit should not be used for this project.
- EB environment was created once, opened successfully in the browser, then terminated.
- EB itself has no extra service fee; costs come from created AWS resources such as EC2, Load Balancer, EBS, data transfer, and CloudWatch logs.
- Termination can take a few minutes because EB deletes the underlying AWS resources.

Useful commands:

```powershell
cd C:\Workspace\socket-web-app-demo
C:\Users\ysm\.ebcli-virtual-env\Scripts\Activate.ps1
eb init
eb create socket-web-app-demo-env
eb status
eb open
eb logs
eb terminate socket-web-app-demo-env
```

## Git Notes

- GitHub remote should be `origin`:

```text
git@github.com:itcenglish-sanmin/socket-web-app-demo.git
```

- CodeCommit remote was accidentally added as `codecommit-origin`.
- If `git push` tries to push to CodeCommit, reset upstream to GitHub:

```powershell
git branch --unset-upstream
git push -u origin main
git remote remove codecommit-origin
git remote -v
```

- `.gitignore` received standard EB rules:

```gitignore
# Elastic Beanstalk Files
.elasticbeanstalk/*
!.elasticbeanstalk/*.cfg.yml
!.elasticbeanstalk/*.global.yml
```

## App Fix Applied

File changed:

```text
public/app.js
```

Reason:

- Host actions were not reliably reaching viewers after deployment.
- The app used `socket.id` for room authority, so reconnects could make the server reject later host updates.
- Opening a share link in the same browser could restore the saved host session instead of joining as a guest.

Fix:

- Re-identify host/guest after Socket.IO reconnects.
- Join share links as guest even if host data exists in localStorage.
- Show a message if the server rejects a host state update.

Verification:

```powershell
npm run build
```

## Deploy Flow

Manual deploy flow:

```powershell
cd C:\Workspace\socket-web-app-demo
C:\Users\ysm\.ebcli-virtual-env\Scripts\Activate.ps1
npm run build
git status
git add public/app.js .gitignore DEPLOY_NOTES.md
git commit -m "Fix socket room rejoin behavior"
git push
eb deploy
```

## Concepts Covered

- Socket.IO keeps a browser-server connection open and sends small JSON events for host/viewer state sync.
- HTTPS is needed for browser security-sensitive APIs like screen sharing, camera, microphone, and clipboard in many cases.
- Socket.IO itself can work over HTTP, but production apps should use HTTPS.
- Vercel is simpler for frontend/Next.js-style apps but not ideal for long-running Socket.IO servers.
- Render is simpler than AWS for Node + WebSocket apps.
- Azure App Service is a good next comparison target after AWS EB.
- CI/CD can later replace manual `eb deploy` with a GitHub Actions flow.

## Suggested Next Learning Steps

1. Deploy the same app to Azure App Service.
2. Deploy the same app to Render and compare with AWS EB.
3. Add GitHub Actions CI/CD for build/test/deploy.
