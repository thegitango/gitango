#!/bin/sh
set -eu

mkdir -p /certs /run/openldap /var/lib/openldap/openldap-data

openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -days 2 -subj "/CN=Test authority" -keyout /certs/ca.key -out /certs/ca.pem \
  -addext "basicConstraints=critical,CA:TRUE" 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -subj "/CN=localhost" -keyout /certs/server.key -out /certs/server.csr \
  2>/dev/null
printf 'subjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=CA:FALSE\n' \
  > /certs/server.ext
openssl x509 -req -in /certs/server.csr -CA /certs/ca.pem -CAkey /certs/ca.key \
  -CAcreateserial -days 2 -extfile /certs/server.ext -out /certs/server.pem \
  2>/dev/null
chmod 644 /certs/server.key

slapd -h "ldap:/// ldaps:///" -f /etc/openldap/slapd.conf

tries=0
until ldapwhoami -x -H ldap://127.0.0.1 -D "cn=admin,dc=example,dc=com" \
  -w admin-password >/dev/null 2>&1; do
  tries=$((tries + 1))
  [ "$tries" -lt 100 ] || exit 1
  sleep 0.1
done

ldapadd -x -H ldap://127.0.0.1 -D "cn=admin,dc=example,dc=com" \
  -w admin-password -f /entries.ldif >/dev/null
touch /ready

# slapd runs in the background, so the container lives as long as it does.
while kill -0 "$(cat /run/openldap/slapd.pid)" 2>/dev/null; do
  sleep 1
done
