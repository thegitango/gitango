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

### Account and users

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
| `GET /users/:name` | Get a user or organization |
| `GET /users/:name/keys` | List a user's public SSH keys |

Use `POST` and `DELETE` to add and remove email addresses and keys.

### Organizations

| Endpoint | Description |
| --- | --- |
| `GET /user/orgs`, `GET /users/:name/orgs` | List the organizations of a user |
| `GET /organizations` | List all organizations |
| `POST /orgs` | Create an organization |
| `GET /orgs/:org` | Get an organization |
| `PATCH /orgs/:org` | Update or rename an organization, or change what members can do |
| `DELETE /orgs/:org` | Delete an organization |
| `GET /orgs/:org/repos` | List the repositories of an organization |
| `POST /orgs/:org/repos` | Create a repository in an organization |
| `GET /orgs/:org/members` | List members |
| `GET /orgs/:org/memberships/:name` | Get the role of a member or their pending invitation |
| `PUT /orgs/:org/memberships/:name` | Change the role of a member, or invite a user |
| `DELETE /orgs/:org/memberships/:name` | Remove a member or revoke their invitation |
| `GET /orgs/:org/public_members` | List public members |
| `PUT /orgs/:org/public_members/:name`, `DELETE /orgs/:org/public_members/:name` | Make your membership public or private |
| `GET /orgs/:org/invitations` | List pending invitations |
| `POST /orgs/:org/invitations` | Invite someone by user ID or email address |
| `GET /orgs/:org/outside_collaborators` | List outside collaborators |
| `GET /orgs/:org/audit-log` | List the events in the audit log |
| `GET /user/memberships/orgs` | List your memberships and invitations |
| `PATCH /user/memberships/orgs/:org` | Accept an invitation |

Roles have the same names as in the GitHub API: `admin` for owners, and `member`.

### Teams

| Endpoint | Description |
| --- | --- |
| `GET /user/teams` | List your teams |
| `GET /orgs/:org/teams` | List teams |
| `POST /orgs/:org/teams` | Create a team |
| `GET /orgs/:org/teams/:team` | Get a team |
| `PATCH /orgs/:org/teams/:team`, `DELETE /orgs/:org/teams/:team` | Update or delete a team |
| `GET /orgs/:org/teams/:team/teams` | List child teams |
| `GET /orgs/:org/teams/:team/members` | List the members of a team |
| `PUT /orgs/:org/teams/:team/memberships/:name` | Add someone to a team or change their role |
| `DELETE /orgs/:org/teams/:team/memberships/:name` | Remove someone from a team |
| `GET /orgs/:org/teams/:team/repos` | List the repositories of a team |
| `PUT /orgs/:org/teams/:team/repos/:owner/:repo` | Give a team access to a repository |
| `DELETE /orgs/:org/teams/:team/repos/:owner/:repo` | Remove the access of a team |

`:team` is the name in the address of the team, such as `web-platform`. Use
`slug` from the response.

### Repositories

| Endpoint | Description |
| --- | --- |
| `GET /user/repos` | List your repositories and the ones you were added to |
| `POST /user/repos` | Create a repository |
| `GET /repositories` | List all repositories you can access |
| `GET /users/:name/repos` | List the repositories of a user or organization |
| `GET /repos/:owner/:repo` | Get a repository |
| `PATCH /repos/:owner/:repo` | Update, rename or archive a repository |
| `DELETE /repos/:owner/:repo` | Delete a repository |
| `GET /repos/:owner/:repo/forks` | List forks |
| `POST /repos/:owner/:repo/forks` | Fork a repository |
| `POST /repos/:owner/:repo/merge-upstream` | Update a branch of a fork with the new commits of the original |
| `POST /repos/:owner/:repo/generate` | Create a repository from a template |
| `GET /repos/:owner/:repo/collaborators` | List the people with access |
| `PUT /repos/:owner/:repo/collaborators/:name` | Give a user access |
| `DELETE /repos/:owner/:repo/collaborators/:name` | Remove a user |
| `GET /repos/:owner/:repo/collaborators/:name/permission` | Get the access level of a user |
| `GET /repos/:owner/:repo/teams` | List the teams with access |
| `GET /repos/:owner/:repo/invitations` | List the people who were invited by email address |
| `POST /repos/:owner/:repo/invitations` | Invite someone who has no account |
| `POST /repos/:owner/:repo/transfer` | Transfer a repository to another user or organization |
| `DELETE /repos/:owner/:repo/transfer` | Cancel a transfer |
| `GET /user/repository_transfers` | List the repositories that others want to transfer to you |
| `PATCH /user/repository_transfers/:id`, `DELETE /user/repository_transfers/:id` | Accept or decline a repository |
| `GET /repos/:owner/:repo/keys` | List deploy keys |

