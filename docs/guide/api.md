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
| `GET /user` | Get your profile. Works with every token. |
| `PATCH /user` | Update your profile |
| `GET /user/emails` | List your email addresses |
| `GET /user/keys` | List your SSH keys |
| `GET /user/ssh_signing_keys` | List your SSH signing keys |
| `GET /user/gpg_keys` | List your GPG keys |
| `GET /user/followers`, `GET /user/following` | List your followers and the people you follow |
| `GET /user/audit-log` | List the events in your security log, such as sign ins and new keys |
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
| `PATCH /repos/:owner/:repo` | Update, rename or archive a repository, or choose how pull requests are merged |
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

Deleted repositories can be restored for 30 days. For an organization, replace `/user`
with `/orgs/:org`.

| Endpoint | Description |
| --- | --- |
| `GET /user/deleted-repositories` | List your deleted repositories |
| `POST /user/deleted-repositories/:id/restore` | Restore a repository |
| `DELETE /user/deleted-repositories/:id` | Permanently delete a repository |

### Files

The endpoints below start with `/repos/:owner/:repo`. To read another branch, tag
or commit than the default branch, add `?ref=`.

| Endpoint | Description |
| --- | --- |
| `GET /contents/:path` | Get a file, or list the files in a folder |
| `PUT /contents/:path` | Create, change or rename a file |
| `DELETE /contents/:path` | Delete a file |
| `GET /raw/:path` | Download a file |
| `GET /blame/:path` | Get the commit that last changed each line of a file |
| `GET /readme` | Get the README |
| `GET /license` | Get the license |
| `GET /languages` | Get the languages and their size in bytes |
| `GET /zipball/:ref`, `GET /tarball/:ref` | Download all files |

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
| `GET /commits/:ref/pulls` | List the pull requests with a commit |
| `GET /compare/:base...:head` | Compare two branches, tags or commits |

`GET /commits/:ref` and `GET /compare` can also return text. Send
`application/vnd.github.diff` or `application/vnd.github.patch` in the `Accept`
header.

### Branches and tags

| Endpoint | Description |
| --- | --- |
| `GET /branches` | List branches. Add `?protected=true` for the ones with rules. |
| `GET /branches/:branch` | Get a branch |
| `POST /branches/:branch/rename` | Rename a branch |
| `GET /tags` | List tags |
| `GET /git/ref/:ref` | Get a branch or tag by its full name, such as `heads/main` |
| `GET /git/matching-refs/:ref` | List the branches or tags that start with a name |
| `POST /git/refs` | Create a branch or tag |
| `PATCH /git/refs/:ref` | Point a branch or tag to another commit |
| `DELETE /git/refs/:ref` | Delete a branch or tag |

### Git objects

Use these endpoints to create a commit with changes to several files, without
cloning the repository.

| Endpoint | Description |
| --- | --- |
| `GET /git/blobs/:sha` | Get a file by its hash |
| `POST /git/blobs` | Store the content of a file |
| `GET /git/trees/:sha` | List a folder by its hash. Add `?recursive=1` to include the folders in it. |
| `POST /git/trees` | Create a folder |
| `GET /git/commits/:sha` | Get a commit without its changes |
| `POST /git/commits` | Create a commit |
| `GET /git/tags/:sha` | Get a tag with a message |
| `POST /git/tags` | Create a tag with a message |

A new commit or tag isn't part of the repository until a branch or tag name points
to it. Create the name with `POST /git/refs`, or move a branch with
`PATCH /git/refs/:ref`. The rules for the branch are checked at this point. Objects
that nothing points to are deleted after two weeks or later.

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
| `GET /issues` | List the issues and pull requests of a repository. Filter them with `state`, `labels`, `assignee`, `creator`, `mentioned`, `milestone` and `since`. |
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

