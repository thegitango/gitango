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

## Find an endpoint

The API reference describes every endpoint, with its parameters and an example. Your
server has it at <https://git.example.com/help/api>.

There's also an [OpenAPI](https://www.openapis.org) file at
`https://git.example.com/api/v1/openapi.json`. Use it to generate a client, or import it
into a tool such as Postman.

## Examples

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

Send `organization` to fork into an organization.

### Transfer a repository

```sh
curl https://git.example.com/api/v1/repos/ada/engine/transfer \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "new_owner": "acme" }'
```

The status is 200 if the repository has moved. If the new owner has to accept it
first, the status is 202.

### Change a file

Send the content in Base64. To change a file that exists, also send its current
`sha`, which `GET /contents` returns. If someone else has changed the file since
then, the API returns status 409.

```sh
curl https://git.example.com/api/v1/repos/ada/engine/contents/VERSION \
  --request PUT \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "message": "Set the version", "content": "MS4xLjAK", "branch": "main" }'
```

The commit is by you. To add someone else as the author, send an `author` with a
`name`, an `email` and optionally a `date`. The server doesn't sign these commits.

### Change several files in one commit

Create a folder from the one of the latest commit, then a commit with it, and then
point the branch to the new commit. An entry with `content` adds or replaces a file,
and an entry with `"sha": null` deletes one.

```sh
curl https://git.example.com/api/v1/repos/ada/engine/git/trees \
  --header "Authorization: Bearer gtp_..." \
  --data '{
    "base_tree": "1f7a7a472abf3dd9643fd615f6da379c4acb3e3a",
    "tree": [
      { "path": "VERSION", "mode": "100644", "content": "1.2.0\n" },
      { "path": "docs/old.md", "sha": null }
    ]
  }'

curl https://git.example.com/api/v1/repos/ada/engine/git/commits \
  --header "Authorization: Bearer gtp_..." \
  --data '{
    "message": "Release 1.2",
    "tree": "8d1c8b69c3fce7bea45c73efd06983e3c419a92f",
    "parents": ["7638417db6d59f3c431d3e1f261cc637155684cd"]
  }'

curl https://git.example.com/api/v1/repos/ada/engine/git/refs/heads/main \
  --request PATCH \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "sha": "c3d0be41ecbe669545ee3e94d31ed9a4bc91ee3c" }'
```

For files that aren't text, create the content with `POST /git/blobs` first and use
its `sha` in the entry.

### Open and close an issue

```sh
curl https://git.example.com/api/v1/repos/ada/engine/issues \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "title": "The fan is too loud", "labels": ["bug"], "assignees": ["ada"] }'
```

To close it, send the state and a reason: `completed`, `not_planned` or
`duplicate`.

```sh
curl https://git.example.com/api/v1/repos/ada/engine/issues/12 \
  --request PATCH \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "state": "closed", "state_reason": "not_planned" }'
```

### Open and merge a pull request

```sh
curl https://git.example.com/api/v1/repos/ada/engine/pulls \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "title": "Slow down the fan", "head": "quiet-fan", "base": "main" }'
```

If the branch is in a fork, send its owner too, such as `"head": "ben:quiet-fan"`.

To merge the pull request, choose `merge`, `squash`, `rebase` or `fast_forward`:

```sh
curl https://git.example.com/api/v1/repos/ada/engine/pulls/18/merge \
  --request PUT \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "merge_method": "squash", "sha": "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678" }'
```

| Status | Meaning |
| --- | --- |
| 200 | The pull request was merged |
| 405 | It can't be merged yet. The message says what's missing. |
| 409 | Someone pushed new commits after `sha`. Check them and send the new one. |

If you're on the bypass list of a [rule](rules.md#bypass-rules), send
`"bypass_rules": true` to merge anyway.

### Review a pull request

```sh
curl https://git.example.com/api/v1/repos/ada/engine/pulls/18/reviews \
  --header "Authorization: Bearer gtp_..." \
  --data '{
    "event": "REQUEST_CHANGES",
    "body": "Almost done.",
    "comments": [
      { "path": "src/fan.zu", "line": 12, "body": "What if the sensor is missing?" }
    ]
  }'
```

