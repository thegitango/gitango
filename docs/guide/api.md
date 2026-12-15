# Access tokens and the API

## Create an access token

Use an access token to authenticate with the API and Git over HTTPS.

1. Go to **Settings > Access tokens** and select **New token**.
2. Enter a name, and choose an expiration and permissions.
3. Copy the token. You won't be able to see it again.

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
| `GET /rate_limit` | Get your rate limit |
| `GET /meta` | Get the server name and version |

You can also use `POST` and `DELETE` to add and remove email addresses and
keys.

## Permissions

| Permission | Access |
| --- | --- |
| `account:read` | Read your profile, email addresses and keys |
| `account:write` | Read and update your profile, email addresses and keys |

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
