# Webhooks

A webhook sends a request to a URL when something happens, such as a push or a
new issue. Use webhooks to start builds, update other services or post messages in
a chat app.

## Create a webhook

| Place | Who can create one | Events |
| --- | --- | --- |
| **Settings > Webhooks** of a repository | People with admin access | From the repository |
| **Settings > Webhooks** of an organization | Owners | From the organization and all of its repositories |
| **Administration > Webhooks** | Administrators | From all repositories and organizations |

1. Select **New webhook**.
2. Enter the URL that gets the events.
3. Choose a format. For the JSON format, you can also add a [secret](#check-the-signature).
4. Select the events.
5. Select **Create webhook**.

Gitango sends a `ping` event to the new webhook, so you can see right away if it
works.

URLs with a private IP address, such as `10.0.0.5`, are blocked unless an
administrator [allows them](../admin/settings.md#outgoing-connections).

## Chat apps

Choose the format **Slack**, **Discord** or **Microsoft Teams** to post messages in
a channel. Create an incoming webhook in the chat app and enter its URL.

| App | Where to create the URL |
| --- | --- |
| Slack | Create an app with **Incoming Webhooks** at [api.slack.com/apps](https://api.slack.com/apps) |
| Discord | **Edit Channel > Integrations > Webhooks** |
| Microsoft Teams | Add a workflow to the channel that starts when a webhook request is received |

The format **Slack** also works with Mattermost and Rocket.Chat.

Chat apps only get messages for the most important actions, such as a new issue, but not
for a new label.

## Requests

In the JSON format, events are sent as a `POST` request with these headers:

| Header | Description |
| --- | --- |
| `X-Gitango-Event` | Name of the event, such as `push` |
| `X-Gitango-Delivery` | Unique ID of the event |
| `X-Gitango-Hook-ID` | ID of the webhook |
| `X-Gitango-Signature-256` | Signature of the body, if the webhook has a secret |

> [!TIP]
> Tools with support for GitHub webhooks work without changes. The payloads are the
> same, and each request also has the headers `X-GitHub-Event`, `X-GitHub-Delivery`,
> `X-GitHub-Hook-ID` and `X-Hub-Signature-256`.

```json
{
  "action": "opened",
  "issue": {
    "number": 12,
    "title": "The fan is too loud",
    "state": "open",
    "html_url": "https://git.example.com/ada/engine/issues/12"
  },
  "repository": {
    "full_name": "ada/engine",
    "html_url": "https://git.example.com/ada/engine"
  },
  "sender": {
    "login": "ada"
  }
}
```

This is a shortened example. To see the complete payload of an event, open one of
the deliveries of your webhook.

With the content type `application/x-www-form-urlencoded`, the JSON is in the form
field `payload`.

### Check the signature

Anyone who knows your URL can send requests to it. Add a secret to the webhook to
check that a request comes from Gitango. `X-Gitango-Signature-256` is `sha256=` followed
by the HMAC-SHA256 of the request body, with the secret as the key.

```python
import hashlib
import hmac


def is_valid(secret: str, body: bytes, signature: str) -> bool:
    expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()

    return hmac.compare_digest(f"sha256={expected}", signature)
```

Use the body as it was sent, before you parse it.

## Deliveries

Open a webhook and select **Deliveries** to see the events of the last 30 days, with
the request and the response. Select **Send again** to repeat a delivery. It has the
same ID in `X-Gitango-Delivery`, so your server can recognize it.

Your server has to respond with a status from 200 to 299 within 10 seconds. If processing
takes longer, respond first and do the work in the background.

| Problem | What Gitango does |
| --- | --- |
| Your server can't be reached, doesn't respond in time, or responds with a status of 500 or higher | Tries up to 4 more times, after 30 seconds, 5 minutes, 15 minutes and 1 hour |
| Your server responds with 408, 425 or 429 | The same |
| Any other status, including redirects | Marks the delivery as failed |
| All deliveries fail for a week | Turns the webhook off and sends an email to the person who created it |

Events can arrive in a different order than they happened. Compare the dates in the
payload if the order matters.

## Events

| Event | Actions |
| --- | --- |
| `push` | None. Sent for each branch or tag that was created, changed or deleted. |
| `create`, `delete` | None. Sent for branches and tags. |
| `pull_request` | `opened`, `closed`, `reopened`, `edited`, `synchronize`, `converted_to_draft`, `ready_for_review`, `labeled`, `unlabeled`, `assigned`, `unassigned`, `milestoned`, `demilestoned`, `locked`, `unlocked`, `review_requested`, `review_request_removed`, `auto_merge_enabled`, `auto_merge_disabled`, `enqueued`, `dequeued` |
| `pull_request_review` | `submitted`, `edited`, `dismissed` |
| `pull_request_review_comment` | `created`, `edited`, `deleted` |
| `pull_request_review_thread` | `resolved`, `unresolved` |
| `issues` | `opened`, `closed`, `reopened`, `edited`, `deleted`, `transferred`, `labeled`, `unlabeled`, `assigned`, `unassigned`, `milestoned`, `demilestoned`, `locked`, `unlocked`, `pinned`, `unpinned` |
| `issue_comment` | `created`, `edited`, `deleted`. Also sent for comments on pull requests. |
| `discussion` | `created`, `closed`, `reopened`, `edited`, `deleted`, `transferred`, `category_changed`, `answered`, `unanswered`, `labeled`, `unlabeled`, `locked`, `unlocked`, `pinned`, `unpinned` |
| `discussion_comment` | `created`, `edited`, `deleted` |
| `sub_issues` | `sub_issue_added`, `sub_issue_removed`, `parent_issue_added`, `parent_issue_removed` |
| `issue_dependencies` | `blocked_by_added`, `blocked_by_removed`, `blocking_added`, `blocking_removed` |
| `commit_comment` | `created` |
| `status` | None. Sent when a status check is reported. |
| `check_run` | `created`, `completed`, `rerequested`, `requested_action` |
| `check_suite` | `completed`, when all checks of a workflow run or an app are completed, and `rerequested` |
| `workflow_run` | `requested`, `in_progress`, `completed` |
| `workflow_job` | `queued`, `waiting`, `in_progress`, `completed` |
| `workflow_dispatch` | None. Sent when someone starts a workflow manually. |
| `repository_dispatch` | The `event_type` that the other service chose |
| `deployment` | `created` |
| `deployment_status` | `created` |
| `page_build` | None. Sent when a site of [Pages](pages.md) was published, or when that failed. `build` has the details. |
| `merge_group` | `checks_requested`, `destroyed` |
| `release` | `created`, `edited`, `published`, `released`, `prereleased`, `deleted` |
| `registry_package` | `published`, `updated`. Sent when a version of a [package](packages.md) is published, or gets new files or tags. Webhooks of the linked repository get it, and those of the organization that owns the package. |
| `package` | The same as `registry_package`, for tools that still use the older event |
| `gollum` | None. Sent when pages of the wiki change. `pages` lists them, each with the `action` `created`, `edited` or `deleted`. |
| `fork` | None |
| `star` | `created`, `deleted` |
| `watch` | `started`. Sent when someone stars the repository, for tools that still use the older event. |
| `label` | `created`, `edited`, `deleted` |
| `milestone` | `created`, `edited`, `closed`, `opened`, `deleted` |
| `repository` | `created`, `edited`, `renamed`, `transferred`, `archived`, `unarchived`, `publicized`, `privatized`, `deleted` |
| `public` | None. Sent when a repository becomes public. |
| `member` | `added`, `edited`, `removed` |
| `team_add` | None. Sent when a team gets access to a repository. |
| `deploy_key` | `created`, `deleted` |
| `repository_ruleset` | `created`, `edited`, `deleted` |
| `dependabot_alert` | `created`, `fixed`, `reintroduced`, `dismissed`, `reopened`. Sent for [vulnerable packages](dependencies.md#alerts). |
| `secret_scanning_alert` | `created`, `resolved`, `reopened`. Sent for [secrets in the repository](secrets.md#alerts), without the secret itself. |
| `secret_scanning_alert_location` | `created`. Sent for each location where a secret is found. |
| `code_scanning_alert` | `created`, `appeared_in_branch`, `fixed`, `reopened`, `closed_by_user`, `reopened_by_user`. Sent for [problems that code scanners find](code-scanning.md#alerts). |
| `repository_advisory` | `reported`, `published`. Sent for [private reports and advisories](security-advisories.md). |
| `security_and_analysis` | None. Sent when [secret scanning or push protection](security-overview.md#webhooks) is turned on or off. |
| `meta` | `deleted`. Sent when the webhook itself is deleted. |

Webhooks of an organization or the server can also get these events:

| Event | Actions |
| --- | --- |
| `organization` | `created`, `renamed`, `deleted`, `member_invited`, `member_added`, `member_removed` |
| `team` | `created`, `edited`, `deleted`, `added_to_repository`, `removed_from_repository` |
| `membership` | `added`, `removed` |
| `projects_v2` | `created`, `edited`, `closed`, `reopened`, `deleted` |
| `projects_v2_item` | `created`, `edited`, `reordered`, `archived`, `restored`, `converted`, `deleted` |
| `projects_v2_status_update` | `created`, `edited`, `deleted` |
| `user` | `created`, `deleted`. Only for webhooks of the server. |

A push that changes more than 50 branches and tags at once doesn't send events.

## Use the API

You can also manage webhooks with the [API](api.md#create-a-webhook).
