# Organizations

Use an organization to share repositories with the people you work with.
Repositories belong to the organization and not to one person, and you can give
access to whole teams.

## Create an organization

1. Select **New > Organization**.
2. Enter a name. It's used in the addresses of your repositories, such as
   `acme/engine`.
3. Select **Create organization**.

You're the first owner. If you can't create organizations, ask your
administrator. They can limit this to themselves.

To show a README on the profile of the organization, create a public repository
named `.tango` and add the file `profile/README.md`. For your own profile,
create a public repository with the same name as your username.

To show the most important repositories first, select **Pin repositories** on the
profile. Only owners can do this.

## Roles

| Role | Allows |
| --- | --- |
| Member | See all members and teams, and work on repositories with the access they get |
| Owner | Full access to the organization, its repositories, teams and settings |

An organization always has at least one owner. We recommend having at least two.

## Invite people

1. Open the organization and go to **People > Invitations**.
2. Enter a username or email address, and choose a role.
3. Optionally, choose the teams they'll join.
4. Select **Send invitation**.

The invitation expires after 7 days. You can also copy the link and share it
yourself. People find their invitations on their home page and in their email.

To remove someone, go to **People**. They lose access to private repositories
immediately and leave all teams. Their forks of private repositories stay in
their own account.

### Public and private members

Memberships are private, so only other members can see them. Select **Make
public** next to your name in **People** to show the organization on your
profile.

## Teams

A team gives several people the same access to repositories.

1. Go to **Teams** and select **New team**.
2. Enter a name, and choose whether the team is visible to all members or
   secret. Only its members and owners can see a secret team.
3. Select **Create team**.
4. Add members, and then add repositories under **Repositories**. You need admin
   access to a repository to add it.

Team maintainers can add and remove members and change the settings of their
team.

### Child teams

Choose a parent team to nest a team. A child team gets the access of all teams
above it, and you can give it more. For example, if `Platform` can read a
repository and its child team `API` can write to it, people in `API` can push.

Secret teams can't have a parent or child teams.

### Teams from your company directory

A group in your company directory can decide who is in a team. Your administrator
has to allow it first, and only owners can set it up.

1. Open the team and go to **Settings**.
2. Under **Directory group**, choose the source and enter the name of the group.
   For an LDAP directory, enter its DN, such as `cn=web,ou=groups,dc=example,dc=com`.
3. Select **Link group**.

People in the group join the team and the organization as soon as they have an
account. Members of the team who aren't in the group leave the team. People who leave
the group later leave the team, but stay in the organization.

You can't add or remove members of a linked team in Gitango, but you can still make
them maintainers. Repositories and child teams work as before.

If more than 5 people and more than half of the team would leave at once, nothing
changes and the team shows an error, because a mistake in the directory is the more
likely cause. If the change is right, select **Update members** in the settings of the
team.

To change members in Gitango again, select **Remove link**. The team keeps its
members.

## IP allowlist

With an IP allowlist, private and internal content of your organization can only be
opened from the networks you choose, such as your offices and your VPN. Only owners
can change it.

1. Go to **Settings > IP allowlist**. The page shows your own address.
2. Add your networks, such as `203.0.113.7`, `203.0.113.0/24` or `2001:db8::/32`.
3. Turn on **Only allow access from these networks**. This only works if your own
   address is in the list, so you can't lock yourself out.

From any other network:

* Private and internal repositories, packages, projects and private Pages sites are
  closed. This applies to the website, the API, Git over HTTPS and SSH, Git LFS, deploy
  keys and access tokens.
* Public repositories can still be read, but no one can push to them or change their
  settings. People can still open issues and comment.
* Teams, members only pages and the settings of the organization are closed.

Members who try it see that their network isn't allowed. Everyone else gets the same
"not found" as for a repository that doesn't exist.

The list doesn't cover emails, webhooks, and copies that people already have, such as
clones and forks in their own accounts.

### Runners

A job of a private or internal repository only starts on a runner whose address is in
the list. If your runners are elsewhere, turn on **Allow the runners of your
organization from any address**. This covers the runners you added to the organization
and its repositories, but not the runners of the server.

### Behind a load balancer

Gitango must see the real addresses of visitors. If the page shows the address of your
load balancer as your own, ask your administrator to set up
[trusted proxies](../admin/https.md#behind-a-load-balancer) first. Otherwise the list lets in everyone or no
one.

### If everyone is locked out

An administrator can turn the list off on the server:

```console
$ gitango admin org allow-all-networks acme
```

## Access to repositories

People get the highest level from all of these:

* Base access, which every member has
* Their teams, including the teams above them
* Access that was given to them in **Settings > Access** of the repository
* The visibility of the repository

Owners have admin access to every repository.

Change the base access in **Settings > Member access** of the organization:

| Base access | Allows members to |
| --- | --- |
| None | See public and internal repositories |
| Read | View and clone every repository |
| Write | Push to every repository |
| Admin | Change every repository, including its settings |

The default is read. Choose none if members should only see the private
repositories of their teams. You can also choose there whether all members can
create repositories, or only owners.

See [Access levels](repositories.md#access-levels) for what each level allows.

## Outside collaborators

Outside collaborators can work on some repositories without being members of the
organization. This is useful for contractors and customers. Add them in
**Settings > Access** of a repository, and find all of them in **People >
Outside collaborators**.

## Require two factor authentication

Turn on **Require two factor authentication** in **Settings > Member access**.
People without it lose access to private repositories until they turn it on, and
they get an email with instructions. They stay in their teams.

You need to turn it on for your own account first.

## Transfer a repository

Move a repository to another user or organization in **Settings > General** of
the repository, under **Danger zone**.

If you can create repositories for the new owner, it moves immediately.
Otherwise they get an email and have 7 days to accept it. Links and Git
addresses redirect to the new ones. Teams lose their access, because they belong
to the previous organization. People who were added to the repository keep it.

## Rules for all repositories

Owners can require reviews, status checks and signed commits for several
repositories at once. Go to **Settings > Rules** of the organization and create a
ruleset. Repositories can add stricter rules, but they can't turn these off. See
[Rules](rules.md).

They can also [require workflows](rules.md#required-workflows), which then run for every pull
request.

## Security overview

**Security** in the sidebar of the organization shows the open alerts of all repositories and the
security tools that each one uses. Members see the repositories that they can write to. Owners
choose the security settings of all repositories in **Settings > Security**. See
[Security overview](security-overview.md).

## Webhooks

In **Settings > Webhooks** of the organization, owners can send the events of all
repositories to another service or a chat app. See [Webhooks](webhooks.md).

## Audit log

Owners can see every change to members, teams, repositories and settings in
**Settings > Audit log**.

## Rename or delete an organization

You can do both in **Settings > General**. Links and Git addresses with the old
name redirect to the new one.

Deleting an organization permanently deletes all of its repositories and teams.
[Transfer](#transfer-a-repository) the repositories you want to keep first.
