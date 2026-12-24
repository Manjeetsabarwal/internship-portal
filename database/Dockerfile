FROM postgres:16-alpine

COPY entrypoint.sh /usr/local/bin/portal-postgres-entrypoint.sh
RUN chmod +x /usr/local/bin/portal-postgres-entrypoint.sh

ENTRYPOINT ["portal-postgres-entrypoint.sh"]
CMD ["postgres"]
