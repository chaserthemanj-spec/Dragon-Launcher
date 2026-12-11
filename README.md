# Dragon Launcher

A Windows desktop launcher starter built with Electron, plus a static promotional website.

## Desktop app

Requirements: Windows 10/11 x64 and Node.js 22 LTS.

1. Extract this folder.
2. Double-click `Build-Dragon-Launcher.bat`.
3. When the build completes, find `dist/Dragon-Launcher-Setup-1.0.0.exe`.

Or run `npm install`, `npm start` for development, and `npm run dist:win` to build the installer.

The desktop app includes the Dragon Launcher UI and a Modrinth search page. The Install Mod action fetches a compatible release from Modrinth and writes its primary `.jar` into the default Minecraft `mods` folder. Review mod dependencies and compatibility before launching Minecraft.

## Website

The static website is in `website/`. Open `website/index.html` to preview it, or deploy the `website/` folder to GitHub Pages, Netlify, or another static host. Before publishing, replace `YOUR_GITHUB_USERNAME` in `website/index.html` with the actual GitHub account/repository and publish a Windows installer to that repository's Releases page.

## Current limitations

- Minecraft launching and Microsoft account authentication are not implemented.
- Friends, shop, locker, and rank labels are interface previews; there is no online account/backend or real permission system.
- Mod installation installs the primary compatible `.jar` only; it does not automatically resolve dependencies or remove conflicting mods.
- The Windows `.exe` must be built on Windows (or via the included GitHub Actions workflow). This source archive is not itself the installer.

## Automatic updates and GitHub publishing

This project is configured to check for published GitHub releases when the packaged app starts. It downloads updates in the background and shows a Windows notification when an update is ready; clicking the notification restarts the app to install it.

Repository publishing is configured for `chaserthemanj-spec/Dragon-Launcher`.

Before publishing:
1. In the GitHub repository, create a repository Actions secret named `GH_TOKEN`. Its value must be a GitHub token with permission to create and update releases in this repository (for fine-grained tokens, grant repository Contents read/write access).
2. Upload the contents of this project folder to the root of the GitHub repository (so `package.json`, `main.js`, and `.github/` are at the repository root).
3. Commit and push the files.
4. Create and push a new version tag that matches the package version. For this source, use `v1.0.1`:
   `git tag v1.0.1`
   `git push origin v1.0.1`

The tag-triggered GitHub Actions workflow builds the Windows installer and publishes it as a GitHub Release. Future app updates require increasing `version` in `package.json`, updating the preload version, and publishing a matching `vX.Y.Z` tag. The installed app checks the GitHub Releases feed for updates.

For a manual workflow run, GitHub Actions can also build an installer artifact, but the automatic updater needs a published GitHub Release. The secret is never stored in the app source code.



## Third-party notices

Modrinth is an independent platform. Dragon Launcher is not affiliated with Mojang, Microsoft, or Modrinth. Minecraft is a trademark of Microsoft.
