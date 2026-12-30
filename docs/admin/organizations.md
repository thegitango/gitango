# Managing organizations

Go to **Administration > Organizations** to see every organization on your
server, with its owners and the number of members and repositories. You can also
manage organizations from the command line.

## Who can create organizations

By default, everyone with an account can create organizations. To limit this,
select **Administrators only** in **Administration > Organizations**.

## Organizations without an owner

If all owners have left or are suspended, the list shows **No owner**. Select
**Become an owner** to open the organization, and then choose a new owner in
**People**. This is recorded in the audit log of the organization.

From the command line, you can make any user an owner:

```console
$ gitango admin org add-owner acme --user brook
brook is now an owner of acme.
```

Administrators can't open the private repositories of an organization without
being a member. See [Managing repositories](repositories.md#private-repositories).

## Commands

| Command | Description |
| --- | --- |
| `gitango admin org list` | List organizations. Use `--find` to filter by name. |
| `gitango admin org create <name> --owner <username>` | Create an organization. Use `--display-name` to set its display name. |
| `gitango admin org add-owner <name> --user <username>` | Make a user an owner. |
| `gitango admin org allow-all-networks <name>` | Turn off the [IP allowlist](../guide/organizations.md#ip-allowlist), for example when all owners are locked out. |
| `gitango admin org delete <name>` | Delete an organization with its repositories and teams. Use `--yes` to skip the confirmation prompt. |

Deleting an organization can't be undone. Its name can't be used again for 90
days.
