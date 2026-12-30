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

| Setting | Default | Description |
| --- | --- | --- |
| User ID | `sub` | An ID that never changes. Use `oid` for Microsoft Entra ID. |
| Username | `preferred_username` | The username of new accounts. If it's missing, Gitango uses the email address. |
| Email address | `email` | The email address of new accounts |
| Full name | `name` | The name on the profile of new accounts |
| Groups | `groups` | Who can sign in, and who becomes an administrator |

Gitango links an account to the user ID, so people stay linked when their
username or address changes at the provider. If you change the claim later, people
who are already linked keep their account.

### Settings for common providers

| Provider | Issuer | Notes |
| --- | --- | --- |
| Microsoft Entra ID | `https://login.microsoftonline.com/<tenant ID>/v2.0` | Set the user ID claim to `oid`. Add a groups claim in **Token configuration**. Entra sends the object IDs of groups, so use those in the group lists. |
| Okta | `https://<your org>.okta.com` | Add a groups claim to the ID token of the app. |
| Google Workspace | `https://accounts.google.com` | Google sends no groups and no username, so new usernames come from the email address. |
| Keycloak | `https://<host>/realms/<realm>` | Add a **Group Membership** mapper called `groups` with **Full group path** off. |
| Authentik | `https://<host>/application/o/<app>/` | The `groups` claim is included in the `profile` scope. |

## Manage accounts with SCIM

With SCIM, your provider creates, updates and suspends accounts itself. Someone
who leaves the company loses access right away, without having to sign in first.

1. Go to **Administration > Sign in** and select your OpenID Connect provider.
2. Under **SCIM**, select **Create token**.
3. Copy the address and the token to the settings of your provider.
   The provider has to reach Gitango over HTTPS.

Gitango shows the token once and only stores a hash of it. To change it, select
**Replace token**. The old token stops working right away.

| When the provider | Gitango |
| --- | --- |
| Adds someone | Creates an account, even if **Create accounts** is off |
| Changes their name or email address | Changes it on their account. The old email address is removed. |
| Changes their username | Changes the username, unless someone picked a different one in Gitango |
| Deactivates or removes someone | Suspends the account and signs them out everywhere. Their work stays. |
| Adds or activates someone again | Gives them back the same account |

Everyone needs an email address, or a username that is one. Gitango never deletes
an account because of SCIM, and never suspends the last administrator. An account
that an administrator suspended stays suspended.

People can't change their name, username or primary email address in Gitango
while SCIM is on, and can't delete their account. Administrators can still rename an
account.

### Microsoft Entra ID

1. In **Administration > Sign in**, set the **User ID** claim to `oid`.
2. In Entra, open the enterprise application and go to **Provisioning**. Choose
   **Automatic**.
3. Enter the address as the **Tenant URL** and the token as the **Secret Token**,
   and select **Test Connection**.
4. Under **Mappings**, change the source of `externalId` from `mailNickname` to
   `objectId`. This is how Gitango finds the right account when someone signs in.
5. Assign people and groups to the application, and start provisioning.

Entra sends changes about every 40 minutes.

### Okta

1. In Okta, open the app, turn on SCIM provisioning and enter the address as the
   **SCIM connector base URL**.
2. Enter `userName` as the **Unique identifier field for users**.
3. Turn on **Push New Users**, **Push Profile Updates** and **Push Groups**.
4. Choose **HTTP Header** for authentication and enter the token.
5. Under **Provisioning > To App**, turn on creating, updating and deactivating users.
6. Choose the groups for your teams under **Push Groups**.

### People who already have an account

If someone has signed in with the provider before, SCIM uses their account. If
they have an account that isn't linked, the provider gets an error for them until
they link it in their settings. To link these accounts automatically, turn on
**Link accounts with the same email address** first.

### Turn SCIM off

Select **Turn off** under **SCIM**. Accounts stay as they are, and people can
change their details again. Teams that are linked to a group from SCIM keep their
members, but lose the link.

## Teams from groups

Owners of organizations can let a group of the company directory decide who is in
a team. To allow it for a source, turn on **Let organizations use its groups for
teams**. Owners can then see the names of the groups that the provider sends and
who is in the groups they use.

