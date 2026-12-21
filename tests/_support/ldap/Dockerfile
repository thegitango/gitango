# An OpenLDAP server for the tests of signing in with LDAP. Build it once with
#
#   docker build -t gitango-test-ldap tests/_support/ldap
#
# It makes its own certificate authority when it starts, for StartTLS and
# LDAPS. The tests read it from /certs/ca.pem.
FROM alpine:3.22

RUN apk add --no-cache openldap openldap-back-mdb openldap-overlay-memberof \
    openldap-clients openssl

COPY slapd.conf /etc/openldap/slapd.conf
COPY entries.ldif /entries.ldif
COPY start.sh /start.sh

EXPOSE 389 636

CMD ["sh", "/start.sh"]