### Files

The endpoints below start with `/repos/:owner/:repo`. To read another branch, tag
or commit than the default branch, add `?ref=`.

| Endpoint | Description |
| --- | --- |
| `GET /contents/:path` | Get a file, or list the files in a folder |
| `PUT /contents/:path` | Create, change or rename a file |
| `DELETE /contents/:path` | Delete a file |
| `GET /raw/:path` | Download a file |
| `GET /readme` | Get the README |
| `GET /license` | Get the license |
| `GET /languages` | Get the languages and their size in bytes |
| `GET /zipball/:ref`, `GET /tarball/:ref` | Download all files |
| `GET /git/trees/:sha` | List a folder by its hash. Add `?recursive=1` to include the folders in it. |
| `GET /git/blobs/:sha` | Get a file by its hash |

### Commits

| Endpoint | Description |
| --- | --- |
| `GET /commits` | List commits. Filter them with `sha`, `path`, `author`, `since` and `until`. |
| `GET /commits/:ref` | Get a commit and its changes |
| `GET /commits/:ref/refs` | List the branches and tags that contain a commit |
| `GET /commits/:ref/comments` | List the comments on a commit |
| `POST /commits/:ref/comments` | Comment on a commit or on a line of it |
| `GET /comments/:id` | Get a comment |
| `PATCH /comments/:id`, `DELETE /comments/:id` | Edit or delete a comment |
| `GET /compare/:base...:head` | Compare two branches, tags or commits |

`GET /commits/:ref` and `GET /compare` can also return text. Send
`application/vnd.github.diff` or `application/vnd.github.patch` in the `Accept`
header.

### Branches and tags

| Endpoint | Description |
| --- | --- |
| `GET /branches` | List branches |
| `GET /branches/:branch` | Get a branch |
| `POST /branches/:branch/rename` | Rename a branch |
| `GET /tags` | List tags |
| `GET /git/ref/:ref` | Get a branch or tag by its full name, such as `heads/main` |
| `GET /git/matching-refs/:ref` | List the branches or tags that start with a name |
| `POST /git/refs` | Create a branch or tag |
| `PATCH /git/refs/:ref` | Point a branch or tag to another commit |
| `DELETE /git/refs/:ref` | Delete a branch or tag |

### Releases

| Endpoint | Description |
| --- | --- |
| `GET /releases` | List releases |
| `POST /releases` | Create a release |
| `GET /releases/:id` | Get a release |
| `GET /releases/latest` | Get the latest release |
| `GET /releases/tags/:tag` | Get the release of a tag |
| `PATCH /releases/:id`, `DELETE /releases/:id` | Change or delete a release |
| `POST /releases/generate-notes` | Generate release notes |
| `GET /releases/:id/assets` | List the files of a release |
| `POST /releases/:id/assets?name=` | Upload a file |
| `GET /releases/assets/:id/download` | Download a file |
| `PATCH /releases/assets/:id`, `DELETE /releases/assets/:id` | Rename or delete a file |

### Issues

The endpoints below start with `/repos/:owner/:repo`, except for the first one.

| Endpoint | Description |
| --- | --- |
| `GET /issues`, `GET /user/issues`, `GET /orgs/:org/issues` | List your issues in all repositories, in your own ones, or in an organization. Use `filter` to choose between `assigned`, `created`, `mentioned`, `subscribed` and `all`. |
| `GET /issues` | List the issues of a repository. Filter them with `state`, `labels`, `assignee`, `creator`, `mentioned`, `milestone` and `since`. |
| `POST /issues` | Open an issue |
| `GET /issues/:number` | Get an issue |
| `PATCH /issues/:number` | Update, close or reopen an issue |
| `DELETE /issues/:number` | Delete an issue |
| `GET /issues/:number/timeline` | List comments and events |
| `GET /issues/:number/events`, `GET /issues/events` | List the events of an issue or of all issues |
| `PUT /issues/:number/lock`, `DELETE /issues/:number/lock` | Lock or unlock a conversation |
| `PUT /issues/:number/pin`, `DELETE /issues/:number/pin` | Pin or unpin an issue |
| `POST /issues/:number/transfer` | Move an issue to another repository |
| `GET /assignees` | List the people who can be assigned |
| `POST /issues/:number/assignees`, `DELETE /issues/:number/assignees` | Assign people or remove them |

