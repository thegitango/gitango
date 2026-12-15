# Access tokens and the API

## Create an access token

Use an access token to authenticate with the API and Git over HTTPS.

1. Go to **Settings > Access tokens** and select **New token**.
2. Enter a name and choose an expiration.
3. Choose whether the token works for all of your repositories or only for some
   of them.
4. Choose the permissions and select **Create token**.
5. Copy the token. You won't be able to see it again.

Only give a token the permissions it needs. Delete a token if you no longer use
it or if someone else may have seen it.

## Send requests

The API is available at `/api/v1`. Send your token in the `Authorization`
header:

```sh
curl https://git.example.com/api/v1/user \
  --header "Authorization: Bearer gtp_..."
```

Requests and responses use JSON. Field names and endpoints match the GitHub
API where the features are the same, so many GitHub clients also work with
Gitango. Set their API URL to `https://git.example.com/api/v3`.

## Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /user` | Get your profile |
| `PATCH /user` | Update your profile |
| `GET /user/emails` | List your email addresses |
| `GET /user/keys` | List your SSH keys |
| `GET /user/ssh_signing_keys` | List your SSH signing keys |
| `GET /user/gpg_keys` | List your GPG keys |
| `GET /user/followers`, `GET /user/following` | List your followers and the people you follow |
| `GET /users` | List users |
| `GET /users/:name` | Get a user |
| `GET /users/:name/keys` | List a user's public SSH keys |
| `GET /user/repos` | List your repositories and the ones you were added to |
| `POST /user/repos` | Create a repository |
| `GET /repositories` | List all repositories you can access |
| `GET /users/:name/repos` | List the repositories of a user |
| `GET /repos/:owner/:repo` | Get a repository |
| `PATCH /repos/:owner/:repo` | Update, rename or archive a repository |
| `DELETE /repos/:owner/:repo` | Delete a repository |
| `GET /repos/:owner/:repo/forks` | List forks |
| `POST /repos/:owner/:repo/forks` | Fork a repository |
| `POST /repos/:owner/:repo/generate` | Create a repository from a template |
| `GET /repos/:owner/:repo/collaborators` | List the people with access |
| `PUT /repos/:owner/:repo/collaborators/:name` | Give a user access |
| `GET /repos/:owner/:repo/collaborators/:name/permission` | Get the access level of a user |
| `GET /repos/:owner/:repo/keys` | List deploy keys |
| `GET /gitignore/templates`, `GET /licenses` | List `.gitignore` templates and licenses |
| `GET /rate_limit` | Get your rate limit |
| `GET /meta` | Get the server name, version and SSH fingerprints |

You can also use `POST` and `DELETE` to add and remove email addresses, keys and
deploy keys, and `DELETE` to remove a user from a repository.

### Create a repository

```sh
curl https://git.example.com/api/v1/user/repos \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "name": "engine", "visibility": "internal", "auto_init": true }'
```

New repositories are private unless you send `visibility` or `"private": false`.

### Fork a repository

Gitango copies the files in the background. Until that's done, the `state` of the
new repository is `preparing`. Request it again until `state` is `ready`.

## Permissions

| Permission | Access |
| --- | --- |
| `account:read` | Read your profile, email addresses and keys |
| `account:write` | Read and update your profile, email addresses and keys |
| `repo:read` | Clone your private repositories and internal ones |
| `repo:write` | Clone and push to repositories, and create new ones |
| `repo:admin` | Full access, including settings, collaborators, deploy keys and deletion |

A token never has more access than you do. All tokens can read public
repositories.

Every response includes the permissions of your token in `X-OAuth-Scopes` and
the permission that the endpoint requires in `X-Accepted-OAuth-Scopes`.

## Pagination

Lists return 30 results per page. Use `per_page` to get up to 100, and `page`
to get the next page. The `Link` header contains the URLs of the next,
previous, first and last pages.

## Rate limits

You can send 5,000 requests per hour. Without a token, the limit is 60 requests
per hour for each IP address. Your administrator can change these limits.

| Header | Description |
| --- | --- |
| `X-RateLimit-Limit` | Requests allowed per hour |
| `X-RateLimit-Remaining` | Requests remaining |
| `X-RateLimit-Reset` | Time when the limit resets, as a Unix timestamp |

If you exceed the limit, the API returns status 429. Wait until the time in
`Retry-After` before you try again.

## Errors

Errors include a message. Validation errors also list each invalid field:

```json
{
  "message": "bio must be a string.",
  "code": "invalid",
  "errors": [
    { "field": "bio", "message": "bio must be a string." }
  ]
}
```