To search in all repositories you can access, use `GET /search/issues` with the same
[filters](issues.md#find-issues) as on the website, for example
`?q=is:open+label:bug+crash`. Add `sort` and `order` to change the order.

As in the GitHub API, every pull request is also an issue. Use these endpoints for
its labels, assignees, milestone and comments. In lists, pull requests have the
field `pull_request`. To leave them out, add `?pulls=false`.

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

Comments and reviews have their own reactions:

| Reactions to | Endpoint |
| --- | --- |
| Comments on issues and pull requests | `/issues/comments/:id/reactions` |
| Comments on commits | `/comments/:id/reactions` |
| Comments on the changes of a pull request | `/pulls/comments/:id/reactions` |
| Reviews | `/pulls/:number/reviews/:id/reactions` |

### Edit history

Gitango keeps the earlier versions of a text when someone edits it. The endpoints
below start with `/repos/:owner/:repo`.

| Versions of | Endpoint |
| --- | --- |
| Descriptions of issues and pull requests | `GET /issues/:number/versions` |
| Comments on issues and pull requests | `GET /issues/comments/:id/versions` |
| Comments on the changes of a pull request | `GET /pulls/comments/:id/versions` |
| Reviews | `GET /pulls/:number/reviews/:id/versions` |

To delete the text of an earlier version, for example because it has a password,
send `DELETE` to the address of the versions with the ID at the end, such as
`/issues/12/versions/34`.

### Attachments

| Endpoint | Description |
| --- | --- |
| `POST /repos/:owner/:repo/attachments?name=` | Upload a file for an issue or a comment |
| `GET /repos/:owner/:repo/attachments/:id` | Download a file |

Send the content of the file as the request body. The response has a `markdown` field.
Add it to the text of an issue or a comment to show the file there.

### Markdown

`POST /markdown` renders a `text` as HTML. With `"mode": "gfm"`, it's rendered like a
comment, with links to people, issues and commits. Send the repository that `#12`
belongs to as `context`, such as `ada/engine`.

### Saved searches and replies

| Endpoint | Description |
| --- | --- |
| `GET /repos/:owner/:repo/saved-searches` | List your saved searches. Add `?type=issue` or `?type=pull` to filter them. |
| `POST /repos/:owner/:repo/saved-searches` | Save a search with a `name`, a `query` and a `type` |
| `GET /repos/:owner/:repo/saved-searches/:id`, `DELETE /repos/:owner/:repo/saved-searches/:id` | Get or delete a saved search |
| `GET /user/saved-replies`, `POST /user/saved-replies` | List your saved replies or add one |
| `GET /user/saved-replies/:id`, `PATCH /user/saved-replies/:id`, `DELETE /user/saved-replies/:id` | Get, update or delete a saved reply |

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

### Pull requests

The endpoints below start with `/repos/:owner/:repo`.

| Endpoint | Description |
| --- | --- |
| `GET /pulls` | List pull requests. Filter them with `state`, `head` and `base`. |
| `POST /pulls` | Open a pull request |
| `GET /pulls/:number` | Get a pull request |
| `PATCH /pulls/:number` | Update, close or reopen a pull request, or change its base branch |
| `GET /pulls/:number/commits` | List its commits |
| `GET /pulls/:number/files` | List the changed files |
| `PUT /pulls/:number/merge` | Merge a pull request |
| `GET /pulls/:number/merge` | Check if it was merged. The status is 204 or 404. |
| `PUT /pulls/:number/auto-merge`, `DELETE /pulls/:number/auto-merge` | Turn auto merge on or off |
| `PUT /pulls/:number/update-branch` | Add the latest commits of the base branch. Send `"update_method": "rebase"` to rebase. |
| `GET /pulls/:number/conflicts` | Get the files with conflicts |
| `POST /pulls/:number/conflicts` | Send the resolved files and commit the merge |
| `POST /pulls/:number/revert` | Open a pull request that undoes a merged one |
| `POST /pulls/:number/cherry-pick` | Open a pull request with the same changes for another branch |
| `GET /merge-queue/:branch` | List the merge queue of a branch |
| `PUT /pulls/:number/merge-queue`, `DELETE /pulls/:number/merge-queue` | Add a pull request to the merge queue or remove it |

`GET /pulls/:number` can also return the changes as text. Send
`application/vnd.github.diff` or `application/vnd.github.patch` in the `Accept`
header.

### Reviews

The endpoints below start with `/repos/:owner/:repo`.

| Endpoint | Description |
| --- | --- |
| `GET /pulls/:number/reviews` | List the reviews of a pull request |
| `POST /pulls/:number/reviews` | Review a pull request. `event` is `APPROVE`, `REQUEST_CHANGES` or `COMMENT`. Without it, only you can see the review until you submit it. |
| `GET /pulls/:number/reviews/:id` | Get a review |
| `PUT /pulls/:number/reviews/:id` | Edit the text of a review |
| `DELETE /pulls/:number/reviews/:id` | Delete a review that you haven't submitted |
| `POST /pulls/:number/reviews/:id/events` | Submit a review |
| `PUT /pulls/:number/reviews/:id/dismissals` | Dismiss a review |
| `GET /pulls/:number/reviews/:id/comments` | List the comments of a review |
| `GET /pulls/:number/comments`, `GET /pulls/comments` | List the comments on the changes of one or of all pull requests |
| `POST /pulls/:number/comments` | Comment on a line or a file |
| `POST /pulls/:number/comments/:id/replies` | Reply to a comment |
| `GET /pulls/comments/:id` | Get a comment |
| `PATCH /pulls/comments/:id`, `DELETE /pulls/comments/:id` | Edit, hide or delete a comment |
| `GET /pulls/:number/threads` | List the conversations about the changes |
| `PUT /pulls/:number/threads/:id/resolution`, `DELETE /pulls/:number/threads/:id/resolution` | Resolve or reopen a conversation |
| `POST /pulls/:number/suggestions` | Commit suggested changes |
| `GET /pulls/:number/requested_reviewers` | List the people and teams who were asked for a review |
| `POST /pulls/:number/requested_reviewers`, `DELETE /pulls/:number/requested_reviewers` | Ask for a review or cancel the request |
| `GET /pulls/:number/viewed-files` | List the files that you marked as viewed |
| `PUT /pulls/:number/viewed-files/:path`, `DELETE /pulls/:number/viewed-files/:path` | Mark a file as viewed or not |
| `GET /codeowners/errors` | List the mistakes in the `CODEOWNERS` file |

### Status checks

The endpoints below start with `/repos/:owner/:repo`.

| Endpoint | Description |
| --- | --- |
| `POST /statuses/:sha` | Report a result for a commit |
| `GET /commits/:ref/status` | Get the latest result of each check, and the combined one |
| `GET /commits/:ref/statuses` | List all results |

### Rules

| Endpoint | Description |
| --- | --- |
| `GET /repos/:owner/:repo/rulesets` | List the rulesets of a repository, with the ones of its organization |
| `POST /repos/:owner/:repo/rulesets` | Create a ruleset |
| `GET /repos/:owner/:repo/rulesets/:id` | Get a ruleset |
| `PUT /repos/:owner/:repo/rulesets/:id`, `DELETE /repos/:owner/:repo/rulesets/:id` | Update or delete a ruleset |
| `GET /repos/:owner/:repo/rulesets/rule-suites` | List the pushes and merges that didn't follow the rules |
| `GET /repos/:owner/:repo/rules/branches/:branch` | List the rules that apply to a branch |

For the rulesets of an organization, use `/orgs/:org/rulesets`. Only owners can see
them.

### Webhooks

The endpoints below start with `/repos/:owner/:repo`, `/orgs/:org` or, for the webhooks
of the server, `/admin`.

| Endpoint | Description |
| --- | --- |
| `GET /hooks` | List webhooks |
| `POST /hooks` | Create a webhook |
| `GET /hooks/:id`, `PATCH /hooks/:id`, `DELETE /hooks/:id` | Get, update or delete a webhook |
| `GET /hooks/:id/config`, `PATCH /hooks/:id/config` | Get or update the URL, format and secret |
| `POST /hooks/:id/pings` | Send a `ping` event |
| `POST /hooks/:id/tests` | Send the latest push again. Only for repositories. |
| `GET /hooks/:id/deliveries` | List deliveries. Add `?state=failed` for the ones that failed. |
| `GET /hooks/:id/deliveries/:delivery` | Get a delivery with the request and the response |
| `POST /hooks/:id/deliveries/:delivery/attempts` | Send a delivery again |

### OAuth apps

The endpoints below start with `/user`, `/orgs/:org` or, for the apps of the server,
`/admin`. See [Apps and sign in](apps.md) for how apps work.

| Endpoint | Description |
| --- | --- |
| `GET /oauth-apps` | List apps |
| `POST /oauth-apps` | Create an app. The response contains the client secret. |
| `GET /oauth-apps/:client`, `PATCH /oauth-apps/:client`, `DELETE /oauth-apps/:client` | Get, update or delete an app |
| `PUT /oauth-apps/:client/logo`, `DELETE /oauth-apps/:client/logo` | Change or delete the logo |
| `GET /oauth-apps/:client/secrets` | List client secrets |
| `POST /oauth-apps/:client/secrets`, `DELETE /oauth-apps/:client/secrets/:id` | Create or delete a client secret |
| `POST /oauth-apps/:client/transfer` | Transfer an app to another owner |
| `DELETE /oauth-apps/:client/grants` | Revoke the access to all accounts |

`GET /admin/oauth-apps/all` lists the apps of all users and organizations.

To see which apps can access your account, and to revoke their access:

| Endpoint | Description |
| --- | --- |
| `GET /user/authorized-apps` | List the apps with access to your account |
| `DELETE /user/authorized-apps/:client` | Revoke the access of an app |

Apps can manage their own tokens. For these endpoints, they send their client ID and
client secret with Basic authentication, and the token as `access_token` in the body:

| Endpoint | Description |
| --- | --- |
| `POST /applications/:client/token` | Check a token |
| `PATCH /applications/:client/token` | Replace a token |
| `DELETE /applications/:client/token` | Revoke a token |
| `DELETE /applications/:client/grant` | Revoke the access to the account of a user |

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
| `GET /user/notification-settings`, `PATCH /user/notification-settings` | Get or change which emails you get |
| `GET /user/blocks`, `PUT /user/blocks/:name`, `DELETE /user/blocks/:name` | List, block or unblock users. For an organization, use `/orgs/:org/blocks`. |

### Server

| Endpoint | Description |
| --- | --- |
| `GET /gitignore/templates`, `GET /licenses` | List `.gitignore` templates and licenses |
| `GET /rate_limit` | Get your rate limit |
| `GET /meta` | Get the server name, version and SSH fingerprints |

### Administration

Only administrators can use these endpoints, with a token that has the `server:admin`
permission.

| Endpoint | Description |
| --- | --- |
| `GET /admin/users` | List users. Add `?q=` to search by name, username or email address. |
| `POST /admin/users` | Create a user. Without a password, the response has a link to choose one. |
| `GET /admin/users/:name`, `DELETE /admin/users/:name` | Get or delete a user |
| `PUT /admin/users/:name/password` | Change the password of a user |
| `POST /admin/users/:name/password-link` | Create a link to choose a new password |
| `DELETE /admin/users/:name/sessions` | Sign a user out of all devices |
| `DELETE /admin/users/:name/two-factor` | Turn off two factor authentication for a user |
| `PUT /users/:name/site_admin`, `DELETE /users/:name/site_admin` | Make a user an administrator, or remove the role |
| `PUT /users/:name/suspended`, `DELETE /users/:name/suspended` | Suspend or unsuspend a user |
| `GET /admin/invitations`, `POST /admin/invitations` | List the invitations to sign up, or invite someone |
| `DELETE /admin/invitations/:id` | Revoke an invitation |
| `GET /admin/organizations` | List organizations with their owners |
| `PUT /admin/organizations/:org/membership` | Become an owner of an organization |
| `DELETE /admin/organizations/:org` | Delete an organization |
| `GET /admin/repositories` | List the repositories of everyone |
| `DELETE /admin/repositories/:id` | Delete a repository |
| `GET /admin/deleted-repositories` | List deleted repositories. Restore and delete them the same way as your own. |
| `GET /admin/settings`, `PATCH /admin/settings` | Get or change who can sign up, create organizations and create OAuth apps |
| `GET /admin/audit-log` | List the events of all users and organizations. Add `?name=` for one of them. |
| `GET /admin/stats` | Get the number of users, repositories and jobs |
| `GET /admin/email` | Get the email settings, without passwords |
| `POST /admin/email/tests` | Send a test email |
| `POST /admin/email/inbox-tests` | Check the connection to the mailbox for replies |
| `GET /admin/email/failed` | List the emails that couldn't be delivered |
| `POST /admin/email/failed/:id/attempts` | Send a failed email again |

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
| `repo:write` | Push to repositories, change files, branches, issues and releases, open, review and merge pull requests, report status checks, write comments, and create new repositories |
| `repo:admin` | Full access, including settings, rules, webhooks, collaborators, deploy keys and deletion |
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