### Add an issue to a project

```sh
curl https://git.example.com/api/v1/orgs/acme/projectsV2/1/items \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "type": "Issue", "owner": "acme", "repo": "engine", "number": 12 }'
```

The answer has the ID of the new item. To set its status, send the ID of the field,
from `GET /orgs/acme/projectsV2/1/fields`, and the name of an option:

```sh
curl https://git.example.com/api/v1/orgs/acme/projectsV2/1/items/3071 \
  --request PATCH \
  --header "Authorization: Bearer gtp_..." \
  --data '{ "fields": [{ "id": 812, "value": "In progress" }] }'
```

The projects of a person are at `/users/ada/projectsV2` instead.

### Protect a branch

This ruleset requires a pull request with one approval and the check `ci/test`:

```sh
curl https://git.example.com/api/v1/repos/ada/engine/rulesets \
  --header "Authorization: Bearer gtp_..." \
  --data '{
    "name": "Protect main",
    "enforcement": "active",
    "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
    "rules": [
      {
        "type": "pull_request",
        "parameters": { "required_approving_review_count": 1 }
      },
      {
        "type": "required_status_checks",
        "parameters": { "required_status_checks": [{ "context": "ci/test" }] }
      }
    ]
  }'
```

### Create a webhook

```sh
curl https://git.example.com/api/v1/repos/ada/engine/hooks \
  --header "Authorization: Bearer gtp_..." \
  --data '{
    "events": ["push", "pull_request"],
    "config": {
      "url": "https://ci.example.com/webhook",
      "content_type": "json",
      "secret": "a long random text"
    }
  }'
```

### Create a user

Administrators can create accounts. Without `password`, the response contains
`password_url`, a link where the user can choose one:

```sh
curl https://git.example.com/api/v1/admin/users \
  --header "Authorization: Bearer gtp_..." \
  --json '{"login": "brook", "email": "brook@example.com"}'
```

### Upload a file to a release

Send the file as the request body:

```sh
curl "https://git.example.com/api/v1/repos/ada/engine/releases/12/assets?name=engine-linux.tar.gz" \
  --header "Authorization: Bearer gtp_..." \
  --header "Content-Type: application/gzip" \
  --data-binary @engine-linux.tar.gz
```

## Permissions

| Permission | Access |
| --- | --- |
| `account:read` | Read your profile, email addresses, keys and security log |
| `account:write` | Read and update your profile, email addresses and keys |
| `org:read` | View your organizations, their members and teams |
| `org:write` | Invite people, and manage members and teams |
| `org:admin` | Full access to your organizations, including settings, rules, webhooks and deletion |
| `repo:read` | View and clone your private repositories and internal ones, read issues, watch repositories and manage your notifications |
| `repo:write` | Push to repositories, change files, branches, issues and releases, open, review and merge pull requests, report status checks, write comments, star repositories, and create new ones |
| `repo:admin` | Full access, including settings, rules, webhooks, collaborators, deploy keys and deletion |
| `package:read` | Download and install packages that you can see |
| `package:write` | Publish packages, and change their tags |
| `package:admin` | Delete packages and versions, and change their settings and access |
| `project:read` | View private projects, and manage your notifications about status updates |
| `project:write` | Create, change and delete projects, add items and change their fields, and post status updates |
| `snippet:read` | List your hidden snippets and stars, and manage your notifications about snippets |
| `snippet:write` | Create, change, star, fork and delete snippets, comment on them, and push to them with Git |
| `server:admin` | Manage the server, including users, settings, webhooks and OAuth apps. Only administrators can use it. |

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
| `X-RateLimit-Limit` | Requests allowed |
| `X-RateLimit-Remaining` | Requests remaining |
| `X-RateLimit-Reset` | Time when the limit resets, as a Unix timestamp |
| `X-RateLimit-Resource` | The limit that the request counts against |

Searches have a limit of their own: 60 per minute, or 20 without a token. The headers
show this one for them, and `X-RateLimit-Resource` is `search` instead of `core`.
`GET /rate_limit` returns both.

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
