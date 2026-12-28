# DCInside Userscripts

Userscripts for DCInside. I use Firefox and ViolentMonkey.

## Installation

Install [Violentmonkey](https://violentmonkey.github.io/get-it/), then choose a script below.

## Scripts

### DCInside Anti-Kidnap

Automatically enables **No Repost** and **Request Exclusion from Realtime Best** on the post editor in regular, minor, and mini galleries. ([Install](https://github.com/musikpark/dcinside-userscripts/raw/refs/heads/main/dcinside-anti-kidnap.user.js))

### DCInside One-Click Login

Signs you in when you click **로그인** on a DCInside gallery page. Set `USER_ID` and `PASSWORD` in your local copy. ([Install](https://github.com/musikpark/dcinside-userscripts/raw/refs/heads/main/dcinside-one-click-login.user.js))

### DCInside Gallery Info Widget

Moves gallery information and gallery-specific recommended posts to the sidebar, excluding Realtime Best posts. Supports regular, minor, and mini galleries. ([Install](https://github.com/musikpark/dcinside-userscripts/raw/refs/heads/main/dcinside-gallery-info-widget.user.js))

Requires [uBlock Origin](https://github.com/gorhill/uBlock) and the companion filter list for the intended layout. The filter list also includes additional cosmetic tweaks for DCInside.

#### Subscribe to the filter list

[Subscribe to DCInside Cosmetic Filters](https://subscribe.adblockplus.org/?location=https%3A%2F%2Fraw.githubusercontent.com%2Fmusikpark%2Fdcinside-userscripts%2Fmain%2Fdcinside-filters.txt&title=DCInside%20Cosmetic%20Filters)

Or add the filter list manually:

1. Open the uBlock Origin dashboard.
2. Select **Filter lists**.
3. Under **Custom**, enable **Import**.
4. Paste the following URL:

   ```text
   https://raw.githubusercontent.com/musikpark/dcinside-userscripts/main/dcinside-filters.txt
   ```

5. Click **Apply changes**.

The subscribed list updates automatically. Alternatively, copy the rules from the [filter list](https://raw.githubusercontent.com/musikpark/dcinside-userscripts/main/dcinside-filters.txt) into **My filters**. See the [uBlock Origin filter list documentation](https://github.com/gorhill/uBlock/wiki/Dashboard:-Filter-lists) for more information.
