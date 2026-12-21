# ldap

An LDAP client for checking who someone is: find their entry as a service
account, then bind as them with the password they typed.

```zuri
import ldap

var directory = ldap.connect('ldap://ldap.example.com', { start_tls: true })

directory.bind('cn=gitango,ou=services,dc=example,dc=com', service_password)

var found = directory.search('ou=people,dc=example,dc=com', {
  filter: '(&(objectClass=person)(uid=${ldap.escape_filter(typed)}))',
  attributes: ['uid', 'mail', 'cn'],
  size_limit: 2,
})

if found.length() == 1 {
  catch {
    directory.bind(found[0].dn, password)
    echo 'Welcome, ${found[0].first("cn")}'
  } as problem {
    if problem.code == ldap.INVALID_CREDENTIALS {
      echo 'Wrong password'
    }
  }
}

directory.close()
```

## What it has

- `connect(address, options)`: `ldap://` and `ldaps://` addresses, StartTLS
  with `start_tls`, extra certificate authorities with `ca_pem`, and a
  `timeout` for connecting and for each answer. Certificates are always
  checked.
- `LdapClient.bind(dn, password)`: a simple bind. An empty password raises an
  error before anything is sent, because many servers take a name without a
  password as an anonymous bind that succeeds.
- `LdapClient.search(base, options)`: a filter, a scope, the attributes to
  return, size and time limits and alias handling. It returns `Entry` objects
  whose attribute names are compared without case. Values are strings, or
  bytes when they aren't UTF-8.
- `escape_filter(value)` and `escape_dn(value)`: typed values made safe for a
  filter (RFC 4515) and a distinguished name (RFC 4514).
- Filters as text with `&`, `|`, `!`, `=`, `~=`, `>=`, `<=`, `=*`,
  substrings and extensible matches, such as Active Directory's
  `(memberOf:1.2.840.113556.1.4.1941:=cn=admins,dc=example,dc=com)` for
  nested groups.
- `LdapError` with the server's result code and message.

## What it leaves out

- Changing the directory: no add, modify, delete, rename or compare.
- SASL binds, controls such as paged results, and following referrals.
- More than one request at a time on a connection.
