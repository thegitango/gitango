# Apps and sign in

People can sign in to other apps with their Gitango account. Apps can also use the
API and Git for their users. Gitango supports OAuth 2.0, OpenID Connect and sign in
with a device code.

## Apps with access to your account

When an app asks for access, Gitango shows what it will be able to do. Check the
name of the app, its owner and the permissions before you select **Allow access**.

To see all apps that can access your account, go to **Settings > Authorized apps**.
Select **Revoke** to remove an app. Its tokens stop working immediately.

## Create an app

| Place | Who can create one |
| --- | --- |
| **Settings > OAuth apps** | You |
| **Settings > OAuth apps** of an organization | Owners |
| **Administration > OAuth apps** | Administrators |

1. Select **New OAuth app**.
2. Enter the name and the homepage URL. Users see both when the app asks for
   access.
3. Enter the callback URLs. Users return to one of them after signing in.
4. Choose the type.
5. Select **Create app** and copy the client secret. You won't be able to see it
   again.

| Type | Use it for |
| --- | --- |
| Web app | Apps that run on a server. They have a client secret. |
| Desktop, mobile, command line or single page app | Apps that run on the devices of their users. They can't keep a secret, so they must use PKCE. |

A callback URL must match exactly. Only apps on `http://localhost`,
`http://127.0.0.1` and `http://[::1]` can use any port.

### Replace a client secret

An app can have two client secrets, so you can replace one without downtime:

1. Open the app and select **New client secret**.
2. Enter the new secret in the settings of your app.
3. Delete the old secret.

## Set up sign in

### Apps with OpenID Connect

Many apps, such as Grafana, Nextcloud or Keycloak, only need three values:

| Setting | Value |
| --- | --- |
| Issuer or discovery URL | `https://git.example.com` |
| Client ID | From the page of the app |
| Client secret | From the page of the app |

If the app asks for the complete discovery URL, use
`https://git.example.com/.well-known/openid-configuration`.

### Apps with support for GitHub Enterprise Server

Enter the address of your Gitango server as the GitHub URL. Gitango uses the same
paths as GitHub and accepts the names of its permissions, such as `read:org` and
`user:email`.

### Your own app

| Endpoint | URL |
| --- | --- |
| Authorization | `https://git.example.com/login/oauth/authorize` |
| Token | `https://git.example.com/login/oauth/access_token` |
| User info | `https://git.example.com/login/oauth/userinfo` |
| Device code | `https://git.example.com/login/device/code` |
| Revoke a token | `https://git.example.com/login/oauth/revoke` |
| Check a token | `https://git.example.com/login/oauth/introspect` |
| Keys for ID tokens | `https://git.example.com/login/oauth/keys` |

Send the user to the authorization endpoint:

```
https://git.example.com/login/oauth/authorize
  ?client_id=CLIENT_ID
  &redirect_uri=https://wiki.example.com/callback
  &response_type=code
  &scope=openid profile email
  &state=RANDOM_TEXT
  &code_challenge=CHALLENGE
  &code_challenge_method=S256
```

The user returns to your callback URL with a `code` and the same `state`. Exchange
the code for an access token within 10 minutes:

```sh
curl https://git.example.com/login/oauth/access_token \
  --user "CLIENT_ID:CLIENT_SECRET" \
  --data grant_type=authorization_code \
  --data code=CODE \
  --data redirect_uri=https://wiki.example.com/callback \
  --data code_verifier=VERIFIER
```

`code_challenge` and `code_verifier` are optional for web apps and required for all
others. Apps without a client secret send `client_id` in the form instead of
`--user`.

You can add these parameters to the authorization URL:

| Parameter | Description |
| --- | --- |
| `prompt=login` | The user has to sign in again |
| `prompt=consent` | Always ask the user for permission |
| `prompt=select_account` | The user can switch to another account |
| `prompt=none` | Return an error instead of showing a page |
| `max_age` | The user has to sign in again after this number of seconds |
| `login_hint` | Username or email address for the sign in page |
| `nonce` | Included in the ID token |

## Permissions

An app can ask for the [permissions of access tokens](api.md#permissions), such as
`repo:read`, and for these:

| Permission | Access |
| --- | --- |
| `openid` | Get an ID token |
| `profile` | Name, username, picture and website |
| `email` | Primary email address |
| `groups` | Organizations and teams |

The ID token and the user info endpoint contain these fields:

| Field | Permission | Description |
| --- | --- | --- |
| `sub` | `openid` | ID of the account. It never changes, so use it to recognize users. |
| `name` | `profile` | Display name |
| `preferred_username` | `profile` | Username. Users can change it. |
| `profile`, `picture`, `website` | `profile` | URLs of the profile, the picture and the website |
| `updated_at` | `profile` | Date of the last change |
| `email`, `email_verified` | `email` | Email address, and whether the user has confirmed it |
| `groups` | `groups` | Names such as `acme` for organizations and `acme/developers` for teams |

An app never has more access than its user.

## Tokens

| Token | Valid for |
| --- | --- |
| Access token | 8 hours |
| Refresh token | 180 days, and only once |
| ID token | 1 hour |

When the access token expires, get a new one with the refresh token. You also get a
new refresh token, which you have to store:

```sh
curl https://git.example.com/login/oauth/access_token \
  --user "CLIENT_ID:CLIENT_SECRET" \
  --data grant_type=refresh_token \
  --data refresh_token=REFRESH_TOKEN
```

If someone uses a refresh token a second time, Gitango revokes all tokens from that
sign in.

For apps that can't renew tokens, turn off **Expire access tokens after 8 hours**.

Send the access token to the [API](api.md#send-requests) in the `Authorization`
header, or use it as the password for Git over HTTPS.

## Command line tools and devices

Users can sign in to a tool without a browser by entering a code on another device.
Select **Allow sign in with a device code** in the settings of the app.

1. The tool asks for a code:

   ```sh
   curl https://git.example.com/login/device/code \
     --data client_id=CLIENT_ID \
     --data scope="repo:read"
   ```

2. It shows the `user_code` and the `verification_uri` from the response.
3. The user opens the address, enters the code and allows access.
4. Meanwhile, the tool asks for a token every 5 seconds:

   ```sh
   curl https://git.example.com/login/oauth/access_token \
     --data client_id=CLIENT_ID \
     --data grant_type=urn:ietf:params:oauth:grant-type:device_code \
     --data device_code=DEVICE_CODE
   ```

   Until the user has allowed or denied access, the `error` is `authorization_pending`.

The code expires after 15 minutes.

## Web apps without a server

Single page apps can use the token, user info and API endpoints directly from the
browser. API requests from other websites need an access token, also for public
repositories.

## Sign in to Git with a browser

With [Git Credential Manager](https://github.com/git-ecosystem/git-credential-manager),
Git opens the browser when you need to sign in, so you don't have to create an access
token.

First, create an app, or ask your administrator for one:

| Setting | Value |
| --- | --- |
| Callback URL | `http://127.0.0.1` |
| Type | Desktop, mobile, command line or single page app |
| Allow sign in with a device code | On |

Then everyone who uses it runs these commands with the client ID of the app:

```sh
git config --global credential.https://git.example.com.provider generic
git config --global credential.https://git.example.com.oauthClientId CLIENT_ID
git config --global credential.https://git.example.com.oauthScopes repo:write
git config --global credential.https://git.example.com.oauthAuthorizeEndpoint /login/oauth/authorize
git config --global credential.https://git.example.com.oauthTokenEndpoint /login/oauth/access_token
git config --global credential.https://git.example.com.oauthDeviceEndpoint /login/device/code
```