### Comments and reactions

| Endpoint | Description |
| --- | --- |
| `GET /issues/:number/comments`, `GET /issues/comments` | List the comments on an issue or on all issues |
| `POST /issues/:number/comments` | Comment on an issue |
| `GET /issues/comments/:id` | Get a comment |
| `PATCH /issues/comments/:id`, `DELETE /issues/comments/:id` | Edit, hide or delete a comment |
| `GET /issues/:number/reactions` | List reactions |
| `POST /issues/:number/reactions` | Add a reaction: `+1`, `-1`, `laugh`, `hooray`, `confused`, `heart`, `rocket` or `eyes` |
| `DELETE /issues/:number/reactions/:id` | Remove your reaction |

The reactions to comments are at `/issues/comments/:id/reactions`, and for
comments on commits at `/comments/:id/reactions`.

### Labels and milestones

| Endpoint | Description |
| --- | --- |
| `GET /labels`, `POST /labels` | List or create labels |
| `GET /labels/:name`, `PATCH /labels/:name`, `DELETE /labels/:name` | Get, update or delete a label |
| `GET /issues/:number/labels` | List the labels of an issue |
| `POST /issues/:number/labels`, `PUT /issues/:number/labels` | Add labels to an issue, or replace them |
| `DELETE /issues/:number/labels/:name` | Remove a label from an issue |
| `GET /milestones`, `POST /milestones` | List or create milestones |
| `GET /milestones/:number`, `PATCH /milestones/:number`, `DELETE /milestones/:number` | Get, update or delete a milestone |

The labels for new repositories of an organization are at `/orgs/:org/labels`.

### Child issues and dependencies

| Endpoint | Description |
| --- | --- |
| `GET /issues/:number/sub_issues`, `POST /issues/:number/sub_issues` | List or add child issues |
| `DELETE /issues/:number/sub_issue` | Remove a child issue |
| `PATCH /issues/:number/sub_issues/priority` | Move a child issue to another position |
| `GET /issues/:number/parent` | Get the parent issue |
| `GET /issues/:number/dependencies/blocked_by`, `POST /issues/:number/dependencies/blocked_by` | List or add blocking issues |
| `DELETE /issues/:number/dependencies/blocked_by/:id` | Remove a blocking issue |
| `GET /issues/:number/dependencies/blocking` | List the issues that an issue blocks |
| `GET /issues/:number/duplicates` | List the duplicates of an issue |

These endpoints use the `id` of the other issue, not its number.

### Notifications

| Endpoint | Description |
| --- | --- |
| `GET /notifications` | List unread notifications. Add `?all=true` for the ones you read. |
| `PUT /notifications` | Mark all notifications as read |
| `GET /repos/:owner/:repo/notifications` | List notifications about a repository |
| `GET /notifications/threads/:id` | Get a notification |
| `PATCH /notifications/threads/:id` | Mark a notification as read. Send `unread`, `saved` or `done` to change it. |
| `DELETE /notifications/threads/:id` | Mark a notification as done |
| `PUT /notifications/threads/:id/subscription` | Turn notifications about an issue on or off |
| `PUT /repos/:owner/:repo/issues/:number/subscription` | The same without a notification |
| `GET /user/subscriptions` | List the repositories you watch |
| `GET /repos/:owner/:repo/subscribers` | List the people who watch a repository |
| `PUT /repos/:owner/:repo/subscription`, `DELETE /repos/:owner/:repo/subscription` | Watch, ignore or stop watching a repository |
| `GET /user/blocks`, `PUT /user/blocks/:name`, `DELETE /user/blocks/:name` | List, block or unblock users. For an organization, use `/orgs/:org/blocks`. |

### Server

| Endpoint | Description |
| --- | --- |
| `GET /gitignore/templates`, `GET /licenses` | List `.gitignore` templates and licenses |
| `GET /rate_limit` | Get your rate limit |
| `GET /meta` | Get the server name, version and SSH fingerprints |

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
| `account:read` | Read your profile, email addresses and keys |
| `account:write` | Read and update your profile, email addresses and keys |
| `org:read` | View your organizations, their members and teams |
| `org:write` | Invite people, and manage members and teams |
| `org:admin` | Full access to your organizations, including settings and deletion |
| `repo:read` | View and clone your private repositories and internal ones, read issues, watch repositories and manage your notifications |
| `repo:write` | Push to repositories, change files, branches, issues and releases, write comments, and create new repositories |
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
