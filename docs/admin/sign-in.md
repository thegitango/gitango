# Company sign in

People can sign in with the account they already have at your company. Gitango
works with identity providers that support OpenID Connect, such as Microsoft
Entra ID, Okta, Google Workspace, Keycloak and Authentik, and with LDAP
directories, such as Active Directory and OpenLDAP.

Add them in **Administration > Sign in**, or with the
[API](../guide/api.md). You can add as many as you need, and choose the order
they appear in on the sign in page.

## OpenID Connect

1. Go to **Administration > Sign in** and select **Add OpenID Connect**.
2. Copy the **Redirect URI** that Gitango shows, such as
   `https://git.example.com/sign-in/with/acme/done`, and register Gitango as
   a web application with your provider with that address.
3. Enter the issuer, client ID and client secret that your provider gives you,
   and select **Add source**.
4. Select **Test the connection**.

People then see **Sign in with Acme** on the sign in page.

Gitango uses the authorization code flow with PKCE, and checks the signature,
issuer, audience and nonce of each ID token. The issuer has to use HTTPS,
except for a provider on the same machine.

### Claims

Gitango reads these claims from the ID token. If one is missing there, it asks
the userinfo endpoint of the provider.

| Setting | Default | What it's for |
| --- | --- | --- |
| Username | `preferred_username` | The username of new accounts. The email address is used when it's missing. |
| Email address | `email` | The email address of new accounts |
| Full name | `name` | The name on the profile of new accounts |
| Groups | `groups` | Who can sign in, and who becomes an administrator |

Gitango links an account to the `sub` claim, which never changes, so people
stay linked when their username or address changes at the provider.

### Settings for common providers

| Provider | Issuer | Notes |
| --- | --- | --- |
| Microsoft Entra ID | `https://login.microsoftonline.com/<tenant ID>/v2.0` | Add a groups claim in **Token configuration**. Entra sends the object IDs of groups, so use those in the group lists. |
| Okta | `https://<your org>.okta.com` | Add a groups claim to the ID token of the app. |
| Google Workspace | `https://accounts.google.com` | Google sends no groups and no username, so new usernames come from the email address. |
| Keycloak | `https://<host>/realms/<realm>` | Add a **Group Membership** mapper called `groups` with **Full group path** off. |
| Authentik | `https://<host>/application/o/<app>/` | The `groups` claim is included in the `profile` scope. |

## LDAP

1. Go to **Administration > Sign in** and select **Add LDAP directory**.
2. Enter the address of the directory, such as `ldaps://ldap.example.com`.
   Use `ldaps://`, or `ldap://` with **Use StartTLS**, so passwords are
   encrypted on the way. If the certificate of the directory comes from your
   company's own certificate authority, paste the certificate of that
   authority.
3. Enter the DN and password of a service account that can search for people,
   and the base DN where they are.
4. Select **Add source**, and then **Test the connection**.

People sign in on the usual sign in page with their username or email address
and their directory password. Gitango finds them with the user filter, as the
service account, and then checks their password by signing in to the
directory as them. In the user filter, `{login}` stands for what people typed,
with the characters that have a meaning in filters escaped. The default filter
is `(&(objectClass=inetOrgPerson)(|(uid={login})(mail={login})))`.

Gitango links an account to the ID attribute of the entry, `entryUUID` by
default, so people stay linked when they're renamed or moved in the
directory. If more than one entry matches what someone typed, Gitango refuses
the sign in, so make sure that the user filter finds one person for each
name.

### Active Directory

| Setting | Value |
| --- | --- |
| Address | `ldaps://dc1.example.com` |
| Service account DN | `CN=Gitango,OU=Service Accounts,DC=example,DC=com` |
| Base DN | `DC=example,DC=com` |
| User filter | `(&(objectClass=user)(sAMAccountName={login}))` |
| Username attribute | `sAMAccountName` |
| Full name attribute | `displayName` |
| ID attribute | `objectGUID` |
| Allowed filter | `(memberOf:1.2.840.113556.1.4.1941:=CN=Developers,OU=Groups,DC=example,DC=com)` |

The number in the allowed filter makes Active Directory also match the members
of groups inside the Developers group. To let people sign in with their email
address as well, use
`(&(objectClass=user)(|(sAMAccountName={login})(mail={login})))` as the user
filter. To leave out disabled accounts, add
`(!(userAccountControl:1.2.840.113556.1.4.803:=2))` to it.

### The hourly check

Every hour, Gitango looks up everyone who's linked to a directory:

* It suspends the accounts of people whose entry is gone, or who no longer
  match the allowed filter. They're signed out at once.
* It lifts the suspensions it made when people are allowed again. A suspension
  that an administrator made stays.
* It gives and takes back administrator access by the administrator filter.

If a check would suspend more than 5 accounts and more than half of the
accounts linked to the directory, it suspends nobody and shows the problem on
the page of the directory instead. That's more likely a wrong setting than
people leaving. Select **Check now** on that page to check without waiting for
the next hour.

People who are linked to a directory always sign in with their directory
password. While the directory can't be reached, administrators can sign in
with their password in Gitango, so nobody gets locked out.

## Who can sign in

For a provider, list the groups whose members can sign in under **Allowed
groups**. For a directory, enter an **Allowed filter**, such as
`(memberOf=cn=developers,ou=groups,dc=example,dc=com)`. Leave them empty to let
everyone in.

When **Create accounts** is on, people without an account get one the first
time they sign in, whatever the sign up settings say. Their username comes
from the username claim or attribute, with a number added if someone already
has it. These accounts have no password. Turn **Create accounts** off to let
in only people who already have an account and linked it.

## Existing accounts

People link their account themselves in **Settings > Password and security**,
under **Company accounts**. For a provider they sign in there; for a directory
they enter their directory username and password.

With **Link accounts with the same email address** on, Gitango links an
account the first time someone signs in with a source whose email address
matches it. For providers this only happens when the provider says it verified
the address. Turn it on for a directory only if people can't change their own
address there.

If someone signs in with an address that an account already has, and the two
aren't linked, Gitango doesn't take over that account. It asks them to sign in
another way and link it in their settings.

Administrators see the links of a user on their page in **Administration >
Users**, and can remove them there.

## Administrator access

Members of the **Administrator groups** of a provider, or people who match the
**Administrator filter** of a directory, become administrators when they sign
in. When they're no longer members, Gitango takes back the administrator access
that it gave. It never takes back access that someone gave by hand, and never
from the last administrator.

## Two factor authentication

People who set up an authenticator app in Gitango are asked for its code after
they sign in with a provider or directory, as they are after a password. If
your provider already asks for a second factor, turn on **Leave two factor
authentication to the provider** to skip the code. Directories don't have this
setting, because they only check a password.

## Turn off passwords

When everyone should use a company account, go to **Administration > Sign in**
and turn off **People can sign in and sign up with a password**. Then:

* The sign in page shows the providers, and a form only for directories.
* Nobody can sign up with a password. New people sign in with a source that
  creates accounts.
* Password reset emails tell people how to sign in instead of sending a link.
* Passkeys keep working.

Administrators can still sign in with their password at
`/sign-in?with=password`, so a broken provider can't lock everyone out.

## Delete a source

Deleting a source removes its links to accounts. The accounts stay. People who
only signed in with that source need another way in, such as a password reset
link that you create on their page in **Administration > Users**.