| Source | When teams change |
| --- | --- |
| Provider with SCIM | As soon as the provider sends the change |
| LDAP directory | In the hourly check, and when someone signs in |
| Provider without SCIM | When someone signs in |

Without SCIM, the provider has to send a groups claim. Entra leaves the claim out
for people in more than 200 groups, so their teams don't change. Use SCIM for large
companies.

In an LDAP directory, only direct members of a group count. Gitango reads the
attributes `member`, `uniqueMember` and `memberUid`.

To learn how owners link a team, see
[Teams from your company directory](../guide/organizations.md#teams-from-your-company-directory).

## LDAP

1. Go to **Administration > Sign in** and select **Add LDAP directory**.
2. Enter the address of the directory, such as `ldaps://ldap.example.com`.
   Use `ldaps://`, or `ldap://` with **Use StartTLS**, to encrypt
   passwords. If the certificate of the directory comes from your
   company's own certificate authority, paste the certificate of that
   authority.
3. Enter the DN and password of a service account that can search for people,
   and the base DN where they are.
4. Select **Add source**, and then **Test the connection**.

People sign in on the regular sign in page with their username or email address
and their directory password. Gitango finds them with the user filter, as the
service account, and then checks their password by signing in to the
directory as them. In the user filter, `{login}` stands for what people typed,
with special characters escaped. The default filter
is `(&(objectClass=inetOrgPerson)(|(uid={login})(mail={login})))`.

Gitango links an account to the ID attribute of the entry, `entryUUID` by
default, so people stay linked when they're renamed or moved in the
directory. If more than one entry matches what someone typed, they can't sign
in, so make sure that the user filter only finds one person for each name.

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
filter. To exclude disabled accounts, add
`(!(userAccountControl:1.2.840.113556.1.4.803:=2))` to it.

### The hourly check

Every hour, Gitango looks up everyone who's linked to a directory:

* It suspends the accounts of people whose entry is gone, or who no longer
  match the allowed filter. They're signed out immediately.
* It unsuspends these accounts when people are allowed again. Accounts that an
  administrator suspended stay suspended.
* It grants and removes administrator access based on the administrator filter.

If a check would suspend more than 5 accounts and more than half of the
accounts linked to the directory, it doesn't suspend anyone and shows an error on
the page of the directory instead, because a wrong setting is the more likely
cause. Select **Check now** on that page to run the check immediately.

People who are linked to a directory always sign in with their directory
password. If the directory is unavailable, administrators can sign in with their
Gitango password.

## Who can sign in

For a provider, list the groups whose members can sign in under **Allowed
groups**. For a directory, enter an **Allowed filter**, such as
`(memberOf=cn=developers,ou=groups,dc=example,dc=com)`. Leave them empty to allow
everyone.

When **Create accounts** is on, people without an account get one the first
time they sign in, regardless of the sign up settings. Their username comes
from the username claim or attribute, with a number added if someone already
has it. These accounts have no password. Turn **Create accounts** off to
only allow people who have already linked an account.

## Existing accounts

People link their account themselves in **Settings > Password and security**,
under **Company accounts**. For a provider they sign in there; for a directory
they enter their directory username and password.

With **Link accounts with the same email address** on, Gitango links an
account the first time someone signs in with a source whose email address
matches it. For providers this only happens when the provider confirms that it verified
the address. Turn it on for a directory only if people can't change their own
address there.

If someone signs in with an address that an account already has, and the two
aren't linked, Gitango asks them to sign in another way and link the account in
their settings.

Administrators see the links of a user on their page in **Administration >
Users**, and can remove them there.

## Administrator access

Members of the **Administrator groups** of a provider, or people who match the
**Administrator filter** of a directory, become administrators when they sign
in. When they're no longer members, Gitango removes this access again. It never
removes access that was granted manually, and never removes the last administrator.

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
* No one can sign up with a password. New people sign in with a source that
  creates accounts.
* Password reset emails tell people how to sign in instead of sending a link.
* Passkeys keep working.

Administrators can still sign in with their password at
`/sign-in?with=password`, so a broken provider can't lock everyone out.

## Delete a source

Deleting a source removes its links to accounts. The accounts stay. Teams that are
linked to its groups keep their members, but lose the link. People who
only signed in with that source need another way to sign in, such as a password
reset link that you create on their page in **Administration > Users**.
